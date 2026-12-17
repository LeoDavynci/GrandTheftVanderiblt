import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { configuredHoles, cutHoles, holeAt, holeAwareHeight, inConvex, worldHole, type HoleMesh } from "../../src/world/terrainHoles";
import { gridPoint } from "../../shared/grid";
import { AREAWAY_HOLE } from "../../shared/fitButtrick";

const plane = (x: number, z: number): number => 0.03 * x - 0.02 * z + 1;

/** An n by n grid of 2 m cells starting at (x0, z0), on the plane above, indexed like a terrain chunk. */
function grid(n: number, x0: number, z0: number): { mesh: HoleMesh; indices: Uint32Array } {
  const v = n + 1, positions = new Float32Array(v * v * 3), normals = new Float32Array(v * v * 3), uvs = new Float32Array(v * v * 2), colors = new Float32Array(v * v * 4);
  for (let j = 0; j < v; j++) for (let i = 0; i < v; i++) {
    const k = j * v + i, x = x0 + i * 2, z = z0 + j * 2;
    positions.set([x, plane(x, z), z], k * 3);
    normals.set([0, 1, 0], k * 3);
    uvs.set([x / 10, z / 10], k * 2);
    colors.set([1, 1, 1, 1], k * 4);
  }
  const indices: number[] = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * v + i, b = a + 1, c = a + v, e = c + 1; indices.push(a, b, c, b, e, c); }
  return { mesh: { positions, normals, uvs, colors }, indices: Uint32Array.from(indices) };
}

const tris = (mesh: HoleMesh, list: Uint32Array): [number, number, number][][] => {
  const out: [number, number, number][][] = [];
  for (let t = 0; t < list.length; t += 3) out.push([0, 1, 2].map((k) => { const i = list[t + k]! * 3; return [mesh.positions[i]!, mesh.positions[i + 1]!, mesh.positions[i + 2]!] as [number, number, number]; }));
  return out;
};
/** Signed area in x-z and the up component of the face normal (Babylon's indices face up with this winding). */
const area = (t: [number, number, number][]): number => ((t[1]![0] - t[0]![0]) * (t[2]![2] - t[0]![2]) - (t[2]![0] - t[0]![0]) * (t[1]![2] - t[0]![2])) / 2;
const total = (ts: [number, number, number][][]): number => ts.reduce((s, t) => s + area(t), 0);

describe("terrain holes", () => {
  // An L of two convex parts, one rotated 30 degrees, crossing cell edges at odd angles.
  const hole = worldHole(30, [[[2.3, 3.1], [9.7, 3.1], [9.7, 6.4], [2.3, 6.4]], [[4, 6.4], [6.2, 6.4], [7, 9.5], [3.5, 9.2]]], 2.3);
  const { mesh, indices } = grid(10, -4, -2);
  const before = total(tris(mesh, indices));
  const cut = cutHoles(mesh, [indices], [hole]);
  const after = tris(cut.mesh, cut.lists[0]!);

  it("removes exactly the hole's area and keeps every triangle facing up", () => {
    const holeArea = hole.parts.reduce((s, p) => s + Math.abs(p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]!; return a + q[0] * r[1] - r[0] * q[1]; }, 0) / 2), 0);
    expect(total(after)).toBeCloseTo(before - holeArea, 4); // float32 positions
    expect(Math.sign(area(tris(mesh, indices)[0]!))).toBe(Math.sign(before));
    for (const t of after) expect(Math.sign(area(t)) * Math.sign(before)).toBeGreaterThanOrEqual(0);
  });

  it("leaves nothing inside the hole and keeps the clipped ground on the original surface", () => {
    for (const t of after) {
      const cx = (t[0]![0] + t[1]![0] + t[2]![0]) / 3, cz = (t[0]![2] + t[1]![2] + t[2]![2]) / 3;
      expect(holeAt([hole], cx, cz)).toBeNull();
      for (const p of t) expect(p[1]).toBeCloseTo(plane(p[0], p[2]), 4);
    }
  });

  it("keeps the indices of triangles clear of the hole and shares the original vertices", () => {
    expect(cut.mesh.positions.subarray(0, mesh.positions.length)).toEqual(mesh.positions);
    expect(Array.from(cut.lists[0]!.subarray(0, 6))).toEqual(Array.from(indices.subarray(0, 6)));
  });

  it("returns the mesh untouched when the hole is elsewhere", () => {
    const far = worldHole(0, [[[500, 500], [510, 500], [510, 510]]], 1);
    const same = cutHoles(mesh, [indices], [far]);
    expect(same.mesh).toBe(mesh);
    expect(same.lists[0]).toEqual(indices);
  });

  it("drops the ground by the hole depth only inside it", () => {
    const h = holeAwareHeight([hole], () => 5);
    const [ix, iz] = gridPoint(30, 5, 4.5), [ox, oz] = gridPoint(30, 12, 4.5);
    expect(h(ix, iz)).toBeCloseTo(2.7);
    expect(h(ox, oz)).toBe(5);
    expect(inConvex(hole.parts[0]!, ...gridPoint(30, 2.3, 4) as [number, number])).toBe(false); // the rim itself stays ground
  });

  it("matches the Buttrick areaway outline in the massing", () => {
    const configured = CONFIG.terrain.holes[0]!;
    expect(configured.grid).toBe(AREAWAY_HOLE.grid);
    expect(configured.parts).toEqual(AREAWAY_HOLE.parts);
    expect(configuredHoles()).toHaveLength(CONFIG.terrain.holes.length);
  });
});
