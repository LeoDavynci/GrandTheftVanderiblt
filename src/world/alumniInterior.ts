import { gridSeat, type FurnitureSeat } from "../props/furnitureSeats";
import {
  ALUMNI_INTERIOR_PLAN,
  type AlumniInteriorPlan,
  type AlumniPortal,
  type AlumniRect,
  type AlumniZone,
  type AlumniZoneId,
} from "../../shared/alumniInteriorPlan";
import { gridPoint, toGrid } from "../../shared/grid";
import { CONFIG } from "../core/config";
import type { BuildingEntrance } from "./buildingEntrances";
import { emptyMesh, type MeshData } from "./buildingGeometry";
import { addCylinder } from "./buildingParts";
import { buildElevators, buildStairs, buildStoreys, holesAt, ramp, rectMinus, stairWell } from "./alumniFloors";
import { uwAngledSpan, uwBox, type InteriorBuild } from "./interiorParts";

const A = CONFIG.alumniInterior;
const RAD = Math.PI / 180;
type Tone = keyof typeof A.tones;
type Glow = keyof typeof A.glow;
type Span = readonly [number, number];
type FinishZone = AlumniZoneId | "service";

interface Meshes { solid: MeshData; detail: MeshData; glass: MeshData; glow: MeshData; clear: MeshData }

const FINISH: Record<FinishZone, { base: Tone; baseH: number; upper: Tone }> = {
  lounge: { base: "oakPanel", baseH: A.loungePanelHeight, upper: "cream" },
  hallWest: { base: "oakTrim", baseH: A.hallWainscot, upper: "plaster" },
  hallEast: { base: "oakTrim", baseH: A.hallWainscot, upper: "plaster" },
  bistro: { base: "oakTrim", baseH: A.baseboard, upper: "plaster" },
  grad: { base: "oakTrim", baseH: A.baseboard, upper: "plaster" },
  service: { base: "plaster", baseH: 0, upper: "plaster" },
};

function tone(name: Tone, shade = 1): [number, number, number, number] {
  const c = A.tones[name];
  return [c[0] * shade, c[1] * shade, c[2] * shade, 1];
}

function glowColor(name: Glow): [number, number, number, number] {
  const c = A.glow[name];
  return [c[0], c[1], c[2], 1];
}

const mid = (s: Span): number => (s[0] + s[1]) * 0.5;
const len = (s: Span): number => s[1] - s[0];
const lerp = (s: Span, t: number): number => s[0] + (s[1] - s[0]) * t;

