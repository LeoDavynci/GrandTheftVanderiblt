import { describe, expect, it } from "vitest";
import { blendedDistance, blendedFov, smoothstep, stepBlend } from "../../src/player/viewBlend";

describe("view blend", () => {
  it("stepBlend takes blendSec to cross 0..1 and never overshoots", () => {
    let t = 0;
    for (let i = 0; i < 12; i++) t = stepBlend(t, 1, 1 / 60, 0.2); // 12 frames = 0.2 s
    expect(t).toBeCloseTo(1);
    expect(stepBlend(0.95, 1, 1, 0.2)).toBe(1);
    expect(stepBlend(0.05, 0, 1, 0.2)).toBe(0);
    expect(stepBlend(0.3, 1, 1, 0)).toBe(1);
  });
  it("reversing mid-blend continues from the current value", () => {
    const up = stepBlend(0, 1, 0.1, 0.2);
    expect(stepBlend(up, 0, 0.05, 0.2)).toBeCloseTo(0.25);
  });
  it("smoothstep is flat at the ends and clamps", () => {
    expect(smoothstep(-1)).toBe(0);
    expect(smoothstep(2)).toBe(1);
    expect(smoothstep(0.5)).toBeCloseTo(0.5);
    expect(smoothstep(0.01)).toBeLessThan(0.001);
  });
  it("distance and fov hit both endpoints and move monotonically, so no pop", () => {
    expect(blendedDistance(3, 0)).toBe(3);
    expect(blendedDistance(3, 1)).toBe(0);
    expect(blendedFov(70, 80, 0)).toBe(70);
    expect(blendedFov(70, 80, 1)).toBe(80);
    let prev = blendedDistance(3, 0);
    for (let t = 0.05; t <= 1.0001; t += 0.05) {
      const d = blendedDistance(3, t);
      expect(d).toBeLessThanOrEqual(prev);
      expect(prev - d).toBeLessThan(0.3); // no single step jumps
      prev = d;
    }
  });
});
