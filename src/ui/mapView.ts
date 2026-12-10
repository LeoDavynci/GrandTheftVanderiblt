import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { distToFootprint } from "../systems/landmarks";
import type { BuildingJson } from "../world/buildings";
import type { PathJson } from "../world/paths";
import { el } from "./dom";
import { boundsOfChunks, centroid, chunkAvailable, mapToWorld, minimapOffset, nearestNamed, playerColor, worldToMap, type Bounds, type Named, type OtherPlayer } from "./mapMath";

type Pt = readonly [number, number];
const U = CONFIG.ui;

// Teleport pins on the full map, matched by exact OSM name. Missing names are skipped.
const PIN_NAMES: readonly [string, string][] = [
  ["Kirkland Hall", "Kirkland Hall"], ["Jean & Alexander Heard Library", "Heard Library"], ["Sarratt Student Center", "Sarratt"],
  ["Commons Center", "Commons Center"], ["Rand Hall", "Rand Hall"], ["Alumni Hall", "Alumni Hall"], ["Kissam Center", "Kissam Center"],
  ["Memorial Gymnasium", "Memorial Gym"], ["Blair School of Music", "Blair School of Music"], ["Buttrick Hall", "Buttrick Hall"],
  ["Featheringill / Jacobs Hall", "Featheringill Hall"], ["Rothschild College", "Rothschild College"], ["Nicolas S. Zeppos College", "Zeppos College"],
  ["Oliver C. Carmichael College", "Carmichael College"], ["Vanderbilt Recreation and Wellness Center", "Rec Center"],
];

type Box = readonly [number, number, number, number]; // minX, maxX, minZ, maxZ in meters
const boxOf = (pts: readonly Pt[]): Box => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return [x0, x1, z0, z1];
};

// Campus in a warm map palette. `render` draws the vectors at any scale and offset, so the full map stays sharp when zoomed;
// the constructor also draws it once to an offscreen canvas that the minimap reuses every frame.
export class MapData {
  readonly canvas = document.createElement("canvas");
  readonly pxPerM = U.mapPxPerM;
  readonly places: Named[] = [];
  /** Every named building, for the labels on the full map. */
  get labels(): readonly Named[] { return this.names; }
  private readonly names: Named[] = [];
  private readonly footprints: Pt[][] = [];
  private readonly pathBoxes: Box[];
  private readonly buildingBoxes: Box[];

  constructor(readonly bounds: Bounds, private readonly buildings: readonly BuildingJson[], private readonly paths: readonly PathJson[]) {
    const { minX, maxX, minZ, maxZ } = bounds, s = this.pxPerM;
    this.canvas.width = Math.max(1, Math.round((maxX - minX) * s));
    this.canvas.height = Math.max(1, Math.round((maxZ - minZ) * s));
    this.pathBoxes = paths.map((p) => boxOf(p.points));
    this.buildingBoxes = buildings.map((b) => boxOf(b.footprint));
    this.render(this.canvas.getContext("2d")!, s, 0, 0, this.canvas.width, this.canvas.height);
    for (const b of buildings) {
      this.footprints.push(b.footprint);
      if (b.name) this.names.push({ name: b.name, ...centroid(b.footprint) });
    }
    for (const [osm, label] of PIN_NAMES) { const n = this.names.find((m) => m.name === osm); if (n) this.places.push({ ...n, name: label }); }
  }