/** Clip the segment a-b (u, w points) to a rect. Returns undefined when nothing is left. */
export function clipSegment(a: Span, b: Span, r: AlumniRect): [Span, Span] | undefined {
  let t0 = 0, t1 = 1;
  const d = [b[0] - a[0], b[1] - a[1]];
  const lo = [r.u[0], r.w[0]], hi = [r.u[1], r.w[1]];
  for (let k = 0; k < 2; k++) {
    const p = [-d[k]!, d[k]!];
    const q = [a[k]! - lo[k]!, hi[k]! - a[k]!];
    for (let j = 0; j < 2; j++) {
      if (Math.abs(p[j]!) < 1e-9) {
        if (q[j]! < 0) return undefined;
        continue;
      }
      const t = q[j]! / p[j]!;
      if (p[j]! < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
    }
  }
  if (t1 - t0 < 1e-6) return undefined;
  return [[a[0] + d[0]! * t0, a[1] + d[1]! * t0], [a[0] + d[0]! * t1, a[1] + d[1]! * t1]];
}

/** Parts of [lo, hi] not covered by the blocked spans, each at least minLength long. */
export function freeRuns(lo: number, hi: number, blocked: readonly Span[], minLength = 0.3): Span[] {
  const sorted = [...blocked].sort((p, q) => p[0] - q[0]);
  const runs: Span[] = [];
  let at = lo;
  for (const [b0, b1] of sorted) {
    if (b1 <= at) continue;
    if (b0 > at) runs.push([at, Math.min(b0, hi)]);
    at = Math.max(at, b1);
    if (at >= hi) break;
  }
  if (at < hi) runs.push([at, hi]);
  return runs.filter((r) => r[1] - r[0] >= minLength);
}

function zoneAt(plan: AlumniInteriorPlan, r: AlumniRect): FinishZone {
  const u = mid(r.u), w = mid(r.w);
  const hit = plan.zones.find((z) => u > z.u[0] - 0.5 && u < z.u[1] + 0.5 && w > z.w[0] - 0.5 && w < z.w[1] + 0.5);
  return hit ? hit.id : "service";
}

class Builder {
  readonly seats: FurnitureSeat[] = [];
  readonly m: Meshes = { solid: emptyMesh(), detail: emptyMesh(), glass: emptyMesh(), glow: emptyMesh(), clear: emptyMesh() };
  readonly g: number;
  /** Footprints of colliding geometry at body height, for walkability checks. */
  readonly blockers: AlumniRect[] = [];
  constructor(readonly plan: AlumniInteriorPlan) { this.g = plan.grid; }

  private block(m: MeshData, u: Span, w: Span, y0: number, h: number): void {
    if ((m === this.m.solid || m === this.m.glass) && y0 < CONFIG.student.height - 0.1 && y0 + h > CONFIG.student.stepHeight) this.blockers.push({ u, w });
  }

  box(m: MeshData, u: Span, w: Span, y0: number, h: number, c: readonly number[]): void {
    const us: Span = [Math.min(u[0], u[1]), Math.max(u[0], u[1])], ws: Span = [Math.min(w[0], w[1]), Math.max(w[0], w[1])];
    this.block(m, us, ws, y0, h);
    uwBox(m, this.g, us[0], us[1], ws[0], ws[1], y0, h, c);
  }

  at(m: MeshData, u: number, w: number, du: number, dw: number, y0: number, h: number, c: readonly number[]): void {
    this.box(m, [u - du / 2, u + du / 2], [w - dw / 2, w + dw / 2], y0, h, c);
  }

  cyl(m: MeshData, u: number, w: number, y0: number, r: number, h: number, seg: number, c: readonly number[]): void {
    this.block(m, [u - r, u + r], [w - r, w + r], y0, h);
    const [x, z] = gridPoint(this.g, u, w);
    addCylinder(m, x, y0, z, r, h, seg, c);
  }

  zone(id: AlumniZoneId): AlumniZone {
    const z = this.plan.zones.find((q) => q.id === id);
    if (!z) throw new Error(`Alumni interior zone ${id} missing`);
    return z;
  }

  /** Wall in two finish bands from the floor to the plan's wall height. */
  finishedWall(u: Span, w: Span, zone: FinishZone, from = 0): void {
    const f = FINISH[zone];
    const top = this.plan.wallHeight;
    if (f.baseH > from) this.box(this.m.solid, u, w, from, f.baseH - from, tone(f.base));
    const y = Math.max(from, f.baseH);
    if (top > y) this.box(this.m.solid, u, w, y, top - y, tone(f.upper));
  }

  /** Openings on a zone face, as spans along that face. */
  openingsOn(z: AlumniZone, face: "u0" | "u1" | "w0" | "w1"): Span[] {
    const p = this.plan;
    const rects: AlumniRect[] = [...p.windows, ...p.openDoors, ...p.closedDoors, ...p.portals, ...p.passes, ...p.bayFloors];
    if (z.id === "lounge") rects.push(p.features.loungeHearth);
    const line = face === "u0" ? z.u[0] : face === "u1" ? z.u[1] : face === "w0" ? z.w[0] : z.w[1];
    const alongU = face === "w0" || face === "w1";
    return rects
      .filter((r) => {
        const s = alongU ? r.w : r.u;
        return s[0] - 0.3 < line && s[1] + 0.3 > line;
      })
      .map((r): Span => (alongU ? [r.u[0] - 0.12, r.u[1] + 0.12] : [r.w[0] - 0.12, r.w[1] + 0.12]));
  }
}

function buildShell(b: Builder): void {
  const p = b.plan;
  const { solid, detail, glass, glow } = b.m;
  const pad = A.slabPad;
  const top = p.wallHeight;

  // A dark base slab under the whole floor so seams under the walls never show the void.
  const all = p.zones;
  const uLo = Math.min(...all.map((z) => z.u[0])) - 1, uHi = Math.max(...all.map((z) => z.u[1])) + 1;
  const wLo = Math.min(...all.map((z) => z.w[0])) - 1, wHi = Math.max(...all.map((z) => z.w[1])) + 1;
  const floorHoles = holesAt("1"), ceilingHoles = holesAt("2");
  const slab = (u: Span, w: Span, y: number, h: number, c: readonly number[], holes = floorHoles): void => {
    for (const r of rectMinus({ u, w }, holes)) b.box(solid, r.u, r.w, y, h, c);
  };
  slab([uLo, uHi], [wLo, wHi], -pad, pad - 0.01, tone("stoneBorder"));
  // And a lid under level 2, for the rooms with no ceiling of their own.
  slab([uLo, uHi], [wLo, wHi], A.levels["2"] - A.storeySlab - 0.03, 0.02, tone("plaster"), ceilingHoles);
  // Grass far below, in case anything ever slips outside the walls. The sky behind it is the backdrop colour.
  const far = A.groundReach;
  ramp(glow, { axis: "u" }, uLo - far, A.levels.B - 0.3, uHi + far, A.levels.B - 0.3, [wLo - far, wHi + far], tone("grass"));

  for (const z of p.zones) {
    slab(z.u, z.w, -pad, pad, tone(z.floor));
    const ceil = z.ceiling === "tile" ? tone("ceilingTile") : z.ceiling === "strapwork" ? tone("cream", 0.97) : tone("plaster");
    slab([z.u[0] - 0.2, z.u[1] + 0.2], [z.w[0] - 0.2, z.w[1] + 0.2], z.height, A.ceilingThickness, ceil, ceilingHoles);
  }
  const lounge = b.zone("lounge");
  for (const bay of p.bayFloors) {
    b.box(solid, bay.u, bay.w, -pad, pad, tone(lounge.floor));
    b.box(solid, bay.u, bay.w, lounge.height, A.ceilingThickness, tone("cream", 0.97));
  }

  const wells = A.stairs.filter((s) => "flight" in s).map(stairWell);
  for (const r of p.rooms) {
    slab(r.u, r.w, -pad, pad, tone("officeCarpet"));
    slab(r.u, r.w, A.levels["2"] - A.storeySlab - A.ceilingThickness - 0.01, A.ceilingThickness, tone("ceilingTile"), ceilingHoles);
  }

  // Each face takes the finish of the room it looks into, so no wainscot shows through on the other side.
  const facing = (u: number, w: number): FinishZone =>
    p.zones.find((z) => u > z.u[0] - 0.15 && u < z.u[1] + 0.15 && w > z.w[0] - 0.15 && w < z.w[1] + 0.15)?.id ?? "service";
  for (const wall of p.walls) {
    for (const r of rectMinus(wall, wells)) {
      if (len(r.u) < len(r.w)) {
        b.finishedWall([r.u[0], mid(r.u)], r.w, facing(r.u[0] - 0.25, mid(r.w)));
        b.finishedWall([mid(r.u), r.u[1]], r.w, facing(r.u[1] + 0.25, mid(r.w)));
      } else {
        b.finishedWall(r.u, [r.w[0], mid(r.w)], facing(mid(r.u), r.w[0] - 0.25));
        b.finishedWall(r.u, [mid(r.w), r.w[1]], facing(mid(r.u), r.w[1] + 0.25));
      }
    }
  }

  // Windows: sill and head in the wall finish, lit glass between, mullions and a transom bar.
  const glassColor = [...CONFIG.ebiInterior.glassDiffuse, 1];
  for (const win of p.windows) {
    const zone = zoneAt(p, win);
    const f = FINISH[zone];
    b.box(solid, win.u, win.w, 0, win.sill, tone(f.base === "oakPanel" ? "oakPanel" : "plaster"));
    b.box(solid, win.u, win.w, 0, 0.05, tone(f.base));
    b.box(solid, win.u, win.w, win.head, top - win.head, tone(f.upper));
    b.box(solid, win.u, win.w, win.sill - 0.05, 0.05, tone("limestone"));
    const alongU = len(win.u) >= len(win.w);
    const gu: Span = alongU ? win.u : [mid(win.u) - 0.03, mid(win.u) + 0.03];
    const gw: Span = alongU ? [mid(win.w) - 0.03, mid(win.w) + 0.03] : win.w;
    b.box(glass, gu, gw, win.sill, win.head - win.sill, glassColor);
    const bar = (at: number): Span => [at - 0.035, at + 0.035];
    for (let i = 1; i < A.windowMullions; i++) {
      const t = i / A.windowMullions;
      if (alongU) b.box(solid, bar(lerp(win.u, t)), [mid(win.w) - 0.06, mid(win.w) + 0.06], win.sill, win.head - win.sill, tone("limestone"));
      else b.box(solid, [mid(win.u) - 0.06, mid(win.u) + 0.06], bar(lerp(win.w, t)), win.sill, win.head - win.sill, tone("limestone"));
    }
    const transom = win.head - A.windowTransomFromHead;
    if (alongU) b.box(solid, win.u, [mid(win.w) - 0.06, mid(win.w) + 0.06], transom, 0.06, tone("limestone"));
    else b.box(solid, [mid(win.u) - 0.06, mid(win.u) + 0.06], win.w, transom, 0.06, tone("limestone"));
  }

  // Lounge bays: angled oriel walls with tall lit glass.
  for (const bw of p.bayWindows) {
    uwAngledSpan(solid, b.g, bw.a, bw.b, 0.3, 0, bw.sill, tone("oakPanel"));
    uwAngledSpan(solid, b.g, bw.a, bw.b, 0.3, bw.head, top - bw.head, tone("cream"));
    uwAngledSpan(glass, b.g, bw.a, bw.b, 0.08, bw.sill, bw.head - bw.sill, glassColor);
    for (const t of [0.25, 0.5, 0.75]) {
      const u = bw.a[0] + (bw.b[0] - bw.a[0]) * t, w = bw.a[1] + (bw.b[1] - bw.a[1]) * t;
      b.at(solid, u, w, 0.09, 0.09, bw.sill, bw.head - bw.sill, tone("limestone"));
    }
  }

  // Servery pass: steel counter body, granite top, wall above.
  for (const pass of p.passes) {
    b.box(solid, pass.u, pass.w, 0, pass.sill - 0.05, tone("steel", 0.9));
    b.box(solid, pass.u, [pass.w[0] - 0.18, pass.w[1]], pass.sill - 0.05, 0.05, tone("granite"));
    b.finishedWall(pass.u, pass.w, "bistro", pass.head);
  }

  // Open doorways: lintel, oak casing, stone threshold.
  for (const d of p.openDoors) {
    const zone = zoneAt(p, d);
    b.finishedWall(d.u, d.w, zone === "service" ? "hallWest" : zone, d.head);
    b.box(solid, d.u, d.w, 0, 0.012, tone("limestone"));
    casing(b, d, d.head);
  }

  // Sealed doors: wood, brushed steel or glass leaf in the middle of the wall.
  for (const d of p.closedDoors) {
    const zone = zoneAt(p, d);
    b.finishedWall(d.u, d.w, zone, d.head);
    if (d.label.startsWith("Elevator")) continue; // the elevator component draws these
    const thinU = len(d.u) < len(d.w);
    const leafU: Span = thinU ? [mid(d.u) - 0.035, mid(d.u) + 0.035] : d.u;
    const leafW: Span = thinU ? d.w : [mid(d.w) - 0.035, mid(d.w) + 0.035];
    if (d.kind === "glass") {
      b.box(glass, leafU, leafW, 0, d.head, glassColor);
      b.box(solid, leafU, leafW, 0, 0.12, tone("oakTrim"));
    } else {
      b.box(solid, leafU, leafW, 0, d.head, d.kind === "steel" ? tone("steel") : tone("oakPanel", 1.08));
    }
    casing(b, d, d.head);
    // Handles on both faces.
    const hu = thinU ? mid(d.u) : lerp(d.u, 0.82), hw = thinU ? lerp(d.w, 0.82) : mid(d.w);
    b.at(detail, hu, hw, thinU ? 0.16 : 0.04, thinU ? 0.04 : 0.16, 0.98, 0.04, tone("bronze"));
  }

  // Exterior doors: glazed oak leaves on the outer face, lintel, threshold and an exit sign.
  for (const portal of p.portals) {
    const zone = zoneAt(p, portal);
    b.finishedWall(portal.u, portal.w, zone === "service" ? "hallEast" : zone, portal.height);
    b.box(solid, portal.u, portal.w, 0, 0.012, tone("limestone"));
    const outer = portalOuter(portal);
    const leaves = portal.width > 1.6 ? 2 : 1;
    const along: Span = portal.axis === "u" ? portal.w : portal.u;
    b.box(glass, outer.u, outer.w, 0.1, portal.height - 0.2, glassColor);
    for (let i = 0; i <= leaves; i++) {
      const at = lerp(along, i / leaves);
      if (portal.axis === "u") b.box(solid, outer.u, [at - 0.05, at + 0.05], 0, portal.height, tone("oakTrim"));
      else b.box(solid, [at - 0.05, at + 0.05], outer.w, 0, portal.height, tone("oakTrim"));
    }
    if (portal.axis === "u") {
      b.box(solid, outer.u, along, 0, 0.1, tone("oakTrim"));
      b.box(solid, outer.u, along, portal.height - 0.12, 0.12, tone("oakTrim"));
    } else {
      b.box(solid, along, outer.w, 0, 0.1, tone("oakTrim"));
      b.box(solid, along, outer.w, portal.height - 0.12, 0.12, tone("oakTrim"));
    }
    const [nu, nw] = inward(portal);
    b.at(glow, portal.at[0] + nu * 0.08, portal.at[1] + nw * 0.08, portal.axis === "u" ? 0.06 : 0.4, portal.axis === "u" ? 0.4 : 0.06, portal.height + 0.18, 0.16, glowColor("exit"));
  }
}

function casing(b: Builder, d: AlumniRect, head: number): void {
  const thinU = len(d.u) < len(d.w);
  const c = tone("oakTrim");
  const t = A.doorCasing;
  if (thinU) {
    b.box(b.m.solid, [d.u[0] - 0.03, d.u[1] + 0.03], [d.w[0], d.w[0] + t], 0, head, c);
    b.box(b.m.solid, [d.u[0] - 0.03, d.u[1] + 0.03], [d.w[1] - t, d.w[1]], 0, head, c);
    b.box(b.m.solid, [d.u[0] - 0.03, d.u[1] + 0.03], d.w, head - t, t, c);
  } else {
    b.box(b.m.solid, [d.u[0], d.u[0] + t], [d.w[0] - 0.03, d.w[1] + 0.03], 0, head, c);
    b.box(b.m.solid, [d.u[1] - t, d.u[1]], [d.w[0] - 0.03, d.w[1] + 0.03], 0, head, c);
    b.box(b.m.solid, d.u, [d.w[0] - 0.03, d.w[1] + 0.03], head - t, t, c);
  }
}

/** Unit (u, w) direction pointing from the door into the building. */
function inward(p: AlumniPortal): [number, number] {
  const s = p.flip ? -1 : 1;
  return p.axis === "u" ? [s, 0] : [0, s];
}

/** Thin slab on the outdoor side of a portal opening, where the leaves hang. */
function portalOuter(p: AlumniPortal): AlumniRect {
  const [nu, nw] = inward(p);
  if (nu !== 0) {
    const edge = nu > 0 ? p.u[0] : p.u[1];
    return { u: [edge + nu * 0.05 - 0.03, edge + nu * 0.05 + 0.03], w: p.w };
  }
  const edge = nw > 0 ? p.w[0] : p.w[1];
  return { u: p.u, w: [edge + nw * 0.05 - 0.03, edge + nw * 0.05 + 0.03] };
}

function floorLines(b: Builder, z: AlumniZone, along: "u" | "w", spacing: number, c: readonly number[], width = 0.02): void {
  const s = along === "u" ? z.w : z.u;
  for (let at = s[0] + spacing; at < s[1] - 0.05; at += spacing) {
    const line: AlumniRect = along === "u" ? { u: z.u, w: [at - width / 2, at + width / 2] } : { u: [at - width / 2, at + width / 2], w: z.w };
    // Not across a stairwell, where it would hang in mid air.
    for (const r of rectMinus(line, holesAt("1"))) b.box(b.m.detail, r.u, r.w, 0, 0.004, c);
  }
}

function border(b: Builder, r: AlumniRect, inset: number, width: number, y: number, h: number, c: readonly number[], m = b.m.detail): void {
  const u0 = r.u[0] + inset, u1 = r.u[1] - inset, w0 = r.w[0] + inset, w1 = r.w[1] - inset;
  b.box(m, [u0, u0 + width], [w0, w1], y, h, c);
  b.box(m, [u1 - width, u1], [w0, w1], y, h, c);
  b.box(m, [u0, u1], [w0, w0 + width], y, h, c);
  b.box(m, [u0, u1], [w1 - width, w1], y, h, c);
}

function chandelier(b: Builder, u: number, w: number, ceil: number, hang: number, r: number): void {
  const iron = tone("iron");
  b.cyl(b.m.detail, u, w, hang, 0.025, ceil - hang, 5, iron);
  b.cyl(b.m.detail, u, w, hang, r, 0.05, 12, iron);
  b.cyl(b.m.detail, u, w, hang - 0.25, 0.08, 0.25, 6, iron);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cu = u + Math.cos(a) * r, cw = w + Math.sin(a) * r;
    b.cyl(b.m.detail, cu, cw, hang + 0.05, 0.035, 0.12, 6, tone("cream"));
    b.cyl(b.m.glow, cu, cw, hang + 0.17, 0.03, 0.08, 6, glowColor("candle"));
  }
}

