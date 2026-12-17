// Pure: lays ground layers on the triangles the terrain mesh actually draws, so grass cannot poke up through paving between vertices.
import { TERRAIN_SPACING } from "../../shared/world";

type HeightAt = (x: number, z: number) => number;
/** A vertex being clipped: its spot, height over the drawn ground, and color. */
interface V { x: number; z: number; lift: number; c: number[] }

const clip = (poly: V[], side: (v: V) => number): V[] => poly.flatMap((a, i) => {
  const b = poly[(i + 1) % poly.length]!, sa = side(a), sb = side(b), out: V[] = sa >= 0 ? [a] : [];
  if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) {
    const t = sa / (sa - sb), mix = (p: number, q: number) => p + (q - p) * t;
    out.push({ x: mix(a.x, b.x), z: mix(a.z, b.z), lift: mix(a.lift, b.lift), c: a.c.map((p, k) => mix(p, b.c[k]!)) });
  }
  return out;
});

// Where a triangle is tested for ground poking through: weights of its three corners.
const PROBES = [[2, 2, 2], [3, 3, 0], [0, 3, 3], [3, 0, 3], [4.5, 1.5, 0], [1.5, 4.5, 0], [0, 4.5, 1.5], [0, 1.5, 4.5], [1.5, 0, 4.5], [4.5, 0, 1.5]].map((w) => w.map((v) => v / 6));

/** The drawn ground and the bilinear `heightAt` it came from, reading each grid corner once: this runs millions of times at load. */
function grid(heightAt: HeightAt): { surface: HeightAt; bilinear: HeightAt } {
  const S = TERRAIN_SPACING, seen = new Map<number, number>();
  const corner = (i: number, j: number): number => {
    const k = i * 65536 + j;
    let h = seen.get(k);
    if (h === undefined) seen.set(k, (h = heightAt(i * S, j * S)));
    return h;
  };
  const surface = (x: number, z: number): number => {
    const i = Math.floor(x / S), j = Math.floor(z / S), u = x / S - i, v = z / S - j, b = corner(i + 1, j), c = corner(i, j + 1);
    // the mesh splits each cell from (1, 0) to (0, 1), see terrainSurfaceAt
    return u + v <= 1 ? (1 - u - v) * corner(i, j) + u * b + v * c : (u + v - 1) * corner(i + 1, j + 1) + (1 - v) * b + (1 - u) * c;
  };
  const bilinear = (x: number, z: number): number => {
    const i = Math.floor(x / S), j = Math.floor(z / S), u = x / S - i, v = z / S - j;
    return (corner(i, j) * (1 - u) + corner(i + 1, j) * u) * (1 - v) + (corner(i, j + 1) * (1 - u) + corner(i + 1, j + 1) * u) * v;
  };
  return { surface, bilinear };
}

/**
 * Set every vertex its own lift above the drawn ground, then cut along the terrain's cell lines and diagonals only those triangles
 * the ground would still come within `margin` m of poking through. `colors` is RGBA per vertex, or empty.
 */
export function drapeOnTerrain(positions: readonly number[], indices: readonly number[], colors: readonly number[], heightAt: HeightAt, margin: number): { positions: number[]; indices: number[]; colors: number[] } {
  const out = { positions: positions.slice(), indices: [] as number[], colors: colors.slice() }, S = TERRAIN_SPACING;
  const { surface, bilinear } = grid(heightAt);
  const lifts = new Float64Array(positions.length / 3), ground = new Float64Array(positions.length / 3);
  for (let i = 0; i < lifts.length; i++) {
    const x = positions[i * 3]!, z = positions[i * 3 + 2]!;
    lifts[i] = positions[i * 3 + 1]! - bilinear(x, z);
    ground[i] = surface(x, z);
    out.positions[i * 3 + 1] = lifts[i]! + ground[i]!;
  }
  const vert = (v: V): number => {
    out.positions.push(v.x, v.lift + surface(v.x, v.z), v.z);
    out.colors.push(...v.c);
    return out.positions.length / 3 - 1;
  };
  for (let t = 0; t < indices.length; t += 3) {
    const a = indices[t]!, b = indices[t + 1]!, c = indices[t + 2]!;
    const room = Math.max(margin, Math.min(lifts[a]!, lifts[b]!, lifts[c]!) - margin); // ground shows only where it rises past the paving's own lift
    const on = PROBES.every(([p, q, r]) => surface(p! * positions[a * 3]! + q! * positions[b * 3]! + r! * positions[c * 3]!,
      p! * positions[a * 3 + 2]! + q! * positions[b * 3 + 2]! + r! * positions[c * 3 + 2]!) - (p! * ground[a]! + q! * ground[b]! + r! * ground[c]!) <= room);
    if (on) { out.indices.push(a, b, c); continue; }
    const tri = [a, b, c].map((i): V => ({ x: positions[i * 3]!, z: positions[i * 3 + 2]!, lift: lifts[i]!, c: colors.slice(i * 4, i * 4 + 4) }));
    const xs = tri.map((v) => v.x), zs = tri.map((v) => v.z);
    for (let ix = Math.floor(Math.min(...xs) / S); ix * S < Math.max(...xs); ix++) for (let iz = Math.floor(Math.min(...zs) / S); iz * S < Math.max(...zs); iz++) {
      const x0 = ix * S, z0 = iz * S;
      const cell = clip(clip(clip(clip(tri, (v) => v.x - x0), (v) => x0 + S - v.x), (v) => v.z - z0), (v) => z0 + S - v.z);
      for (const sign of [1, -1]) { // the two halves either side of the cell's diagonal
        const poly = clip(cell, (v) => sign * (x0 + z0 + S - v.x - v.z)), at: number[] = [];
        for (let j = 1; j + 1 < poly.length; j++) {
          const p = poly[0]!, q = poly[j]!, r = poly[j + 1]!;
          if (Math.abs((q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x)) > 1e-6) out.indices.push((at[0] ??= vert(p)), (at[j] ??= vert(q)), (at[j + 1] ??= vert(r)));
        }
      }
    }
  }
  return out;
}