  /** Draws the part of the map that shows in a w by h view onto `g`. s is pixels per meter; (ox, oy) is the view's top left in map pixels (west edge and north edge of the bounds are 0, 0). */
  render(g: CanvasRenderingContext2D, s: number, ox: number, oy: number, w: number, h: number): void {
    const bounds = this.bounds, pad = 12 / s; // lines are drawn up to a few pixels wide, so keep shapes just outside the view
    const x0 = bounds.minX + ox / s - pad, x1 = bounds.minX + (ox + w) / s + pad, z1 = bounds.maxZ - oy / s + pad, z0 = bounds.maxZ - (oy + h) / s - pad;
    const seen = (b: Box) => b[1] >= x0 && b[0] <= x1 && b[3] >= z0 && b[2] <= z1;
    g.fillStyle = "#d2ba82"; g.fillRect(0, 0, w, h);
    const trace = (pts: readonly Pt[], close: boolean) => {
      pts.forEach((p, i) => { const [x, y] = worldToMap(bounds, s, p[0], p[1]); i ? g.lineTo(x - ox, y - oy) : g.moveTo(x - ox, y - oy); });
      if (close) g.closePath();
    };
    g.lineJoin = g.lineCap = "round";
    this.paths.forEach((p, i) => { if (p.area && seen(this.pathBoxes[i]!)) { g.fillStyle = p.kind === "lawn" ? "#9db463" : "#e9dbb2"; g.beginPath(); trace(p.points, true); g.fill(); } });
    const stroke = (kind: string, color: string, grow: number, min: number) => {
      g.strokeStyle = color;
      this.paths.forEach((p, i) => { if (!p.area && p.kind === kind && seen(this.pathBoxes[i]!)) { g.lineWidth = Math.max(min, p.width * s * grow); g.beginPath(); trace(p.points, false); g.stroke(); } });
    };
    stroke("sidewalk", "#f1e7c8", 1, 0.8);
    stroke("road", "#a39f94", 1.5, 1.4);
    stroke("road", "#ece6d4", 0.9, 0.8);
    g.fillStyle = "#f2e5bf"; g.strokeStyle = "#b09c66"; g.lineWidth = 0.8;
    this.buildings.forEach((b, i) => { if (seen(this.buildingBoxes[i]!)) { g.beginPath(); trace(b.footprint, true); g.fill(); g.stroke(); } });
  }

  /** Name of the building at or near (x, z), or null out in the open. */
  nameAt(x: number, z: number): string | null { return nearestNamed(this.names, x, z, U.placeNameM)?.name ?? null; }

  insideBuilding(x: number, z: number): boolean { return this.footprints.some((f) => distToFootprint(x, z, f) === 0); }

  /** (x, z) if it is in the open, else the closest open ground found by searching outward in rings. Null if nothing within 80 m. */
  landing(x: number, z: number, ok: (x: number, z: number) => boolean): { x: number; z: number } | null {
    for (let r = 0; r <= 80; r += r < 8 ? 4 : 8)
      for (let i = 0; i < (r ? 16 : 1); i++) {
        const a = (i / 16) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
        if (ok(px, pz) && !this.insideBuilding(px, pz)) return { x: px, z: pz };
      }
    return null;
  }

  static async load(available: ReadonlySet<string>): Promise<MapData | null> {
    try {
      const [b, p] = await Promise.all([fetch("/world/buildings.json"), fetch("/world/paths.json")]);
      if (!b.ok || !p.ok || available.size === 0) return null;
      return new MapData(boundsOfChunks(available), (await b.json()) as BuildingJson[], (await p.json()) as PathJson[]);
    } catch { return null; }
  }
}

export interface MapPose { x: number; z: number; yaw: number }

// Circular HUD minimap with a place label. Heading up unless north-up is on.
export class Minimap implements System {
  readonly runWhenPaused = true;
  private readonly box: HTMLElement;
  private readonly cv = el("canvas", "u-mini");
  private readonly title = el("div", "u-mini-name");
  private readonly sub = el("div", "u-mini-sub", "Central Campus");
  private data: MapData | null = null;
  /** Other players in the room, drawn as coloured dots; past the rim they sit on it, pointing the way. */
  others: () => readonly OtherPlayer[] = () => [];

  constructor(parent: HTMLElement, private pose: () => MapPose, private northUp: () => boolean) {
    this.box = el("div", "u-mini-box", "", parent);
    const px = U.minimapPx, dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cv.width = this.cv.height = Math.round(px * dpr);
    this.cv.style.width = this.cv.style.height = `${px}px`;
    this.box.append(this.cv, this.title, this.sub);
    el("span", "u-mini-n", "N", this.box);
  }

  setData(d: MapData | null): void { this.data = d; }

