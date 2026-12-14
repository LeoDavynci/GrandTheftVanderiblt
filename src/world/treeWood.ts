import { CONFIG } from "../core/config";

// Pure: the wood of one tree form in unit-tree space (height 1, crown radius 1). The trunk bends and leans, limbs fork off its upper
// part toward the crown lobes, branches split off the limbs, and leafless trees add twigs. The crown is moved over the leaning top.

export type P3 = [number, number, number];
export type Lobe = readonly [number, number, number, number, number]; // x, y, z, radius, half height
/** A tapered tube along path, diameters d0 at the start and d1 at the end. Order 0 is the trunk, 1 limbs, 2 branches, 3 twigs. */
export interface Bough { path: P3[]; d0: number; d1: number; order: 0 | 1 | 2 | 3 }
export interface TreeWood { boughs: Bough[]; top: P3; lobes: Lobe[] }

const hash = (i: number): number => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const along = (path: P3[], t: number): P3 => {
  const f = Math.min(0.9999, Math.max(0, t)) * (path.length - 1), i = Math.floor(f), k = f - i, a = path[i]!, b = path[i + 1]!;
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
};

/** A gently arched path from a to b: the middle rises by lift and swings sideways by swing, and inner points wander by kink of the length. */
function arc(a: P3, b: P3, lift: number, swing: number, points: number, kink = 0, key = 0): P3[] {
  const dx = b[0] - a[0], dz = b[2] - a[2], h = Math.hypot(dx, dz) || 1, sx = -dz / h, sz = dx / h, len = Math.hypot(dx, b[1] - a[1], dz);
  return Array.from({ length: points }, (_, k) => {
    const t = k / (points - 1), bump = Math.sin(Math.PI * t), j = k > 0 && k < points - 1 ? kink * len : 0;
    const wx = (hash(key + k * 3.1) - 0.5) * j, wy = (hash(key + k * 5.7) - 0.5) * j * 0.6, wz = (hash(key + k * 7.3) - 0.5) * j;
    return [lerp(a[0], b[0], t) + sx * swing * bump + wx, lerp(a[1], b[1], t) + lift * bump + wy, lerp(a[2], b[2], t) + sz * swing * bump + wz];
  });
}

/** Pure: the trunk, limbs, branches and (bare trees) twigs of one tree form, and the crown lobes moved over the trunk's leaning top. */
export function treeWood(trunkH: number, rawLobes: readonly Lobe[], seed: number, bare: boolean): TreeWood {
  const W = CONFIG.trees.wood, T = CONFIG.trees.trunk, h = (k: number) => hash(seed * 7.31 + k);
  // Trunk: leans toward one side, bows a little toward another, and flares at the root.
  const lean = lerp(W.lean[0], W.lean[1], h(1)), la = h(2) * Math.PI * 2, ba = la + (h(3) - 0.5) * 3, bow = W.bow * (0.5 + h(4));
  const trunk: P3[] = Array.from({ length: 6 }, (_, k) => {
    const t = k / 5, l = lean * t ** 1.7, b = bow * Math.sin(Math.PI * t);
    return [Math.cos(la) * l + Math.cos(ba) * b, trunkH * t, Math.sin(la) * l + Math.sin(ba) * b];
  });
  const top = trunk[5]!;
  const lobes: Lobe[] = rawLobes.map(([x, y, z, r, hh]) => [x + top[0], y, z + top[2], r, hh]);
  const boughs: Bough[] = [{ path: trunk, d0: T.bottom, d1: T.top, order: 0 }];
  // Limbs: spread around each lobe, starting along the upper trunk, reaching out to the lobe's sides (further on bare trees).
  const count = Math.max(bare ? W.bareLimbs : W.limbs, lobes.length), reach = bare ? W.bareReach : W.leafyReach;
  for (let i = 0; i < count; i++) {
    const [lx, ly, lz, r, hh] = lobes[i % lobes.length]!, inLobe = Math.ceil((count - (i % lobes.length)) / lobes.length), k = Math.floor(i / lobes.length);
    const a = h(10 + i) * 0.8 + (k / inLobe) * Math.PI * 2 + h(5) * 6.28, out = r * reach * (inLobe > 1 || lobes.length > 1 ? 1 : 0.6) * (0.7 + 0.3 * h(20 + i));
    const end: P3 = [lx + Math.cos(a) * out, ly + hh * lerp(-0.1, 0.45, h(30 + i)), lz + Math.sin(a) * out];
    const start = along(trunk, lerp(W.forkLow, 1, h(40 + i)));
    const d0 = T.limb * (0.85 + 0.3 * h(50 + i));
    const limb = arc(start, end, W.limbLift * (0.5 + h(60 + i)), (h(70 + i) - 0.5) * W.limbSwing, 5, W.kink, seed * 3.7 + i * 13);
    boughs.push({ path: limb, d0, d1: d0 * 0.3, order: 1 });
    // Branches off the limb, turned out to either side and a little up.
    const len = Math.hypot(end[0] - start[0], end[1] - start[1], end[2] - start[2]);
    const [b0, b1] = bare ? W.bareBranches : W.branches, nb = b0 + Math.floor(h(80 + i) * (b1 - b0 + 1));
    for (let j = 0; j < nb; j++) {
      const s = along(limb, lerp(0.35, 0.85, (j + h(90 + i * 7 + j)) / nb)), side = (j % 2 ? 1 : -1) * lerp(0.5, 1.1, h(100 + i * 7 + j));
      const dir = Math.atan2(end[2] - start[2], end[0] - start[0]) + side, bl = len * lerp(0.3, 0.5, h(110 + i * 7 + j));
      const be: P3 = [s[0] + Math.cos(dir) * bl * 0.8, s[1] + bl * lerp(0.15, 0.6, h(120 + i * 7 + j)), s[2] + Math.sin(dir) * bl * 0.8];
      const bd = d0 * 0.45, branch = arc(s, be, bl * 0.12, 0, 3, W.kink, seed * 5.3 + i * 17 + j);
      boughs.push({ path: branch, d0: bd, d1: bd * 0.3, order: 2 });
      const twigs = bare ? W.twigs : W.leafyTwigs;
      for (let m = 0; m < twigs; m++) {
        const ts = along(branch, lerp(0.45, 0.95, (m + h(130 + i * 11 + j * 3 + m)) / twigs)), ta = dir + (m % 2 ? 0.7 : -0.7) + (h(140 + i * 11 + j * 3 + m) - 0.5);
        const tl = bl * lerp(0.35, 0.6, h(150 + i * 11 + j * 3 + m));
        boughs.push({ path: [ts, [ts[0] + Math.cos(ta) * tl * 0.8, ts[1] + tl * 0.55, ts[2] + Math.sin(ta) * tl * 0.8]], d0: bd * 0.4, d1: bd * 0.12, order: 3 });
      }
    }
  }
  return { boughs, top, lobes };
}
