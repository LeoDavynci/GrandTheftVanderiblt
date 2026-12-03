// Ground-level entrance parts: doors, P32 canopy, P33 loading dock, P36 steeple (guide sections 3 and 5).
// Pure functions writing into one vertex-colored MeshData, so they cost no draw calls.
import { CONFIG } from "../core/config";
import { tri, vert, type GablePlan, type MeshData, type V } from "./buildingGeometry";
import { addBox, frontOf, seeded } from "./buildingParts";

const K = CONFIG.entrances;
const stone = CONFIG.landmarkParts.stone;

export type DoorStyle = "wood" | "glass" | "house";

/** Door style by facade family: F1/F2/F5 wood in stone, F3/F4/F6 glass and steel, everything else a house door. */
export function doorStyle(family: string | undefined): DoorStyle {
  if (family === "F1" || family === "F2" || family === "F5") return "wood";
  if (family === "F3" || family === "F4" || family === "F6") return "glass";
  return "house";
}

/** Point d out from the wall (negative sign flips to the back wall) and o along it; boxes use yaw with sx = depth, sz = width. */
function frame(plan: GablePlan, back: boolean) {
  const f = frontOf(plan);
  const s = back ? -1 : 1;
  const nx = f.nx * s, nz = f.nz * s;
  const cx = plan.cx + nx * plan.halfAcross, cz = plan.cz + nz * plan.halfAcross;
  const box = (m: MeshData, d0: number, d1: number, o: number, w: number, y0: number, h: number, c: readonly number[]) => {
    addBox(m, cx + nx * (d0 + d1) / 2 - nz * o, y0, cz + nz * (d0 + d1) / 2 + nx * o, d1 - d0, h, w, f.yaw, c);
  };
  return { f, box, width: f.width };
}

/** Door set into the front wall, slabs slightly proud of the facade. sill is the door threshold above baseY. Centered unless a house. */
export function addEntranceDoor(m: MeshData, plan: GablePlan, family: string | undefined, baseY: number, sill: number, wallH: number, seed: string): void {
  const k = K.door, style = doorStyle(family);
  const { box, width } = frame(plan, false);
  const y = baseY + sill, avail = wallH - sill;
  if (avail < k.minWallH) return;
  const house = style === "house";
  const dw = house ? k.houseW : k.w, dh = Math.min(house ? k.houseH : k.h, avail - 0.4);
  const o = house ? (seeded(seed)() * 2 - 1) * Math.max(0, width / 2 - dw - 0.5) * k.houseOffset * 2 : 0;
  const p = k.proud, e = -0.02; // inner faces sink into the wall so no gap shows
  if (style === "wood") {
    const sw = k.surround;
    for (const s of [-1, 1]) box(m, e, p, o + s * (dw / 2 + sw / 2), sw, y, dh + k.lintel * 0.5, stone);
    box(m, e, p, o, dw + sw * 2, y + dh, k.lintel, stone);
    for (const s of [-1, 1]) box(m, e, p * 0.5, o + s * dw / 4, dw / 2 - 0.03, y, dh, CONFIG.entrances.wood);
  } else if (style === "glass") {
    box(m, e, p * 0.7, o, dw + 0.2, y, dh + 0.15, K.steel);
    for (const s of [-1, 1]) box(m, e, p, o + s * dw / 4, dw / 2 - 0.1, y + 0.05, dh - 0.1, K.glass);
  } else {
    box(m, e, p * 0.4, o, dw, y, dh, K.houseDoor);
    box(m, e, p * 0.7, o, dw + 0.3, y + dh, 0.15, CONFIG.landmarkParts.white); // simple trim over the door
  }
}