  update(): void {
    const d = this.data;
    if (!d) return;
    const p = this.pose(), g = this.cv.getContext("2d")!, W = this.cv.width, R = W / 2;
    const rot = this.northUp() ? 0 : -p.yaw, z = R / U.minimapRadiusM, k = z / d.pxPerM;
    const [mx, my] = worldToMap(d.bounds, d.pxPerM, p.x, p.z);
    g.clearRect(0, 0, W, W);
    g.save();
    g.beginPath(); g.arc(R, R, R, 0, Math.PI * 2); g.clip();
    g.fillStyle = "#d2ba82"; g.fillRect(0, 0, W, W);
    g.translate(R, R); g.rotate(rot); g.scale(k, k);
    g.drawImage(d.canvas, -mx, -my);
    g.restore();
    for (const o of this.others()) {
      const m = minimapOffset(o.x - p.x, o.z - p.z, rot, U.minimapRadiusM), r = W * (m.far ? 0.03 : 0.04), at = R - r - W * 0.01;
      g.beginPath(); g.arc(R + m.x * at, R + m.y * at, r, 0, Math.PI * 2); g.fillStyle = playerColor(o.id); g.fill();
      g.lineWidth = W * 0.012; g.strokeStyle = "#fff"; g.stroke();
    }
    // Player arrow: always at the center, pointing up in heading-up mode.
    g.save(); g.translate(R, R); g.rotate(this.northUp() ? p.yaw : 0);
    g.fillStyle = "#fff"; g.strokeStyle = "#3b3a36"; g.lineWidth = W * 0.012;
    g.beginPath(); g.moveTo(0, -W * 0.06); g.lineTo(W * 0.04, W * 0.045); g.lineTo(0, W * 0.025); g.lineTo(-W * 0.04, W * 0.045); g.closePath(); g.fill(); g.stroke();
    g.restore();
    const n = this.box.lastElementChild as HTMLElement, h = U.minimapPx / 2;
    n.style.left = `${h + Math.sin(rot) * h}px`; n.style.top = `${h - Math.cos(rot) * h}px`;
    const name = (d.nameAt(p.x, p.z) ?? "Campus").toUpperCase();
    if (this.title.textContent !== name) this.title.textContent = name;
  }
}

export interface MapPick { x: number; z: number; label: string | null }

