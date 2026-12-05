import { describe, expect, it } from "vitest";
import { emptyMesh, planGable, type Pt } from "../../src/world/buildingGeometry";
import { addBox, addClockTower, addColonnade, addCylinder, addMechanical, addParapet, frontOf, pointInRing, seeded } from "../../src/world/buildingParts";

const sq: Pt[] = [[0, 0], [40, 0], [40, 20], [0, 20]];
const c = [1, 1, 1, 1];

describe("building parts", () => {
  it("seeded is deterministic and in range", () => {
    const a = seeded("way/1"), b = seeded("way/1");
    for (let i = 0; i < 5; i++) { const v = a(); expect(v).toBe(b()); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); }
  });
  it("point in ring", () => {
    expect(pointInRing(5, 5, sq)).toBe(true);
    expect(pointInRing(50, 5, sq)).toBe(false);
  });
  it("a box has 12 triangles and stays inside its extent", () => {
    const m = emptyMesh();
    addBox(m, 10, 0, 10, 2, 3, 4, 0, c);
    expect(m.indices.length / 3).toBe(12);
    expect(Math.max(...m.positions.filter((_, k) => k % 3 === 1))).toBe(3);
  });
  it("cylinder walls face outward across the angular seam", () => {
    const m = emptyMesh();
    addCylinder(m, 0, 0, 0, 1, 2, 12, c);
    for (let i = 0; i < m.positions.length; i += 3) {
      const [nx, ny, nz] = m.normals.slice(i, i + 3);
      if (ny === 0) expect(nx! * m.positions[i]! + nz! * m.positions[i + 2]!).toBeGreaterThan(0);
    }
  });
  it("the front faces south", () => {
    const f = frontOf(planGable(sq)!);
    expect(f.nz).toBeLessThan(-0.9);
    expect(f.cz).toBeCloseTo(0);
  });
  it("mechanical boxes land inside the footprint", () => {
    const m = emptyMesh();
    addMechanical(m, sq, planGable(sq)!, 800, 10, "a", c);
    expect(m.positions.length).toBeGreaterThan(0);
    for (let k = 0; k < m.positions.length; k += 3) {
      expect(pointInRing(m.positions[k]!, m.positions[k + 2]!, sq)).toBe(true);
    }
  });
  it("parapet, tower and colonnade produce geometry", () => {
    for (const fn of [
      (m: ReturnType<typeof emptyMesh>) => addParapet(m, sq, 10, c),
      (m: ReturnType<typeof emptyMesh>) => addClockTower(m, planGable(sq)!, 10, 18, c, c, c, c),
      (m: ReturnType<typeof emptyMesh>) => addColonnade(m, planGable(sq)!, 0, 12, c, c, true),
    ]) {
      const m = emptyMesh();
      fn(m);
      expect(m.indices.length).toBeGreaterThan(0);
      expect(m.colors.length / 4).toBe(m.positions.length / 3); // every vertex is colored
    }
  });
});