function chair(b: Builder, u: number, w: number, face: [number, number], c: readonly number[]): void {
  b.seats.push(gridSeat(b.g, u, w, 0, ...face, CONFIG.furniture.chairHeight));
  const m = b.m.detail;
  b.at(m, u, w, 0.44, 0.44, 0.42, 0.05, c);
  for (const du of [-0.18, 0.18]) for (const dw of [-0.18, 0.18]) b.at(m, u + du, w + dw, 0.04, 0.04, 0, 0.42, c);
  b.at(m, u - face[0] * 0.2, w - face[1] * 0.2, face[0] !== 0 ? 0.04 : 0.42, face[1] !== 0 ? 0.04 : 0.42, 0.47, 0.5, c);
}

function table(b: Builder, u: number, w: number, du: number, dw: number, c = tone("tableWood")): void {
  b.at(b.m.solid, u, w, du, dw, 0.72, 0.05, c);
  for (const su of [-1, 1]) for (const sw of [-1, 1]) b.at(b.m.solid, u + su * (du / 2 - 0.1), w + sw * (dw / 2 - 0.1), 0.06, 0.06, 0, 0.72, tone("oakTrim"));
}

function sofa(b: Builder, u: number, w: number, lengthU: number, face: [number, number], c: readonly number[]): void {
  const alongU = face[0] === 0;
  b.seats.push(gridSeat(b.g, u, w, 0, ...face, CONFIG.furniture.loungeHeight));
  const du = alongU ? lengthU : 0.9, dw = alongU ? 0.9 : lengthU;
  b.at(b.m.solid, u, w, du, dw, 0.1, 0.34, c);
  const bu = u - face[0] * 0.36, bw = w - face[1] * 0.36;
  b.at(b.m.solid, bu, bw, alongU ? lengthU : 0.18, alongU ? 0.18 : lengthU, 0.44, 0.42, c);
  for (const s of [-1, 1]) {
    if (alongU) b.at(b.m.detail, u + s * (lengthU / 2 - 0.08), w, 0.16, 0.9, 0.44, 0.2, c);
    else b.at(b.m.detail, u, w + s * (lengthU / 2 - 0.08), 0.9, 0.16, 0.44, 0.2, c);
  }
}

