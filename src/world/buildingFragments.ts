import { emptyMesh, type MeshData } from "./buildingGeometry";

type Vertex = number[];

/** Clip faces into bounded pieces, interpolating UVs, normals and colors at each cut. */
export function buildingFragments(source: MeshData, maxSpan: number): MeshData[] {
  const vertices: Vertex[] = [];
  for (let i = 0; i < source.positions.length / 3; i++) {
    vertices.push([
      ...source.positions.slice(i * 3, i * 3 + 3),
      ...source.normals.slice(i * 3, i * 3 + 3),
      ...source.uvs.slice(i * 2, i * 2 + 2),
      ...source.colors.slice(i * 4, i * 4 + 4),
    ]);
  }
  const faces: Vertex[][] = [];
  for (let i = 0; i < source.indices.length; i += 3) {
    faces.push(source.indices.slice(i, i + 3).map((index) => vertices[index]!));
  }
  const fragments: MeshData[] = [];
  split(faces);
  return fragments;

  function split(polygons: Vertex[][]): void {
    if (!polygons.length) return;
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (const face of polygons) for (const vertex of face) {
      for (let axis = 0; axis < 3; axis++) {
        min[axis] = Math.min(min[axis]!, vertex[axis]!);
        max[axis] = Math.max(max[axis]!, vertex[axis]!);
      }
    }
    const spans = max.map((value, axis) => value - min[axis]!);
    const longest = Math.max(...spans);
    if (longest <= maxSpan) {
      const mesh = emptyMesh();
      const indices = new Map<Vertex, number>();
      for (const face of polygons) {
        const ring = face.map((vertex) => {
          const existing = indices.get(vertex);
          if (existing !== undefined) return existing;
          const index = indices.size;
          indices.set(vertex, index);
          mesh.positions.push(...vertex.slice(0, 3));
          mesh.normals.push(...vertex.slice(3, 6));
          mesh.uvs.push(...vertex.slice(6, 8));
          mesh.colors.push(...vertex.slice(8));
          return index;
        });
        for (let i = 1; i < ring.length - 1; i++) mesh.indices.push(ring[0]!, ring[i]!, ring[i + 1]!);
      }
      fragments.push(mesh);
      return;
    }

    const axis = spans.indexOf(longest), cut = min[axis]! + longest / 2;
    const low: Vertex[][] = [], high: Vertex[][] = [];
    for (const face of polygons) {
      if (face.every((v) => v[axis]! <= cut)) { low.push(face); continue; }
      if (face.every((v) => v[axis]! >= cut)) { high.push(face); continue; }
      const a: Vertex[] = [], b: Vertex[] = [];
      for (let i = 0; i < face.length; i++) {
        const from = face[i]!, to = face[(i + 1) % face.length]!;
        const d0 = from[axis]! - cut, d1 = to[axis]! - cut;
        if (d0 <= 0) a.push(from);
        if (d0 >= 0) b.push(from);
        if (d0 * d1 < 0) {
          const t = d0 / (d0 - d1);
          const intersection = from.map((value, j) => value + t * (to[j]! - value));
          intersection[axis] = cut;
          a.push(intersection); b.push(intersection);
        }
      }
      low.push(a); high.push(b);
    }
    split(low); split(high);
  }
}
