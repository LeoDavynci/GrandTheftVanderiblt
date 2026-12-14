import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { airStep, cutJump, fallStep, landDip } from "../../src/player/jumpPhysics";
import { jumpSpeed } from "../../src/player/math";

const S = CONFIG.student, J = CONFIG.jump, h = 1 / CONFIG.physics.hz;

/** Peak height of a jump with Space held for holdSec, stepped the way the walker does it. */
function peak(holdSec: number): number {
  let vy = jumpSpeed(S.jumpHeight, S.gravity), y = 0, top = 0, t = 0, cuttable = true;
  while (y >= 0 && t < 3) {
    t += h;
    if (cuttable) { const c = cutJump(vy, t <= holdSec, t); vy = c.vy; if (c.cut || vy <= 0) cuttable = false; }
    vy = fallStep(vy, h, true);
    y += vy * h;
    top = Math.max(top, y);
  }
  return top;
}

describe("jump shape", () => {
  it("a tap is about 0.6 m and a held press about 1.3 m", () => {
    expect(peak(0)).toBeGreaterThan(0.45);
    expect(peak(0)).toBeLessThan(0.75);
    expect(peak(2)).toBeGreaterThan(1.15);
    expect(peak(2)).toBeLessThan(1.45);
  });
  it("falls harder than it rises, floats at the top of a jump only, and stops speeding up", () => {
    expect(fallStep(-5, h, true)).toBeCloseTo(-5 - S.gravity * J.fallMul * h);
    expect(fallStep(5, h, true)).toBeCloseTo(5 - S.gravity * h);
    expect(fallStep(0.5, h, true)).toBeCloseTo(0.5 - S.gravity * J.apexMul * h);
    expect(fallStep(0, h, false)).toBeCloseTo(-S.gravity * h); // walking off a ledge does not hang
    let vy = 0;
    for (let i = 0; i < 600; i++) vy = fallStep(vy, h, false);
    expect(vy).toBe(-J.terminal);
    expect(fallStep(-45, h, false)).toBe(-45); // out of a dive: no sudden brake
  });
  it("keeps the speed it jumped with, bleeding the part above a run slowly", () => {
    const fast = { x: 0, z: 12 };
    expect(airStep(fast, { x: 0, z: 0 }, S.run, 1).z).toBeCloseTo(12 - J.airBleed);
    expect(airStep(fast, { x: 0, z: 1 }, S.run, h).z).toBeCloseTo(12 - J.airBleed * h);
    expect(airStep({ x: 0, z: 2 }, { x: 0, z: 0 }, S.run, 1).z).toBe(2);
    expect(airStep(fast, { x: 0, z: -1 }, S.run, h).z).toBeCloseTo(12 - CONFIG.moves.airAccel * h); // pushing back brakes
  });
  it("dips the camera on a hard landing and recovers", () => {
    expect(landDip(0, 20)).toBe(0);
    expect(landDip(J.dip.sec, 20)).toBeCloseTo(J.dip.max);
    expect(landDip(1, 20)).toBeLessThan(0.01);
    expect(landDip(J.dip.sec, J.dip.minSpeed)).toBe(0);
    expect(landDip(Infinity, 0)).toBe(0);
    expect(landDip(Infinity, 20)).toBe(0);
    expect(landDip(-Infinity, 10)).toBe(0);
  });
});