function buildLounge(b: Builder): void {
  const z = b.zone("lounge");
  const p = b.plan;
  const { solid, detail, glow } = b.m;
  const panelH = A.loungePanelHeight;

  // Chevron oak floor, a dark border, and the long room's oak paneling with stiles and rails.
  const wMid = mid(z.w), half = len(z.w) / 2, rise = half * 0.7;
  const dark = tone("herringboneDark");
  for (let u = z.u[0] - rise; u < z.u[1]; u += 0.7) {
    for (const [a, c] of [[[u, z.w[0]], [u + rise, wMid]], [[u + rise, wMid], [u, z.w[1]]]] as const) {
      const seg = clipSegment(a, c, z);
      if (seg) uwAngledSpan(detail, b.g, seg[0], seg[1], 0.025, 0, 0.004, dark);
    }
  }
  border(b, z, 0.3, 0.14, 0, 0.005, tone("oakTrim"));

  const faces: Array<{ face: "u0" | "u1" | "w0" | "w1"; line: number; dir: 1 | -1 }> = [
    { face: "w0", line: z.w[0], dir: 1 }, { face: "w1", line: z.w[1], dir: -1 },
    { face: "u0", line: z.u[0], dir: 1 }, { face: "u1", line: z.u[1], dir: -1 },
  ];
  const trim = tone("oakTrim");
  for (const f of faces) {
    const alongU = f.face === "w0" || f.face === "w1";
    const span = alongU ? z.u : z.w;
    const off: Span = [f.line + f.dir * 0.0, f.line + f.dir * 0.05];
    for (const run of freeRuns(span[0], span[1], b.openingsOn(z, f.face))) {
      const put = (s: Span, y: number, h: number): void => alongU ? b.box(detail, s, off, y, h, trim) : b.box(detail, off, s, y, h, trim);
      put(run, panelH - 0.08, 0.1);
      put(run, 0.9, 0.07);
      put(run, 0, 0.16);
      const n = Math.max(1, Math.round(len(run) / A.panelStileSpacing));
      for (let i = 0; i <= n; i++) {
        const at = lerp(run, i / n);
        put([at - 0.05, at + 0.05], 0, panelH);
      }
      // Bronze sconces on the long walls, between windows.
      if (alongU && len(run) > 2) {
        const at = mid(run), su = at, sw = f.line + f.dir * 0.12;
        b.at(detail, su, sw, 0.14, 0.12, 2.25, 0.32, tone("bronze"));
        b.at(glow, su, sw + f.dir * 0.02, 0.1, 0.1, 2.36, 0.18, glowColor("candle"));
      }
    }
  }

  // Strapwork plaster ceiling: a diagonal rib lattice, two cross beams and a cornice.
  const ceil = z.height;
  const rib = tone("cream", 0.9);
  const span = len(z.u) + len(z.w);
  for (let c = -span; c < span; c += A.strapworkSpacing) {
    for (const dir of [1, -1]) {
      const a: Span = [z.u[0] + c, dir > 0 ? z.w[0] : z.w[1]];
      const e: Span = [z.u[0] + c + span, dir > 0 ? z.w[0] + span : z.w[1] - span];
      const seg = clipSegment(a, e, z);
      if (seg) uwAngledSpan(detail, b.g, seg[0], seg[1], 0.07, ceil - 0.07, 0.07, rib);
    }
  }
  for (const t of [1 / 3, 2 / 3]) {
    const u = lerp(z.u, t);
    b.box(solid, [u - 0.22, u + 0.22], z.w, ceil - 0.32, 0.32, tone("cream", 0.95));
  }
  border(b, z, 0, 0.22, ceil - 0.25, 0.25, tone("cream", 0.93), solid);

  // Fireplace on the hall wall: limestone surround, firebox with embers, mantel shelf.
  const h = p.features.loungeHearth;
  const fw: Span = [z.w[1] - 0.55, z.w[1]];
  b.box(solid, [h.u[0] - 0.2, h.u[1] + 0.2], [z.w[1] - 0.75, z.w[1]], 0, 0.1, tone("limestone", 0.95));
  b.box(solid, h.u, fw, 0, 1.55, tone("limestone"));
  b.box(detail, [mid(h.u) - 0.5, mid(h.u) + 0.5], [fw[0] - 0.01, fw[0] + 0.1], 0.1, 0.95, tone("firebox"));
  b.box(glow, [mid(h.u) - 0.35, mid(h.u) + 0.35], [fw[0] + 0.02, fw[0] + 0.25], 0.1, 0.12, glowColor("ember"));
  b.box(solid, [h.u[0] - 0.1, h.u[1] + 0.1], [fw[0] - 0.12, z.w[1]], 1.55, 0.12, tone("limestone", 1.04));
  b.box(solid, [h.u[0] + 0.15, h.u[1] - 0.15], [fw[0] + 0.15, z.w[1]], 1.67, 1.9, tone("limestone", 0.97));

  // Study tables toward the Kirkland end, lounge groups toward the lawn end.
  const chairC = tone("oakTrim", 1.15);
  for (const t of [0.62, 0.78]) {
    for (const s of [0.3, 0.6]) {
      const u = lerp(z.u, t), w = lerp(z.w, s);
      table(b, u, w, 2.6, 1.0);
      for (const du of [-0.85, 0, 0.85]) {
        chair(b, u + du, w - 0.78, [0, 1], chairC);
        chair(b, u + du, w + 0.78, [0, -1], chairC);
      }
    }
  }
  for (const t of [0.13, 0.33]) {
    const u = lerp(z.u, t), w = lerp(z.w, 0.4);
    b.box(detail, [u - 1.7, u + 1.7], [w - 1.6, w + 1.9], 0, 0.012, tone("rug"));
    sofa(b, u, w - 1.15, 2.2, [0, 1], tone("leather"));
    b.at(solid, u, w, 1.1, 0.6, 0, 0.42, tone("oakTrim"));
    sofa(b, u - 0.7, w + 1.2, 0.85, [0, -1], tone("fabric"));
    sofa(b, u + 0.7, w + 1.2, 0.85, [0, -1], tone("fabric"));
  }
  // The Kirkland end is a step higher, with a ramp down beside the west windows.
  const high = p.features.platform, slope = p.features.ramp;
  for (const r of [high, ...p.bayFloors.filter((bay) => bay.u[0] > high.u[0])]) b.box(solid, r.u, r.w, 0, A.platformHeight, tone("herringbone", 0.92));
  ramp(solid, { axis: "u" }, slope.u[0], 0, slope.u[1], A.platformHeight, slope.w, tone("herringbone", 0.8));

  for (const t of [0.2, 0.5, 0.8]) chandelier(b, lerp(z.u, t), wMid, ceil, 3.05, 0.6);
}

