import { expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { climbHeight, leap, scurry } from "../../src/player/squirrelMoves";

const Q = CONFIG.squirrel;

it("scurries up to run speed, dashes faster, and keeps momentum in a leap", () => {
  expect(scurry(0, 0, { x: 0, z: 1 }, true, false, 10).vz).toBe(Q.run);
  expect(scurry(0, 0, { x: 0, z: 1 }, true, true, 10).vz).toBeCloseTo(Q.run * Q.dash);
  expect(scurry(3, 4, { x: 0, z: 0 }, false, false, 1)).toEqual({ vx: 3, vz: 4 });
});

it("stays between the ground and the perch, and leaps where you look", () => {
  expect(climbHeight(5, 1, 0, 5.2, 1)).toBe(5.2);
  expect(climbHeight(0.2, -1, 0, 5, 1)).toBe(0);
  expect(leap(Math.PI / 2).vx).toBeCloseTo(Q.leapSpeed);
  expect(leap(0).vy).toBeGreaterThan(0);
});
