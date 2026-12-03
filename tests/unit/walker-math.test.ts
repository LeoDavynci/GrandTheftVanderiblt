import { describe, expect, it } from "vitest";
import { approach, jumpSpeed, moveDir } from "../../src/player/math";

describe("walker math", () => {
  it("yaw 0 forward is north, yaw 90 deg forward is east", () => {
    expect(moveDir(0, 1, 0)).toEqual({ x: 0, z: 1 });
    const e = moveDir(Math.PI / 2, 1, 0);
    expect(e.x).toBeCloseTo(1); expect(e.z).toBeCloseTo(0);
  });
  it("strafe right at yaw 0 is east, diagonals are not faster", () => {
    expect(moveDir(0, 0, 1).x).toBeCloseTo(1);
    const d = moveDir(0.3, 1, 1);
    expect(Math.hypot(d.x, d.z)).toBeCloseTo(1);
  });
  it("approach clamps, jumpSpeed reaches the requested height", () => {
    expect(approach(0, 5, 2)).toBe(2);
    expect(approach(4, 5, 2)).toBe(5);
    expect(approach(0, -1, 2)).toBe(-1);
    const v = jumpSpeed(0.9, 20);
    expect((v * v) / (2 * 20)).toBeCloseTo(0.9);
  });
});
