import { describe, expect, it } from "vitest";
import { aimingAtFeet, ballAt, inSphere, ringPoint, sphereContact, stepBall, wanderStep } from "../../src/modes/snow";

describe("snow helpers", () => {
  it("falls under gravity", () => {
    const r = stepBall({ x: 0, y: 2, z: 0 }, { x: 0, y: 0, z: 10 }, 0.5, 10);
    expect(r.v.y).toBeCloseTo(-5);
    expect(r.p.z).toBeCloseTo(5);
    expect(r.p.y).toBeLessThan(2);
  });
  it("requires a nearly vertical downward view to pick up snow", () => {
    expect(aimingAtFeet({ x: 0, y: -1, z: 0 }, 80)).toBe(true);
    expect(aimingAtFeet({ x: 0, y: -Math.sqrt(3) / 2, z: 0.5 }, 80)).toBe(false);
    expect(aimingAtFeet({ x: 0, y: 1, z: 0 }, 80)).toBe(false);
  });

  it("shares the same ballistic arc at a given age", () => {
    expect(ballAt({ x: 1, y: 2, z: 3 }, { x: 2, y: 4, z: 6 }, 0.5, 8)).toEqual({ x: 2, y: 3, z: 6 });
  });

  it("finds the first contact along a fast snowball's path", () => {
    const start = { x: 0, y: 1, z: 0 }, end = { x: 0, y: 1, z: 10 };
    expect(sphereContact(start, end, { x: 0, y: 1, z: 5 }, 1)).toBeCloseTo(0.4);
    expect(sphereContact(start, end, { x: 2, y: 1, z: 5 }, 1)).toBeNull();
    expect(sphereContact(start, end, { x: 0, y: 1, z: 12 }, 1)).toBeNull();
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
