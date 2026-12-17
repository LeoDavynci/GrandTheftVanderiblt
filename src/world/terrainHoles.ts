// Pure: opt-in holes in the terrain mesh (CONFIG.terrain.holes), for sunken areas narrower than the 2 m height grid can carve,
// such as the Buttrick Hall areaway. Triangles are clipped exactly against convex parts in the x-z plane; the parts' walls and
// floor are drawn by the building that owns the hole. Heights (terrain.heightAt) are left alone, so building bases do not move.
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";

type Pt = readonly [number, number];

/** A hole in world x-z: convex parts (any winding), the drop to its floor below the rim, and the parts' bounding box. */
export interface TerrainHole { parts: Pt[][]; depth: number; box: [number, number, number, number] }

/** Terrain mesh attributes, as built for a chunk: three position, three normal, two uv and four colour floats per vertex. */
export interface HoleMesh { positions: Float32Array; normals: Float32Array; uvs: Float32Array; colors: Float32Array }

const STRIDE = 12; // position 3, normal 3, uv 2, colour 4
type Vert = Float64Array;

/** The configured holes in world coordinates. */
export function configuredHoles(): TerrainHole[] {
  return CONFIG.terrain.holes.map((h) => worldHole(h.grid, h.parts, h.depth));
}

export function worldHole(grid: number, parts: readonly (readonly Pt[])[], depth: number): TerrainHole {
  const world = parts.map((part) => ccw(part.map(([u, w]) => gridPoint(grid, u, w) as Pt)));
  const xs = world.flat().map((p) => p[0]), zs = world.flat().map((p) => p[1]);
  return { parts: world, depth, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] };
}

const signedArea = (poly: readonly Pt[]): number => {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j]![0] * poly[i]![1] - poly[i]![0] * poly[j]![1];
  return a / 2;
};
const ccw = (poly: Pt[]): Pt[] => signedArea(poly) < 0 ? [...poly].reverse() : poly;

/** Left of the directed edge a to b (inside a counter-clockwise part) is positive. */
const side = (a: Pt, b: Pt, x: number, z: number): number => (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);

/** True strictly inside a convex counter-clockwise part (edges count as outside, so clipped rims are kept). */
export function inConvex(part: readonly Pt[], x: number, z: number, eps = CONFIG.terrain.holeEps): boolean {
  for (let i = 0; i < part.length; i++) if (side(part[i]!, part[(i + 1) % part.length]!, x, z) <= eps) return false;
  return true;
}

/** The hole whose part covers (x, z), or null. */
export function holeAt(holes: readonly TerrainHole[], x: number, z: number): TerrainHole | null {
  for (const h of holes) {
    if (x < h.box[0] || x > h.box[2] || z < h.box[1] || z > h.box[3]) continue;
    if (h.parts.some((p) => inConvex(p, x, z))) return h;
  }
  return null;
}

/** True when a disc of radius r around (x, z) reaches into a hole (centre and eight points on the rim are tested). */
export function nearHole(holes: readonly TerrainHole[], x: number, z: number, r: number = CONFIG.terrain.holeClear): boolean {
  if (holeAt(holes, x, z)) return true;
  for (let k = 0; k < 8; k++) if (holeAt(holes, x + r * Math.cos(k * Math.PI / 4), z + r * Math.sin(k * Math.PI / 4))) return true;
  return false;
}

/** True within r metres of a hole's bounding box. For wide clearances, where the rim samples of nearHole could miss a narrow hole. */
export function nearHoleBox(holes: readonly TerrainHole[], x: number, z: number, r: number): boolean {
  return holes.some((h) => x >= h.box[0] - r && x <= h.box[2] + r && z >= h.box[1] - r && z <= h.box[3] + r);
}

/** Ground height with the holes taken out: the floor depth below the terrain inside a hole. For fall checks, not for placement. */
export function holeAwareHeight(holes: readonly TerrainHole[], heightAt: (x: number, z: number) => number): (x: number, z: number) => number {
  return (x, z) => heightAt(x, z) - (holeAt(holes, x, z)?.depth ?? 0);
}

const lerp = (a: Vert, b: Vert, t: number): Vert => { const o = new Float64Array(STRIDE); for (let i = 0; i < STRIDE; i++) o[i] = a[i]! + (b[i]! - a[i]!) * t; return o; };

/** Splits a convex polygon (vertices with x at 0 and z at 2) by the line a to b: the part on the left (inside) and on the right. */
function split(poly: Vert[], a: Pt, b: Pt): { inside: Vert[]; outside: Vert[] } {
  const inside: Vert[] = [], outside: Vert[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!, q = poly[(i + 1) % poly.length]!;
    const sp = side(a, b, p[0]!, p[2]!), sq = side(a, b, q[0]!, q[2]!);
    if (sp >= 0) inside.push(p);
    if (sp <= 0) outside.push(p);
    if ((sp > 0 && sq < 0) || (sp < 0 && sq > 0)) {
      const c = lerp(p, q, sp / (sp - sq));
      inside.push(c);
      outside.push(c);
    }
  }
  return { inside, outside };
}

