import { describe, expect, it } from "vitest";
import { facingScale, hurryMul, paceDrift } from "../../src/npc/motionMath";

describe("pace drift", () => {
  it("stays within amp of 1 and actually varies", () => {
    let lo = 2, hi = 0;
    for (let t = 0; t < 600; t += 0.5) for (const seed of [1, 7, 42]) { const m = paceDrift(t, seed, 0.12, 0.06); lo = Math.min(lo, m); hi = Math.max(hi, m); }
    expect(lo).toBeGreaterThanOrEqual(0.88 - 1e-9); expect(hi).toBeLessThanOrEqual(1.12 + 1e-9);
    expect(hi - lo).toBeGreaterThan(0.12);
  });
  it("two people with the same seed keep step, different seeds drift apart", () => {
    expect(paceDrift(33, 5, 0.12, 0.06)).toBe(paceDrift(33, 5, 0.12, 0.06));
    expect(paceDrift(33, 5, 0.12, 0.06)).not.toBeCloseTo(paceDrift(33, 9, 0.12, 0.06), 3);
  });
  it("is steady with no amplitude", () => { expect(paceDrift(12, 3, 0, 0.06)).toBe(1); });
});

describe("facing", () => {
  it("full pace within the threshold, either side", () => {
    expect(facingScale(0, 0.9)).toBe(1); expect(facingScale(0.9, 0.9)).toBeCloseTo(1, 9); expect(facingScale(-0.5, 0.9)).toBe(1);
  });
  it("slows past it and stops at twice, then stays stopped", () => {
    expect(facingScale(1.35, 0.9)).toBeCloseTo(0.5);
    expect(facingScale(1.8, 0.9)).toBe(0); expect(facingScale(Math.PI, 0.9)).toBe(0);
  });
  it("wraps around: 350 degrees off is 10 degrees off", () => { expect(facingScale(Math.PI * 2 - 0.17, 0.9)).toBe(1); });
});

describe("hurry", () => {
  it("only when a class change is on, more for the hurried", () => {
    expect(hurryMul(0, 0.35, 1)).toBe(1);
    expect(hurryMul(1, 0.35, 1)).toBeCloseTo(1.35);
    expect(hurryMul(1, 0.35, 0.5)).toBeCloseTo(1.175);
    expect(hurryMul(5, 0.35, 1)).toBeCloseTo(1.35);
  });
});