function buildHalls(b: Builder): void {
  const p = b.plan;
  const { solid, glow } = b.m;
  for (const id of ["hallWest", "hallEast"] as const) {
    const z = b.zone(id);
    floorLines(b, z, "u", 0.6, tone("stoneBorder", 1.4), 0.015);
    floorLines(b, z, "w", 0.6, tone("stoneBorder", 1.4), 0.015);
    for (let u = z.u[0] + 1.2; u < z.u[1] - 0.6; u += 2.4) {
      const w = mid(z.w);
      if (holesAt("2").some((h) => u > h.u[0] && u < h.u[1] && w > h.w[0] && w < h.w[1])) continue;
      b.cyl(glow, u, w, z.height - 0.02, 0.11, 0.02, 10, glowColor("panel"));
    }
  }

  // Oak bench between the chimney pilasters in the west hall.
  const bench = p.features.westBench;
  b.seats.push(gridSeat(b.g, mid(bench.u), mid(bench.w), 0, 0, -1, CONFIG.furniture.alumniBenchHeight, "bench"));
  b.box(solid, bench.u, bench.w, 0, 0.46, tone("oakPanel"));
  b.box(solid, bench.u, [bench.w[0] - 0.04, bench.w[1] + 0.02], 0.46, 0.05, tone("leather"));
}