const area2 = (poly: Vert[]): number => {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j]![0]! * poly[i]![2]! - poly[i]![0]! * poly[j]![2]!;
  return Math.abs(a);
};

/** The pieces of a convex polygon outside a convex part, each convex, in the polygon's own winding. */
export function subtractConvex(poly: Vert[], part: readonly Pt[]): Vert[][] {
  const out: Vert[][] = [];
  let rest = poly;
  for (let i = 0; i < part.length && rest.length >= 3; i++) {
    const { inside, outside } = split(rest, part[i]!, part[(i + 1) % part.length]!);
    if (outside.length >= 3 && area2(outside) > CONFIG.terrain.holeEps) out.push(outside);
    rest = inside;
  }
  if (rest.length >= 3 && area2(rest) > CONFIG.terrain.holeEps && !inConvex(part, ...centroid(rest))) out.push(rest); // only on degenerate parts
  return out;
}

const centroid = (poly: Vert[]): [number, number] => [poly.reduce((s, v) => s + v[0]!, 0) / poly.length, poly.reduce((s, v) => s + v[2]!, 0) / poly.length];

const overlaps = (h: TerrainHole, x0: number, z0: number, x1: number, z1: number): boolean => x1 >= h.box[0] && x0 <= h.box[2] && z1 >= h.box[1] && z0 <= h.box[3];

/**
 * Cuts the holes out of an indexed terrain mesh. Triangles clear of every hole keep their indices; the rest are clipped and their
 * pieces get new vertices (attributes interpolated, normals renormalised) appended to the shared buffers, so several index lists
 * (the near mesh and its coarse LOD) can share them. Returns the mesh unchanged when no hole reaches it.
 */
export function cutHoles(mesh: HoleMesh, lists: readonly Uint32Array[], holes: readonly TerrainHole[]): { mesh: HoleMesh; lists: Uint32Array[] } {
  const p = mesh.positions;
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < p.length; i += 3) { x0 = Math.min(x0, p[i]!); x1 = Math.max(x1, p[i]!); z0 = Math.min(z0, p[i + 2]!); z1 = Math.max(z1, p[i + 2]!); }
  const near = holes.filter((h) => overlaps(h, x0, z0, x1, z1));
  if (!near.length) return { mesh, lists: [...lists] };
  const extra: number[] = [];
  let count = p.length / 3;
  const read = (i: number): Vert => Float64Array.from([
    ...mesh.positions.subarray(i * 3, i * 3 + 3), ...mesh.normals.subarray(i * 3, i * 3 + 3),
    ...mesh.uvs.subarray(i * 2, i * 2 + 2), ...mesh.colors.subarray(i * 4, i * 4 + 4)]);
  const out = lists.map((list) => {
    const kept: number[] = [];
    for (let t = 0; t < list.length; t += 3) {
      const ids = [list[t]!, list[t + 1]!, list[t + 2]!];
      const xs = ids.map((i) => p[i * 3]!), zs = ids.map((i) => p[i * 3 + 2]!);
      const hit = near.filter((h) => overlaps(h, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)));
      if (!hit.length) { kept.push(...ids); continue; }
      const tri = ids.map(read);
      let pieces: Vert[][] = [tri];
      for (const h of hit) for (const part of h.parts) pieces = pieces.flatMap((piece) => subtractConvex(piece, part));
      if (pieces.length === 1 && pieces[0]!.length === 3 && pieces[0]!.every((v, k) => v === tri[k])) {
        kept.push(...ids); // wholly outside every part: the same three vertices come back
        continue;
      }
      for (const piece of pieces) {
        const base = count;
        for (const v of piece) {
          const n = Math.hypot(v[3]!, v[4]!, v[5]!) || 1;
          v[3] = v[3]! / n; v[4] = v[4]! / n; v[5] = v[5]! / n;
          extra.push(...v);
          count++;
        }
        for (let k = 1; k + 1 < piece.length; k++) kept.push(base, base + k, base + k + 1);
      }
    }
    return Uint32Array.from(kept);
  });
  if (!extra.length) return { mesh, lists: out };
  const n0 = p.length / 3, n = count;
  const grow = (src: Float32Array, size: number, offset: number): Float32Array => {
    const dst = new Float32Array(n * size);
    dst.set(src);
    for (let v = 0; v < n - n0; v++) for (let k = 0; k < size; k++) dst[(n0 + v) * size + k] = extra[v * STRIDE + offset + k]!;
    return dst;
  };
  return { mesh: { positions: grow(mesh.positions, 3, 0), normals: grow(mesh.normals, 3, 3), uvs: grow(mesh.uvs, 2, 6), colors: grow(mesh.colors, 4, 8) }, lists: out };
}
