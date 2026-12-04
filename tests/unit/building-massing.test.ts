import { describe, expect, it } from "vitest";
import { emptyMesh } from "../../src/world/buildingGeometry";
import { addPassage } from "../../src/world/buildingMasonry";
import { stairProfile } from "../../src/world/buildingParts2";
import { addHipRoof, gridPoint, plazaRing, seamPanels, slabSpan, volumePlan, volumeRing } from "../../src/world/buildingMassing";

describe("building massing grid", () => {
  it("maps u to the grid bearing and w 90 degrees clockwise", () => {
    const [ex, ez] = gridPoint(90, 1, 0); // bearing 90 is east
    expect(ex).toBeCloseTo(1); expect(ez).toBeCloseTo(0);
    const [sx, sz] = gridPoint(90, 0, 1); // clockwise from east is south
    expect(sx).toBeCloseTo(0); expect(sz).toBeCloseTo(-1);
  });
  it("builds a rectangle with the right side lengths", () => {
    const r = volumeRing(59, { u: [0, 10], w: [0, 4], eave: 10, roof: "flat" });
    expect(Math.hypot(r[1]![0] - r[0]![0], r[1]![1] - r[0]![1])).toBeCloseTo(10);
    expect(Math.hypot(r[2]![0] - r[1]![0], r[2]![1] - r[1]![1])).toBeCloseTo(4);
  });
  it("cuts the four corners of a chamfered volume", () => {
    const r = volumeRing(90, { u: [0, 10], w: [0, 8], eave: 12, roof: "flat", chamfer: 2 });
    expect(r).toHaveLength(8);
    expect(r[0]![0]).toBeCloseTo(2);
    expect(r[1]![0]).toBeCloseTo(8);
    expect(r[2]![0]).toBeCloseTo(10);
    expect(r[2]![1]).toBeCloseTo(-2);
  });
  it("puts the ridge along the chosen axis", () => {
    const p = volumePlan(0, { u: [0, 4], w: [0, 20], eave: 10, roof: "gable", ridgeAlong: "w" });
    expect(p.half).toBeCloseTo(10); expect(p.halfAcross).toBeCloseTo(2);
  });
});

describe("hip roofs", () => {
  it("uses four triangles when a square roof converges to one apex", () => {
    const roof = emptyMesh();
    const plan = volumePlan(90, { u: [0, 6], w: [0, 6], eave: 12, roof: "hip" });
    addHipRoof(roof, plan, 12, 3, [1, 1, 1, 1]);
    expect(roof.indices).toHaveLength(12);
  });
});

describe("massing stair", () => {
  it("meets a specified landing height with equal fitted risers", () => {
    const { n, rise, top } = stairProfile(0.9, true);
    expect(n).toBe(6);
    expect(rise).toBeCloseTo(0.15);
    expect(top).toBeCloseTo(0.9);
  });

  it("faces the plan's explicit front, not south", async () => {
    const { frontOf } = await import("../../src/world/buildingParts");
    const f = frontOf({ cx: 0, cz: 0, ax: 0, az: 1, half: 5, halfAcross: 0, rectangularity: 1, front: [0.86, 0.51] });
    expect(f.nx).toBeCloseTo(0.86); expect(f.nz).toBeCloseTo(0.51);
  });
});

describe("slabSpan", () => {
  it("keeps a wall above sloped ground", () => {
    expect(slabSpan(10, 12, 1.3).top).toBeCloseTo(13.3);
    expect(slabSpan(10, 8, 1.3)).toEqual({ bottom: 7.7, top: 11.3 });
  });
});

describe("plazaRing", () => {
  it("is a half disc bulging toward +u with its straight edge on the u line", () => {
    const r = plazaRing(90, { u: 5, w: 2, radius: 3 }); // grid 90: u is +x, w is -z
    expect(r[0]![0]).toBeCloseTo(5); expect(r[r.length - 1]![0]).toBeCloseTo(5);
    expect(Math.max(...r.map((p) => p[0]))).toBeCloseTo(8);
  });
  it("a border ring keeps the same flat edge and reaches the extra radius", () => {
    const r = plazaRing(90, { u: 5, w: 2, radius: 3 + 1.5 });
    expect(r[0]![0]).toBeCloseTo(5); expect(Math.max(...r.map((p) => p[0]))).toBeCloseTo(9.5);
  });
});

describe("seamPanels", () => {
  it("tiles the slope with ribs at each panel end", () => {
    const p = seamPanels(18, 0.6, 0.07);
    expect(p).toHaveLength(30);
    expect(p[0]![0]).toBe(0); expect(p[29]![2]).toBeCloseTo(18);
    expect(p[3]![2] - p[3]![1]).toBeCloseTo(0.07);
  });
});

import { stairBase as stairBaseFn } from "../../src/world/buildingMassing";
describe("stairBase", () => {
  it("follows the higher terrain plus lift, never below the base", () => {
    expect(stairBaseFn(59, { u: 0, w: 0, width: 2, lift: 0.2, follow: [1, 1] }, 5, () => 6)).toBeCloseTo(6.2);
    expect(stairBaseFn(59, { u: 0, w: 0, width: 2, follow: [1, 1] }, 5, () => 4)).toBe(5);
    expect(stairBaseFn(59, { u: 0, w: 0, width: 2, lift: 0.1 }, 5, () => 9)).toBeCloseTo(5.1);
  });
});


describe("arched passage", () => {
  it("keeps the center open below the springline", () => {
    const m = emptyMesh();
    addPassage(m, 90, [-7, 7], [0, 8], 0, 7);
    let archFaces = 0;
    for (let i = 0; i < m.indices.length; i += 3) {
      const triangle = m.indices.slice(i, i + 3).map((index) => m.positions.slice(index * 3, index * 3 + 3));
      const xs = triangle.map(([x]) => x!);
      const ys = triangle.map(([, y]) => y!);
      if (Math.min(...xs) < 0.5 && Math.max(...xs) > 0.5) {
        archFaces++;
        expect(Math.min(...ys)).toBeGreaterThan(2);
      }
    }
    expect(archFaces).toBeGreaterThan(0);
  });
});
