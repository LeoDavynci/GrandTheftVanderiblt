import earcut from "earcut";
import { TERRAIN_SPACING } from "../../shared/world";
import type { MeshData, Pt } from "./pathsGeometry";

// Cut at every terrain grid edge and at the shared diagonal of its two triangles.
const axes = [([x]: Pt) => x, ([, z]: Pt) => z, ([x, z]: Pt) => x + z];
const spacing = TERRAIN_SPACING;

function splitAtGrid(poly: Pt[], along: (p: Pt) => number): Pt[][] {
  const pieces: Pt[][] = [];
  const values = poly.map(along);
  const max = Math.max(...values);
  for (let cut = (Math.floor(Math.min(...values) / spacing) + 1) * spacing; cut < max; cut += spacing) {
    const lower: Pt[] = [], upper: Pt[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
      const da = along(a) - cut, db = along(b) - cut;
      if (da <= 0) lower.push(a);
      if (da >= 0) upper.push(a);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
        const t = da / (da - db);
        const point: Pt = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        lower.push(point);
        upper.push(point);
      }
    }
    if (lower.length >= 3) pieces.push(lower);
    poly = upper;
  }
  if (poly.length >= 3) pieces.push(poly);
  return pieces;
}

export function pavementMesh(rings: Pt[][], lift: number, heightAt: (x: number, z: number) => number): MeshData {
  const points = rings.flat();
  let count = 0;
  const holes = rings.slice(0, -1).map(r => (count += r.length));
  const tris = earcut(points.flat(), holes);
  const mesh: MeshData = { positions: [], indices: [] };
  for (let i = 0; i < tris.length; i += 3) {
    let pieces = [[points[tris[i]!]!, points[tris[i + 1]!]!, points[tris[i + 2]!]!]];
    for (const axis of axes) pieces = pieces.flatMap(poly => splitAtGrid(poly, axis));
    for (const piece of pieces) {
      const base = mesh.positions.length / 3;
      for (const [x, z] of piece) mesh.positions.push(x, heightAt(x, z) + lift, z);
      for (let j = 1; j < piece.length - 1; j++) mesh.indices.push(base, base + j, base + j + 1);
    }
  }
  return mesh;
}