/** Entrance canopy (P32): flat steel slab with a glass inset, on two columns at the outer corners. Skipped when the wall is too low. */
export function addEntranceCanopy(m: MeshData, plan: GablePlan, baseY: number, sill: number, eaveY: number): boolean {
  const k = K.canopy;
  const top = Math.min(baseY + sill + k.clear, eaveY - 0.3);
  if (eaveY - baseY < k.minWallH || top <= baseY + sill + K.door.h) return false;
  const { box } = frame(plan, false);
  const w = K.door.w + 2 * k.overhang;
  box(m, 0, k.depth, 0, w, top - k.thick, k.thick, K.steel);
  box(m, 0.1, k.depth - 0.1, 0, w - 0.4, top - k.thick + 0.01, k.thick + 0.02, K.glass);
  for (const s of [-1, 1]) box(m, k.depth - 0.25, k.depth - 0.25 + k.post, s * (w / 2 - 0.2), k.post, baseY - 0.1, top - baseY + 0.1 - k.thick, K.steel);
  return true;
}

/** Loading dock (P33) on the back wall: dark recess, roll door, platform and two bumpers. Skipped when the wall is too low. */
export function addLoadingDock(m: MeshData, plan: GablePlan, baseY: number, eaveY: number, seed: string): boolean {
  const k = K.dock;
  if (eaveY - baseY < k.minWallH) return false;
  const { box, width } = frame(plan, true);
  const o = (seeded(seed)() < 0.5 ? -1 : 1) * Math.max(0, width / 2 - k.bayW) * k.sideOffset * 2;
  const y = baseY + k.platformH, h = Math.min(k.bayH, eaveY - y - 0.3);
  box(m, -0.02, 0.08, o, k.bayW + 0.4, y - 0.05, h + 0.1, K.steel); // recess surround
  box(m, -0.02, 0.14, o, k.bayW - 0.2, y, h - 0.1, K.rollDoor);
  box(m, -0.02, k.platformDepth, o, k.bayW + 0.8, baseY - 0.2, k.platformH + 0.2, K.slab);
  for (const s of [-1, 1]) box(m, k.platformDepth, k.platformDepth + k.bumper, o + s * (k.bayW / 2 - 0.3), 0.3, y - 0.7, 0.5, K.bumper);
  return true;
}

/** Octagonal steeple (P36): short drum plus 8-sided cone, 3 to 8 m tall, at the plan center on the roof. */
export function addSteeple(m: MeshData, plan: GablePlan, roofY: number): number {
  const k = K.steeple;
  const r = Math.min(k.maxRadius, plan.halfAcross * k.radiusFrac);
  const h = Math.min(k.maxH, Math.max(k.minH, plan.halfAcross * 2 * k.hFrac));
  const drum = h * k.drumFrac, ring = Array.from({ length: k.seg }, (_, i) => (i / k.seg) * Math.PI * 2);
  const at = (a: number, rr: number, y: number): V => [plan.cx + Math.sin(a) * rr, y, plan.cz + Math.cos(a) * rr];
  const wall = K.slab, cap = K.cap;
  for (let i = 0; i < k.seg; i++) {
    const a0 = ring[i]!, a1 = ring[(i + 1) % k.seg]!, am = (a0 + a1) / 2;
    const n: V = [Math.sin(am), 0, Math.cos(am)];
    const q = [at(a0, r, roofY), at(a1, r, roofY), at(a1, r, roofY + drum), at(a0, r, roofY + drum)].map((p) => vert(m, p, n, [0, 0], wall));
    tri(m, q[0]!, q[1]!, q[2]!, n);
    tri(m, q[0]!, q[2]!, q[3]!, n);
    const cn: V = [Math.sin(am) * (h - drum), r, Math.cos(am) * (h - drum)]; // slope normal, normalized by tri/vert users
    const len = Math.hypot(cn[0], cn[1], cn[2]);
    const nn: V = [cn[0] / len, cn[1] / len, cn[2] / len];
    const t = [at(a0, r * 1.15, roofY + drum), at(a1, r * 1.15, roofY + drum), at(0, 0, roofY + h)].map((p) => vert(m, p, nn, [0, 0], cap));
    tri(m, t[0]!, t[1]!, t[2]!, nn);
  }
  return h;
}
