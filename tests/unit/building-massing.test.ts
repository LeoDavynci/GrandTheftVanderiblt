import { describe, expect, it } from "vitest";
import { gridPoint, volumePlan, volumeRing } from "../../src/world/buildingMassing";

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
  it("puts the ridge along the chosen axis", () => {
    const p = volumePlan(0, { u: [0, 4], w: [0, 20], eave: 10, roof: "gable", ridgeAlong: "w" });
    expect(p.half).toBeCloseTo(10); expect(p.halfAcross).toBeCloseTo(2);
  });
});

describe("massing stair", () => {
  it("faces the plan's explicit front, not south", async () => {
    const { frontOf } = await import("../../src/world/buildingParts");
    const f = frontOf({ cx: 0, cz: 0, ax: 0, az: 1, half: 5, halfAcross: 0, rectangularity: 1, front: [0.86, 0.51] });
    expect(f.nx).toBeCloseTo(0.86); expect(f.nz).toBeCloseTo(0.51);
  });
});
