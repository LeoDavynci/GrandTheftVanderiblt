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

export interface TourStop { name: string; x: number; z: number; r: number; h: number }

/** Title screen tour: which stop is showing at time t, its orbit camera, and the overlay opacity. The overlay is full right after a jump so streaming can catch up, then fades out to reveal the new stop; the backdrop fills it with the last frame of the old stop, so it reads as a cross fade. */
export function tourPose(t: number, stops: readonly TourStop[], dwell: number, sweepDeg: number, holdSec: number, fadeSec: number): { index: number; stop: TourStop; fade: number; pose: ReturnType<typeof orbitPose> } {
  const k = Math.floor(t / dwell), index = k % stops.length, local = t - k * dwell, stop = stops[index] as TourStop;
  const fade = local < holdSec ? 1 : Math.max(0, 1 - (local - holdSec) / fadeSec);
  return { index, stop, fade, pose: orbitPose(local + index * 7.3, stop, stop.r, stop.h, (dwell * 360) / sweepDeg) };
}

/** Centroid of a polygon's vertices; good enough to pin a building on the map. */
export function centroid(poly: readonly (readonly [number, number])[]): { x: number; z: number } {
  let x = 0, z = 0;
  for (const p of poly) { x += p[0]; z += p[1]; }
  return { x: x / poly.length, z: z / poly.length };
}

export interface OtherPlayer { id: number; name: string; x: number; z: number }

/** Where another player shows on a round minimap of radius radiusM turned by rot: unit-circle offset (x right, y down, 1 is the rim), pinned to the rim with `far` set when they are out of range. */
export function minimapOffset(dx: number, dz: number, rot: number, radiusM: number): { x: number; y: number; far: boolean } {
  const px = dx / radiusM, py = -dz / radiusM, c = Math.cos(rot), s = Math.sin(rot);
  const x = px * c - py * s, y = px * s + py * c, d = Math.hypot(x, y);
  return d > 1 ? { x: x / d, y: y / d, far: true } : { x, y, far: false };
}

/** A steady colour per player id, so a dot on the map is the same one every time. */
export const playerColor = (id: number): string => `hsl(${(id * 137.5) % 360} 80% 55%)`;
