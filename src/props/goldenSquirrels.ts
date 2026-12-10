import { CONFIG } from "../core/config";

export interface SquirrelSpot { x: number; z: number; yaw: number }
interface TreeLite { x: number; z: number; crownRadius: number }

const G = CONFIG.goldenSquirrels;

/** Pure: `count` hiding places at the foot of trees, picked in a seeded shuffle so each is at least minSep meters from the others. Same trees in, same spots out. */
export function pickSquirrelSpots(trees: readonly TreeLite[], count: number = G.count, seed: number = G.seed, minSep: number = G.minSepM): SquirrelSpot[] {
  let s = seed >>> 0;
  const rand = (): number => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const order = trees.map((t, i) => ({ t, k: rand(), i })).sort((a, b) => a.k - b.k || a.i - b.i);
  const out: SquirrelSpot[] = [];
  for (const { t } of order) {
    if (out.length >= count) break;
    if (out.some((q) => Math.hypot(q.x - t.x, q.z - t.z) < minSep)) continue;
    const yaw = rand() * Math.PI * 2, off = G.offset + t.crownRadius * 0.1;
    out.push({ x: t.x + Math.sin(yaw) * off, z: t.z + Math.cos(yaw) * off, yaw: rand() * Math.PI * 2 });
  }
  return out;
}