function buildBistro(b: Builder): void {
  const z = b.zone("bistro");
  const p = b.plan;
  const { solid, detail, glow } = b.m;
  const isl = p.features.boothIsland;

  // Wood-look plank tile with dark borders on both sides of the seating island.
  floorLines(b, z, "w", 0.24, tone("bistroTile", 0.82), 0.012);
  for (const u of [isl.u[0] - 0.35, isl.u[1] + 0.35]) b.box(detail, [u - 0.12, u + 0.12], z.w, 0, 0.005, tone("bistroBorder"));

  // Lime banquettes on three sides of the island, backed by oak and a glazed screen.
  const lime = tone("lime"), oak = tone("oakTrim");
  const open = isl.w[1] - A.boothGap; // the servery end of both long runs stays open
  const seat = A.banquetteSeat;
  const runs: Array<{ u: Span; w: Span; back: "u0" | "u1" | "w0" }> = [
    { u: [isl.u[1] - 0.6, isl.u[1]], w: [isl.w[0] + 0.6, open], back: "u1" },
    { u: [isl.u[0], isl.u[0] + 0.6], w: [isl.w[0] + 0.6, open], back: "u0" },
    { u: isl.u, w: [isl.w[0], isl.w[0] + 0.6], back: "w0" },
  ];
  for (const r of runs) {
    b.box(solid, r.u, r.w, 0, 0.2, oak);
    b.box(solid, r.u, r.w, 0.2, seat - 0.2, lime);
    const backU: Span = r.back === "u1" ? [r.u[1] - 0.2, r.u[1] - 0.1] : r.back === "u0" ? [r.u[0] + 0.1, r.u[0] + 0.2] : r.u;
    const backW: Span = r.back === "w0" ? [r.w[0] + 0.1, r.w[0] + 0.2] : r.w;
    b.box(solid, backU, backW, seat, 0.5, lime);
    const wallU: Span = r.back === "u1" ? [r.u[1] - 0.1, r.u[1]] : r.back === "u0" ? [r.u[0], r.u[0] + 0.1] : r.u;
    const wallW: Span = r.back === "w0" ? [r.w[0], r.w[0] + 0.1] : r.w;
    b.box(solid, wallU, wallW, 0, 1.05, oak);
    // A meter of glass in an oak frame above the meter-high wall.
    const alongW = r.back !== "w0";
    const span = alongW ? r.w : r.u;
    const count = Math.max(1, Math.floor(len(span) / CONFIG.furniture.boothSeatSpacing));
    for (let slot = 0; slot < count; slot++) {
      const at = lerp(span, (slot + 0.5) / count);
      const face = r.back === "u0" ? 1 : r.back === "u1" ? -1 : 0;
      b.seats.push(gridSeat(b.g, alongW ? mid(r.u) : at, alongW ? at : mid(r.w), 0, face, alongW ? 0 : 1, seat, "bench"));
    }
    const thin = (s: Span): Span => [mid(s) - 0.015, mid(s) + 0.015];
    b.box(b.m.clear, alongW ? thin(wallU) : wallU, alongW ? wallW : thin(wallW), 1.05, A.screenHeight - 1.05, [0.8, 0.9, 0.95, 1]);
    b.box(solid, wallU, wallW, A.screenHeight, 0.06, oak);
    const long = alongW ? wallW : wallU;
    for (let at = long[0]; at <= long[1] + 0.01; at += len(long) / 6) {
      const post: Span = [at - 0.04, at + 0.04];
      b.box(solid, alongW ? wallU : post, alongW ? post : wallW, 1.05, A.screenHeight - 1.05, oak);
    }
  }

  // Backlit bamboo glass over the west banquette.
  const bam = p.features.bambooWall;
  const bamW: Span = [bam.w[1] + 0.02, bam.w[1] + 0.06];
  b.box(glow, bam.u, bamW, 1.0, 1.75, glowColor("bamboo"));
  for (let i = 0; i < 22; i++) {
    const u = lerp(bam.u, (i + 0.5) / 22 + Math.sin(i * 2.3) * 0.008);
    b.box(detail, [u - 0.025, u + 0.025], [bamW[1], bamW[1] + 0.015], 1.0, 1.75, tone("lime", 0.55));
  }
  for (const t of [0, 1 / 3, 2 / 3, 1]) b.box(detail, [lerp(bam.u, t) - 0.04, lerp(bam.u, t) + 0.04], [bamW[1], bamW[1] + 0.03], 1.0, 1.75, tone("iron"));

  // Tables and tub chairs.
  const tub = (u: number, w: number, du: number, dw: number): void => {
    const chair = CONFIG.furniture.tubChair;
    const shell = tone("tubChair", 0.85);
    const r = chair.radius, rim = chair.rim, wide = r * 2;
    b.cyl(detail, u, w, 0, 0.05, 0.3, 6, tone("steel"));
    b.cyl(detail, u, w, 0.3, r, chair.height - 0.3, 10, tone("tubChair"));
    b.at(detail, u - du * (r - rim / 2), w - dw * (r - rim / 2), du ? rim : wide, dw ? rim : wide, chair.height, chair.back, shell);
    for (const side of [-1, 1]) {
      const offset = side * (r - rim / 2);
      b.at(detail, u - dw * offset, w + du * offset, du ? r : rim, dw ? r : rim, chair.height, chair.back / 2, shell);
    }
    b.seats.push(gridSeat(b.g, u, w, 0, du, dw, chair.height));
  };
  const roundTable = (u: number, w: number, r: number): void => {
    b.cyl(solid, u, w, 0, 0.06, 0.72, 6, tone("steel", 0.7));
    b.cyl(solid, u, w, 0.72, r, 0.04, 14, tone("tableWood"));
  };
  const rowW: number[] = [];
  for (let w = isl.w[0] + 1.6; w < isl.w[1] - A.boothGap - 0.2; w += 1.55) rowW.push(w);
  for (const w of rowW) {
    roundTable(isl.u[1] - 0.95, w, 0.4);
    tub(isl.u[1] - 1.6, w, 1, 0);
    roundTable(isl.u[0] + 0.95, w, 0.4);
    tub(isl.u[0] + 1.6, w, -1, 0);
  }
  for (const u of [lerp(isl.u, 0.3), lerp(isl.u, 0.7)]) {
    roundTable(u, isl.w[0] + 1.0, 0.38);
    tub(u, isl.w[0] + 1.62, 0, -1);
  }

  // Dropped soffit with wood slats over the island, cream drum pendants below.
  const soff: AlumniRect = { u: [isl.u[0] - 0.4, isl.u[1] + 0.4], w: [isl.w[0] - 0.1, isl.w[1] + 0.4] };
  b.box(solid, soff.u, soff.w, A.slatSoffitHeight, z.height - A.slatSoffitHeight, tone("plaster"));
  const plate: AlumniRect = { u: [soff.u[0] + 0.3, soff.u[1] - 0.3], w: [soff.w[0] + 0.3, soff.w[1] - 0.3] };
  b.box(solid, plate.u, plate.w, A.slatSoffitHeight - 0.02, 0.02, tone("slatWood", 0.7));
  for (let u = plate.u[0] + A.slatSpacing / 2; u < plate.u[1]; u += A.slatSpacing) {
    b.box(detail, [u - 0.05, u + 0.05], plate.w, A.slatSoffitHeight - 0.06, 0.04, tone("slatWood"));
  }
  const drop = A.slatSoffitHeight - A.pendantDrop;
  for (const w of rowW.filter((_, i) => i % 2 === 0)) {
    for (const u of [isl.u[1] - 1.2, isl.u[0] + 1.2]) {
      b.cyl(detail, u, w, drop + 0.35, 0.012, A.slatSoffitHeight - drop - 0.35, 4, tone("iron"));
      b.cyl(glow, u, w, drop, 0.42, 0.35, 16, glowColor("drum"));
    }
  }
  for (const w of [lerp(z.w, 0.25), lerp(z.w, 0.5), lerp(z.w, 0.75)]) {
    b.cyl(glow, isl.u[1] + 0.9, w, z.height - 0.02, 0.12, 0.02, 10, glowColor("panel"));
    b.cyl(glow, isl.u[0] - 0.9, w, z.height - 0.02, 0.12, 0.02, 10, glowColor("panel"));
  }

  // Servery 105 behind the pass: sign, menu boards, purple tile, back counter and a hood.
  const sv = p.features.servery;
  const pass = p.passes[0];
  if (pass) {
    b.box(glow, [mid(pass.u) - 1.1, mid(pass.u) + 1.1], [pass.w[0] - 0.06, pass.w[0] - 0.02], 2.45, 0.32, glowColor("sign"));
    b.box(detail, [mid(pass.u) - 1.15, mid(pass.u) + 1.15], [pass.w[0] - 0.02, pass.w[0]], 2.4, 0.42, tone("lime", 0.4));
  }
  b.box(solid, sv.u, sv.w, -A.slabPad, A.slabPad, tone("stoneTile", 0.85));
  b.box(solid, sv.u, sv.w, 3.3, A.ceilingThickness, tone("plaster"));
  b.box(detail, [sv.u[0] + 0.2, sv.u[1] - 0.2], [sv.w[1] - 0.03, sv.w[1]], 0.95, 1.5, tone("purpleTile"));
  b.box(solid, [sv.u[0] + 0.3, sv.u[1] - 0.3], [sv.w[1] - 0.7, sv.w[1] - 0.05], 0, 0.92, tone("steel"));
  b.box(solid, [sv.u[0] + 0.3, sv.u[1] - 0.3], [sv.w[1] - 0.72, sv.w[1] - 0.05], 0.92, 0.05, tone("granite"));
  for (const t of [0.25, 0.5, 0.75]) {
    const u = lerp(sv.u, t);
    b.box(glow, [u - 0.55, u + 0.55], [sv.w[1] - 0.06, sv.w[1] - 0.03], 2.0, 0.6, glowColor("menu"));
  }
  b.box(solid, [sv.u[0] + 0.4, sv.u[1] - 0.4], [sv.w[1] - 0.9, sv.w[1] - 0.05], 2.75, 0.5, tone("steel", 0.95));
}

