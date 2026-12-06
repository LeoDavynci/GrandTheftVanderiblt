import { describe, expect, it } from "vitest";
import { mulberry32 } from "../../src/props/ambientMath";
import { along, crossing, earshot, headingYaw, vFormation } from "../../src/systems/skyTrafficMath";

describe("sky traffic math", () => {
  it("a crossing enters one side and leaves the other, passing within half the radius of the center", () => {
    const rng = mulberry32(5);
    for (let i = 0; i < 20; i++) {
      const c = crossing(rng, 10, -20, 800), end = along(c, c.len), mid = along(c, c.len / 2);
      expect(Math.hypot(c.dx, c.dz)).toBeCloseTo(1);
      expect(Math.hypot(mid.x - 10, mid.z + 20)).toBeLessThanOrEqual(400.001);
      expect(Math.hypot(end.x - c.sx, end.z - c.sz)).toBeCloseTo(1600);
    }
  });
  it("heading yaw is 0 facing north and positive toward east", () => {
    expect(headingYaw(0, 1)).toBe(0);
    expect(headingYaw(1, 0)).toBeCloseTo(Math.PI / 2);
  });
  it("earshot is full when near, silent when far", () => {
    expect(earshot(100, 150, 1100)).toBe(1);
    expect(earshot(1200, 150, 1100)).toBe(0);
    expect(earshot(600, 150, 1100)).toBeGreaterThan(0);
  });
  it("a V has the leader up front and pairs fanning out behind", () => {
    expect(vFormation(0, 9)).toEqual([0, 0]);
    const [b1, s1] = vFormation(1, 9), [b2, s2] = vFormation(2, 9);
    expect(b1).toBeGreaterThan(0); expect(s1).toBe(-s2); expect(b1).toBe(b2);
    expect(Math.abs(vFormation(3, 9)[1])).toBeGreaterThan(Math.abs(s1));
  });
});
