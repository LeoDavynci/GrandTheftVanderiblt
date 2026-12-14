import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { approachVel, groundStep, paceSpeed, type Vel } from "../../src/player/locomotion";

const h = 1 / CONFIG.physics.hz, S = CONFIG.student;
/** Seconds of fixed steps until done, starting at v with the stick held at dir. */
function until(v: Vel, dir: Vel, speed: number, done: (v: Vel) => boolean): number {
  let t = 0;
  while (!done(v) && t < 2) { v = groundStep(v, dir, speed, h); t += h; }
  return t;
}

describe("ground movement", () => {
  const north = { x: 0, z: 1 }, south = { x: 0, z: -1 }, none = { x: 0, z: 0 };
  it("reaches a run from standing in under 0.12 s", () => {
    expect(until({ x: 0, z: 0 }, north, S.run, (v) => v.z >= S.run - 1e-6)).toBeLessThanOrEqual(0.12);
  });
  it("turns a run around in under 0.15 s", () => {
    expect(until({ x: 0, z: S.run }, south, S.run, (v) => v.z <= -S.run + 1e-6)).toBeLessThanOrEqual(0.15);
  });
  it("stops a sprint in about a tenth of a second, faster than it started", () => {
    expect(until({ x: 0, z: S.sprint }, none, S.run, (v) => v.z === 0)).toBeLessThanOrEqual(0.14);
  });
  it("brakes from a sprint down to a run, and never overshoots", () => {
    const v = groundStep({ x: 0, z: S.sprint }, north, S.run, h);
    expect(v.z).toBeCloseTo(S.sprint - CONFIG.locomotion.groundDecel * h);
    expect(groundStep({ x: 0, z: S.run }, north, S.run, h)).toEqual({ x: 0, z: S.run });
  });
  it("moves in a straight line toward the target on diagonals", () => {
    const v = approachVel({ x: 0, z: 0 }, 3, 4, 1);
    expect(v.x / v.z).toBeCloseTo(0.75);
  });
  it("runs by default, walks on the toggle, and Shift sprints either way", () => {
    expect(paceSpeed(false, false)).toBe(S.run);
    expect(paceSpeed(false, true)).toBe(S.walk);
    expect(paceSpeed(true, true)).toBe(S.sprint);
  });
});
