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

// Campus drawn once to an offscreen canvas in a warm map palette, then reused by the minimap and the full map.
export class MapData {
  readonly canvas = document.createElement("canvas");
  readonly pxPerM = U.mapPxPerM;
  readonly places: Named[] = [];
  /** Every named building, for the labels on the full map. */
  get labels(): readonly Named[] { return this.names; }
  private readonly names: Named[] = [];
  private readonly footprints: Pt[][] = [];

  constructor(readonly bounds: Bounds, buildings: readonly BuildingJson[], paths: readonly PathJson[]) {
    const { minX, maxX, minZ, maxZ } = bounds, s = this.pxPerM;
    this.canvas.width = Math.max(1, Math.round((maxX - minX) * s));
    this.canvas.height = Math.max(1, Math.round((maxZ - minZ) * s));
    const g = this.canvas.getContext("2d")!;
    g.fillStyle = "#d2ba82"; g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const trace = (pts: readonly Pt[], close: boolean) => {
      pts.forEach((p, i) => { const [x, y] = worldToMap(bounds, s, p[0], p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      if (close) g.closePath();
    };
    g.lineJoin = g.lineCap = "round";
    for (const p of paths) if (p.area) { g.fillStyle = p.kind === "lawn" ? "#9db463" : "#e9dbb2"; g.beginPath(); trace(p.points, true); g.fill(); }
    const stroke = (kind: string, color: string, grow: number, min: number) => {
      g.strokeStyle = color;
      for (const p of paths) if (!p.area && p.kind === kind) { g.lineWidth = Math.max(min, p.width * s * grow); g.beginPath(); trace(p.points, false); g.stroke(); }
    };
    stroke("sidewalk", "#f1e7c8", 1, 0.8);
    stroke("road", "#a39f94", 1.5, 1.4);
    stroke("road", "#ece6d4", 0.9, 0.8);
    for (const b of buildings) {
      g.fillStyle = "#f2e5bf"; g.strokeStyle = "#b09c66"; g.lineWidth = 0.8;
      g.beginPath(); trace(b.footprint, true); g.fill(); g.stroke();
      this.footprints.push(b.footprint);
      if (b.name) this.names.push({ name: b.name, ...centroid(b.footprint) });
    }
    for (const [osm, label] of PIN_NAMES) { const n = this.names.find((m) => m.name === osm); if (n) this.places.push({ ...n, name: label }); }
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

/** Full map for the teleport screen. Click drops a marker (pins snap). Returns the element plus a getter for the current pick. */
export function buildWorldMap(data: MapData, player: MapPose, onPick: (p: MapPick | null, why: string | null) => void, available: ReadonlySet<string>, others: () => readonly OtherPlayer[] = () => []): HTMLElement {
  const wrap = el("div", "u-map");
  const cv = el("canvas", "", "", wrap);
  cv.width = data.canvas.width; cv.height = data.canvas.height;
  const g = cv.getContext("2d")!;
  let pick: MapPick | null = null;
  let k = 2; // canvas px per css px, so marks keep one on-screen size however the map is scaled to fit
  const dot = (x: number, z: number, r: number, fill: string, ring: string) => {
    const [px, py] = worldToMap(data.bounds, data.pxPerM, x, z);
    r *= k; g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); g.lineWidth = r * 0.35; g.strokeStyle = ring; g.stroke();
  };
  const draw = () => {
    const w = cv.getBoundingClientRect().width;
    if (w > 0) k = cv.width / w;
    g.drawImage(data.canvas, 0, 0);
    const [qx, qy] = worldToMap(data.bounds, data.pxPerM, player.x, player.z);
    g.save(); g.translate(qx, qy); g.rotate(player.yaw); g.scale(k * 0.8, k * 0.8);
    g.fillStyle = "#fff"; g.strokeStyle = "#3b3a36"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 5); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke(); g.restore();
    labels();
    if (pick) dot(pick.x, pick.z, 6, "#d9392b", "#fff");
    for (const o of others()) {
      dot(o.x, o.z, 5, playerColor(o.id), "#fff");
      const [ox, oy] = worldToMap(data.bounds, data.pxPerM, o.x, o.z);
      g.font = `bold ${12 * k}px sans-serif`; g.lineWidth = 3 * k; g.strokeStyle = "#fff"; g.fillStyle = "#3b3a36";
      g.strokeText(o.name, ox + 8 * k, oy + 4 * k); g.fillText(o.name, ox + 8 * k, oy + 4 * k);
    }
  };
  // Pins are always named; zoomed in, every named building is, skipping any label that would overlap one already placed.
  const labels = () => {
    g.font = `600 ${10.5 * k}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 3 * k;
    const placed: { x: number; y: number; w: number }[] = [];
    for (const n of zoom >= U.mapLabelZoom ? [...data.places, ...data.labels] : data.places) {
      const [px, py] = worldToMap(data.bounds, data.pxPerM, n.x, n.z), w = g.measureText(n.name).width;
      if (placed.some((q) => Math.abs(q.x - px) < (q.w + w) / 2 + 2 * k && Math.abs(q.y - py) < 12 * k)) continue;
      placed.push({ x: px, y: py, w });
      g.strokeStyle = "rgba(255,248,225,0.9)"; g.strokeText(n.name, px, py);
      g.fillStyle = "#3b3a36"; g.fillText(n.name, px, py);
    }
  };
  const live = setInterval(() => { if (wrap.isConnected) draw(); else if (done) clearInterval(live); }, 500); // players move while the map is open
  let done = false; requestAnimationFrame(() => { done = true; });
  // Wheel or pinch zooms toward the cursor, drag pans. The canvas is scaled with CSS, so marks stay one size (draw reads the displayed width).
  let zoom = 1, tx = 0, ty = 0, moved = 0;
  wrap.style.overflow = "hidden";
  const apply = () => {
    const w = cv.offsetWidth, h = cv.offsetHeight;
    tx = Math.min(0, Math.max(w * (1 - zoom), tx)); ty = Math.min(0, Math.max(h * (1 - zoom), ty));
    cv.style.transformOrigin = "0 0"; cv.style.transform = `translate(${tx}px, ${ty}px) scale(${zoom})`;
    draw();
  };
  wrap.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = cv.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top; // cursor in the scaled canvas
    const nz = Math.min(U.mapZoomMax, Math.max(1, zoom * Math.exp(-e.deltaY * 0.002))), f = nz / zoom;
    tx -= cx * (f - 1); ty -= cy * (f - 1); zoom = nz;
    apply();
  }, { passive: false });
  cv.onpointerdown = (e) => {
    moved = 0; const sx = e.clientX, sy = e.clientY, stx = tx, sty = ty;
    cv.setPointerCapture(e.pointerId);
    cv.onpointermove = (m) => { moved = Math.max(moved, Math.hypot(m.clientX - sx, m.clientY - sy)); if (moved > 4) { tx = stx + m.clientX - sx; ty = sty + m.clientY - sy; apply(); } };
    cv.onpointerup = () => { cv.onpointermove = cv.onpointerup = null; };
  };
  cv.onclick = (e) => {
    if (moved > 4) return; // that was a pan, not a pick
    const r = cv.getBoundingClientRect(), sx = cv.width / r.width;
    const px = (e.clientX - r.left) * sx, py = (e.clientY - r.top) * sx;
    let [x, z] = mapToWorld(data.bounds, data.pxPerM, px, py), label: string | null = null;
    const pin = nearestNamed(data.places, x, z, 16 * sx / data.pxPerM); // 16 css px around a pin snaps to it
    if (pin) { x = pin.x; z = pin.z; label = pin.name; } else label = data.nameAt(x, z);
    const spot = data.landing(x, z, (a, b) => chunkAvailable(available, a, b));
    const why = spot ? null : "No open ground there";
    pick = spot ? { ...spot, label } : null;
    draw(); onPick(pick, why);
  };
  draw();
  requestAnimationFrame(draw); // again once attached, when the displayed size is known
  return wrap;
}