function buildGrad(b: Builder): void {
  const z = b.zone("grad");
  const { solid, detail, glow } = b.m;

  // Reception desk beside the hall door, workstations toward Kirkland, a lounge corner toward the lawn.
  const door = b.plan.openDoors.find((d) => d.w[1] > z.w[0] - 0.5 && d.w[0] < z.w[0] + 0.5);
  const du = door ? mid(door.u) : lerp(z.u, 0.2);
  const rd: AlumniRect = { u: [du + 1.0, du + 2.7], w: [z.w[0] + 1.3, z.w[0] + 1.95] };
  b.box(solid, rd.u, rd.w, 0, 1.05, tone("oakPanel"));
  b.box(solid, [rd.u[0] - 0.05, rd.u[1] + 0.05], [rd.w[0] - 0.08, rd.w[1] + 0.05], 1.05, 0.05, tone("granite"));
  chair(b, mid(rd.u), rd.w[1] + 0.55, [0, -1], tone("officeChair"));

  for (const u of [z.u[1] - 1.6, z.u[1] - 3.5]) {
    for (const t of [0.35, 0.55, 0.75]) {
      const w = lerp(z.w, t);
      b.at(solid, u, w, 0.75, 1.5, 0.72, 0.04, tone("desk"));
      for (const s of [-0.68, 0.68]) b.at(solid, u, w + s, 0.7, 0.05, 0, 0.72, tone("steel", 0.6));
      b.at(glow, u + 0.28, w, 0.03, 0.55, 0.85, 0.32, glowColor("menu"));
      b.at(detail, u + 0.3, w, 0.05, 0.6, 0.8, 0.4, tone("officeChair"));
      chair(b, u - 0.6, w, [1, 0], tone("officeChair"));
    }
  }

  const lu = z.u[0] + 1.6, lw = lerp(z.w, 0.62);
  b.box(detail, [lu - 1.3, lu + 1.4], [lw - 1.6, lw + 1.6], 0, 0.012, tone("rug", 0.8));
  sofa(b, lu - 0.65, lw, 2.0, [1, 0], tone("fabric", 0.9));
  b.at(solid, lu + 0.35, lw, 0.6, 1.0, 0, 0.4, tone("tableWood"));
  sofa(b, lu + 0.35, lw - 1.25, 0.8, [0, 1], tone("leather"));
  sofa(b, lu + 0.35, lw + 1.25, 0.8, [0, -1], tone("leather"));

  // Bookshelves on the west wall between the north corner and the reception desk.
  const sw: Span = [z.w[0] + 0.02, z.w[0] + 0.42];
  const su: Span = [rd.u[1] + 0.6, z.u[1] - 0.4];
  if (len(su) > 1) {
    b.box(solid, su, sw, 0, 2.2, tone("oakTrim"));
    const books = [tone("bookA"), tone("bookB"), tone("bookC")];
    for (let r = 0; r < 5; r++) b.box(detail, [su[0] + 0.06, su[1] - 0.06], [sw[1], sw[1] + 0.03], 0.3 + r * 0.38, 0.26, books[r % 3]!);
  }

  for (let u = z.u[0] + 1.5; u < z.u[1] - 0.5; u += 2.4) {
    for (let w = z.w[0] + 1.6; w < z.w[1] - 0.5; w += 2.4) b.at(glow, u, w, 1.2, 0.6, z.height - 0.02, 0.02, glowColor("panel"));
  }
}

