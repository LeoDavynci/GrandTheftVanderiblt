import { CHUNK_SIZE } from "../../shared/world";

// Pure map helpers: world meters <-> map pixels, teleport validation, and the title-screen orbit. No DOM.
export interface Bounds { minX: number; maxX: number; minZ: number; maxZ: number }
export interface Named { name: string; x: number; z: number }

/** Bounding box in meters of a set of "cx,cz" chunk keys. Empty input gives a zero box. */
export function boundsOfChunks(keys: Iterable<string>, size = CHUNK_SIZE): Bounds {
  const b = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };
  for (const k of keys) {
    const [cx, cz] = k.split(",").map(Number) as [number, number];
    b.minX = Math.min(b.minX, cx * size); b.maxX = Math.max(b.maxX, (cx + 1) * size);
    b.minZ = Math.min(b.minZ, cz * size); b.maxZ = Math.max(b.maxZ, (cz + 1) * size);
  }
  return Number.isFinite(b.minX) ? b : { minX: 0, maxX: 0, minZ: 0, maxZ: 0 };
}

/** +x east is right, +z north is up, so the pixel row grows as z falls. */
export const worldToMap = (b: Bounds, pxPerM: number, x: number, z: number): [number, number] => [(x - b.minX) * pxPerM, (b.maxZ - z) * pxPerM];
export const mapToWorld = (b: Bounds, pxPerM: number, px: number, py: number): [number, number] => [b.minX + px / pxPerM, b.maxZ - py / pxPerM];

/** A drop is valid only on a chunk that has terrain, otherwise SafeGround would snap the player straight back. */
export function chunkAvailable(available: ReadonlySet<string>, x: number, z: number, size = CHUNK_SIZE): boolean {
  return available.has(`${Math.floor(x / size)},${Math.floor(z / size)}`);
}

/** Closest named point within maxM of (x, z), or null. */
export function nearestNamed(list: readonly Named[], x: number, z: number, maxM: number): Named | null {
  let best: Named | null = null, bd = maxM;
  for (const n of list) { const d = Math.hypot(n.x - x, n.z - z); if (d <= bd) { bd = d; best = n; } }
  return best;
}

/** Camera for the title screen: a slow circle of radius r around c at height h, always looking at the center with a gentle bob. */
export function orbitPose(t: number, c: { x: number; z: number }, r: number, h: number, periodSec: number): { pos: [number, number, number]; target: [number, number, number] } {
  const a = (t / periodSec) * Math.PI * 2;
  return { pos: [c.x + Math.cos(a) * r, h + Math.sin(a * 2) * h * 0.12, c.z + Math.sin(a) * r], target: [c.x, h * 0.25, c.z] };
}

/** Centroid of a polygon's vertices; good enough to pin a building on the map. */
export function centroid(poly: readonly (readonly [number, number])[]): { x: number; z: number } {
  let x = 0, z = 0;
  for (const p of poly) { x += p[0]; z += p[1]; }
  return { x: x / poly.length, z: z / poly.length };
}
