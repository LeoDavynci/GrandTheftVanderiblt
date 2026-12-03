import { describe, expect, it } from "vitest";
import { inSphere, ringPoint, stepBall, wanderStep } from "../../src/modes/snow";

describe("snow helpers", () => {
  it("falls under gravity", () => {
    const r = stepBall({ x: 0, y: 2, z: 0 }, { x: 0, y: 0, z: 10 }, 0.5, 10);
    expect(r.v.y).toBeCloseTo(-5);
    expect(r.p.z).toBeCloseTo(5);
    expect(r.p.y).toBeLessThan(2);
  });
  it("tests sphere containment", () => {
    expect(inSphere({ x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, 1)).toBe(true);
    expect(inSphere({ x: 1.1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, 1)).toBe(false);
  });
  it("wanders along the heading", () => {
    const r = wanderStep(0, 0, 0, 0, 1, 2, 1);
    expect(r.z).toBeCloseTo(2);
    expect(r.x).toBeCloseTo(0);
  });
  it("ring points stay in range", () => {
    const p = ringPoint(10, 10, 20, 40, 0.3, 0.5);
    const d = Math.hypot(p.x - 10, p.z - 10);
    expect(d).toBeCloseTo(30);
  });
});
