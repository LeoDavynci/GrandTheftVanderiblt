import { chunkOf } from "../../shared/coords";
import { chunkKey } from "./chunkStreamer";

export interface Footprinted { footprint: [number, number][] }

/** Mean of the footprint vertices, meters. Good enough to pick an owning chunk. */
export function centroid(footprint: [number, number][]): { x: number; z: number } {
  let x = 0, z = 0;
  for (const p of footprint) { x += p[0]; z += p[1]; }
  const n = footprint.length || 1;
  return { x: x / n, z: z / n };
}

/** Groups buildings by the chunk holding their footprint centroid. Key is "cx,cz" (chunkKey). Empty chunks have no entry. */
export function groupByChunk<T extends Footprinted>(buildings: readonly T[]): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const b of buildings) {
    const { cx, cz } = chunkOf(centroid(b.footprint));
    const k = chunkKey(cx, cz);
    const list = out.get(k);
    if (list) list.push(b); else out.set(k, [b]);
  }
  return out;
}
