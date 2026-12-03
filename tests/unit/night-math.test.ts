import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { bloomFor, exposureFor, nightAmount, poolAlpha, starVisibility } from "../../src/world/nightMath";
import { skyState } from "../../src/world/sky";

describe("nightMath", () => {
  it("night amount ramps with sun elevation", () => {
    expect(nightAmount(30)).toBe(0);
    expect(nightAmount(-20)).toBe(1);
    expect(nightAmount(-3)).toBeGreaterThan(0);
    expect(nightAmount(-3)).toBeLessThan(1);
  });
  it("stars show at midnight, not at noon", () => {
    expect(starVisibility(skyState(0).zenith)).toBeGreaterThan(0.95);
    expect(starVisibility(skyState(12).zenith)).toBe(0);
  });
  it("bloom and exposure are unchanged by day and stronger at night", () => {
    expect(bloomFor(0)).toEqual({ threshold: CONFIG.postProcess.bloom.threshold, weight: CONFIG.postProcess.bloom.weight });
    expect(bloomFor(1).weight).toBeGreaterThan(bloomFor(0).weight);
    expect(bloomFor(1).threshold).toBeLessThan(bloomFor(0).threshold);
    expect(exposureFor(0)).toBe(CONFIG.postProcess.exposure);
    expect(exposureFor(1) / exposureFor(0)).toBeCloseTo(1.18, 5);
  });
  it("pool alpha follows emissive and guards zero", () => {
    expect(poolAlpha(0, 1)).toBe(0);
    expect(poolAlpha(1, 1)).toBe(CONFIG.night.poolAlpha);
    expect(poolAlpha(1, 0)).toBe(0);
  });
});
