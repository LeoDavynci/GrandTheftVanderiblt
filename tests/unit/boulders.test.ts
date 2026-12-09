import { describe, expect, it } from "vitest";
import { emptyMesh } from "../../src/world/buildingGeometry";
import { addBoulder, icosphere, rng, type BoulderKind } from "../../src/world/boulderGeometry";

const kinds: BoulderKind[] = ["granite", "karst", "dark", "sandstone", "limestone", "slab"];

describe("boulder geometry", () => {
  it("icosphere points lie on the unit sphere", () => {
    const { points, faces } = icosphere(2);
    expect(faces.length).toBe(320);
    for (const p of points) expect(Math.hypot(...p)).toBeCloseTo(1, 6);
  });

  it("rng is deterministic per seed", () => {
    const a = rng(7), b = rng(7), c = rng(8);
    const sa = [a(), a(), a()], sb = [b(), b(), b()];
    expect(sa).toEqual(sb);
    expect(c()).not.toBe(sa[0]);
  });

  for (const kind of kinds) {
    it(`${kind} rock stays inside its size box and sits on the ground`, () => {
      const m = emptyMesh();
      const size = [1.6, 1.1, 1.2] as const;
      addBoulder(m, { x: 10, y: 5, z: -3, size, yaw: 0.7, kind, seed: 42 });
      expect(m.indices.length).toBeGreaterThan(0);
      expect(m.colors.length / 4).toBe(m.positions.length / 3);
      const ys: number[] = [];
      let maxR = 0;
      for (let i = 0; i < m.positions.length; i += 3) {
        ys.push(m.positions[i + 1]!);
        maxR = Math.max(maxR, Math.hypot(m.positions[i]! - 10, m.positions[i + 2]! + 3));
      }
      expect(Math.min(...ys)).toBeGreaterThanOrEqual(5 - 0.2 * size[1]);
      expect(Math.max(...ys)).toBeLessThanOrEqual(5 + size[1] * 1.5);
      expect(Math.max(...ys)).toBeGreaterThan(5 + size[1] * 0.5);
      expect(maxR).toBeLessThan(Math.hypot(size[0], size[2]) * 1.2);
    });
  }

  it("same seed gives the same rock, another seed a different one", () => {
    const one = emptyMesh(), two = emptyMesh(), three = emptyMesh();
    const spec = { x: 0, y: 0, z: 0, size: [1, 1, 1] as const, yaw: 0, kind: "granite" as const, seed: 3 };
    addBoulder(one, spec); addBoulder(two, spec); addBoulder(three, { ...spec, seed: 4 });
    expect(one.positions).toEqual(two.positions);
    expect(one.positions).not.toEqual(three.positions);
  });

  it("normals are unit length", () => {
    const m = emptyMesh();
    addBoulder(m, { x: 0, y: 0, z: 0, size: [2, 2.4, 1.6], yaw: 1, kind: "karst", seed: 11 });
    for (let i = 0; i < m.normals.length; i += 3) expect(Math.hypot(m.normals[i]!, m.normals[i + 1]!, m.normals[i + 2]!)).toBeCloseTo(1, 5);
  });
});