function builtRooms(plan: AlumniInteriorPlan): Builder {
  const b = new Builder(plan);
  buildShell(b);
  buildLounge(b);
  buildHalls(b);
  buildBistro(b);
  buildGrad(b);
  return b;
}

/** Grid footprints of everything the player collides with between step height and head height. */
export function alumniBlockers(plan: AlumniInteriorPlan = ALUMNI_INTERIOR_PLAN): AlumniRect[] {
  return builtRooms(plan).blockers;
}

/** Pure builder for Alumni Hall's interior. Level 1 is at floor height 0. */
export function buildAlumniInterior(plan: AlumniInteriorPlan = ALUMNI_INTERIOR_PLAN): InteriorBuild {
  const b = builtRooms(plan);

  const g = plan.grid;
  const exits: BuildingEntrance[] = plan.portals.map((p) => {
    const [x, z] = gridPoint(g, p.at[0], p.at[1]);
    const [iu, iw] = inward(p);
    const [nx, nz] = gridPoint(g, iu, iw);
    return { building: A.buildingId, name: p.label, x, z, y: A.elevation, nx, nz, width: p.width, height: p.height };
  });

  const lights = A.lights.map((l) => {
    const z = b.zone(l.zone);
    const longU = len(z.u) >= len(z.w);
    const u = longU ? lerp(z.u, l.along) : mid(z.u);
    const w = longU ? mid(z.w) : lerp(z.w, l.along);
    const [x, zz] = gridPoint(g, u, w);
    return { x, y: A.elevation + l.y, z: zz, range: l.range, intensity: l.intensity };
  });

  // Arrive just inside whichever exterior door is closest to the one used outside.
  const spawn = (outside: BuildingEntrance) => {
    const [ou, ow] = toGrid(g, outside.x, outside.z);
    let best = plan.portals[0]!, bestD = Infinity;
    for (const p of plan.portals) {
      const d = Math.hypot(p.at[0] - ou, p.at[1] - ow);
      if (d < bestD) { best = p; bestD = d; }
    }
    const [x, z] = gridPoint(g, best.spawnU, best.spawnW);
    return { x, y: A.elevation, z, yaw: (g + best.spawnTurn) * RAD };
  };

  const walk = emptyMesh();
  buildStairs(walk, b.m.detail, b.m.solid);
  const storeys = buildStoreys();
  const elevators = buildElevators({ "1": { ...b.m, walk }, ...Object.fromEntries(storeys.map((s) => [s.id, { ...s, walk }])) });
  // The grass is solid too, so a fall outside lands on it.
  const lawn = A.groundReach, y = A.levels.B - 0.3;
  ramp(walk, { axis: "u" }, -57 - lawn, y, -57 + lawn, y, [-lawn, lawn]);

  // Leaving by a door comes out of the outside door on the same face: the one nearest it on the plan.
  const outsideFor = (exit: BuildingEntrance, doors: readonly BuildingEntrance[]): BuildingEntrance | undefined => {
    const portal = plan.portals[exits.indexOf(exit)];
    if (!portal) return undefined;
    const distance = (d: BuildingEntrance): number => {
      const [u, w] = toGrid(g, d.x, d.z);
      return Math.hypot(portal.at[0] - u, portal.at[1] - w);
    };
    return [...doors].sort((p, q) => distance(p) - distance(q))[0];
  };

  return { ...b.m, seats: b.seats, exits, outsideFor, lights, spawn, storeys, walk, elevators };
}