/** Full map for the teleport screen. Click drops a marker (pins snap). Wheel zooms and drag pans; the vectors are redrawn at the new scale each time, so names stay sharp. */
export function buildWorldMap(data: MapData, player: MapPose, onPick: (p: MapPick | null, why: string | null) => void, available: ReadonlySet<string>, others: () => readonly OtherPlayer[] = () => []): HTMLElement {
  const wrap = el("div", "u-map");
  const cv = el("canvas", "", "", wrap);
  const b = data.bounds, mw = b.maxX - b.minX, mh = b.maxZ - b.minZ, dpr = Math.min(2, window.devicePixelRatio || 1);
  const fit = Math.min(Math.min(window.innerWidth * 0.9 - 30, 1200) / mw, Math.min(window.innerHeight * 0.68, 760) / mh); // css px per meter with the whole map in view
  const cw = Math.max(1, Math.round(mw * fit)), ch = Math.max(1, Math.round(mh * fit));
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.width = `${cw}px`; cv.style.height = `${ch}px`;
  const g = cv.getContext("2d")!;
  let pick: MapPick | null = null;
  let zoom = 1, ox = 0, oy = 0, moved = 0; // (ox, oy): the view's top left in map css px at the current zoom
  const scale = () => fit * zoom;
  const at = (x: number, z: number): [number, number] => { const [px, py] = worldToMap(b, scale(), x, z); return [px - ox, py - oy]; };
  const clampView = () => { ox = Math.min(Math.max(0, ox), Math.max(0, mw * scale() - cw)); oy = Math.min(Math.max(0, oy), Math.max(0, mh * scale() - ch)); };
  const dot = (x: number, z: number, r: number, fill: string, ring: string) => {
    const [px, py] = at(x, z);
    g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); g.lineWidth = r * 0.35; g.strokeStyle = ring; g.stroke();
  };
  const draw = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    data.render(g, scale(), ox, oy, cw, ch);
    const [qx, qy] = at(player.x, player.z);
    g.save(); g.translate(qx, qy); g.rotate(player.yaw); g.scale(0.8, 0.8);
    g.fillStyle = "#fff"; g.strokeStyle = "#3b3a36"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 5); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke(); g.restore();
    labels();
    if (pick) dot(pick.x, pick.z, 6, "#d9392b", "#fff");
    for (const o of others()) {
      dot(o.x, o.z, 5, playerColor(o.id), "#fff");
      const [px, py] = at(o.x, o.z);
      g.font = "bold 12px sans-serif"; g.textAlign = "left"; g.lineWidth = 3; g.strokeStyle = "#fff"; g.fillStyle = "#3b3a36";
      g.strokeText(o.name, px + 8, py + 4); g.fillText(o.name, px + 8, py + 4);
    }
  };
  // Pins are always named; zoomed in, every named building is, skipping any label that would overlap one already placed or fall outside the view.
  const labels = () => {
    g.font = "600 11px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 3;
    const placed: { x: number; y: number; w: number }[] = [];
    for (const n of zoom >= U.mapLabelZoom ? [...data.places, ...data.labels] : data.places) {
      const [px, py] = at(n.x, n.z);
      if (px < -60 || py < -10 || px > cw + 60 || py > ch + 10) continue;
      const w = g.measureText(n.name).width;
      if (placed.some((q) => Math.abs(q.x - px) < (q.w + w) / 2 + 2 && Math.abs(q.y - py) < 12)) continue;
      placed.push({ x: px, y: py, w });
      g.strokeStyle = "rgba(255,248,225,0.9)"; g.strokeText(n.name, px, py);
      g.fillStyle = "#3b3a36"; g.fillText(n.name, px, py);
    }
  };
  let queued = false;
  const redraw = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; draw(); }); }; // wheel and drag can fire faster than frames
  const live = setInterval(() => { if (wrap.isConnected) draw(); else if (done) clearInterval(live); }, 500); // players move while the map is open
  let done = false; requestAnimationFrame(() => { done = true; });
  wrap.style.overflow = "hidden";
  wrap.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = cv.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top;
    const [wx, wz] = mapToWorld(b, scale(), cx + ox, cy + oy); // keep the point under the cursor where it is
    zoom = Math.min(U.mapZoomMax, Math.max(1, zoom * Math.exp(-e.deltaY * 0.002)));
    const [px, py] = worldToMap(b, scale(), wx, wz);
    ox = px - cx; oy = py - cy; clampView(); redraw();
  }, { passive: false });
  cv.onpointerdown = (e) => {
    moved = 0; const sx = e.clientX, sy = e.clientY, sox = ox, soy = oy;
    cv.setPointerCapture(e.pointerId);
    cv.onpointermove = (m) => { moved = Math.max(moved, Math.hypot(m.clientX - sx, m.clientY - sy)); if (moved > 4) { ox = sox - (m.clientX - sx); oy = soy - (m.clientY - sy); clampView(); redraw(); } };
    cv.onpointerup = () => { cv.onpointermove = cv.onpointerup = null; };
  };
  cv.onclick = (e) => {
    if (moved > 4) return; // that was a pan, not a pick
    const r = cv.getBoundingClientRect();
    let [x, z] = mapToWorld(b, scale(), e.clientX - r.left + ox, e.clientY - r.top + oy), label: string | null = null;
    const pin = nearestNamed(data.places, x, z, 16 / scale()); // 16 css px around a pin snaps to it
    if (pin) { x = pin.x; z = pin.z; label = pin.name; } else label = data.nameAt(x, z);
    const spot = data.landing(x, z, (a, c) => chunkAvailable(available, a, c));
    const why = spot ? null : "No open ground there";
    pick = spot ? { ...spot, label } : null;
    draw(); onPick(pick, why);
  };
  draw();
  return wrap;
}
