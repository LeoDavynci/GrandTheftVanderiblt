import { describe, expect, it } from "vitest";
import { pickTier } from "../../src/systems/qualityMath";
import { hazeColor, scheduleKind, stepSnowCover, stepWeights, stepWet, targetWeights, weatherEffects } from "../../src/world/weatherMath";

describe("weather", () => {
  it("is deterministic and mostly clear", () => {
    expect(scheduleKind(123.4)).toBe(scheduleKind(123.4));
    const kinds = Array.from({ length: 400 }, (_, i) => scheduleKind(i * 6));
    const clear = kinds.filter((k) => k === "clear").length / 400;
    expect(clear).toBeGreaterThan(0.45);
    expect(kinds).toContain("rain");
    expect(kinds).toContain("fog");
    expect(kinds).toContain("snow");
  });
  it("blends smoothly to the target", () => {
    let w = stepWeights({ cloudy: 0, rain: 0, fog: 0, snow: 0 }, targetWeights("rain"), 5, 25);
    expect(w.rain).toBeCloseTo(0.2);
    w = stepWeights(w, targetWeights("rain"), 100, 25);
    expect(w.rain).toBe(1);
  });
  it("dims, thickens and wets under rain, neutral when clear", () => {
    const c = weatherEffects({ cloudy: 0, rain: 0, fog: 0, snow: 0 }), r = weatherEffects({ cloudy: 0, rain: 1, fog: 0, snow: 0 });
    expect(c).toMatchObject({ sunMul: 1, ambientMul: 1, fogDistMul: 1, fogGrey: 0, rain: 0 });
    expect(r.sunMul).toBeLessThan(1);
    expect(r.fogDistMul).toBeLessThan(1);
    expect(r.fogGrey).toBeGreaterThan(0);
    expect(stepWet(0, 1, 10)).toBeGreaterThan(0);
    expect(stepWet(1, 0, 10)).toBeLessThan(1);
  });
  it("snow whitens the ground slowly and melts slowly", () => {
    expect(weatherEffects({ cloudy: 0, rain: 0, fog: 0, snow: 1 }).snow).toBe(1);
    expect(stepSnowCover(0, 1, 10)).toBeGreaterThan(0);
    expect(stepSnowCover(0, 1, 10)).toBeLessThan(1);
    expect(stepSnowCover(1, 0, 10)).toBeLessThan(1);
  });
  it("haze equals the sky with no sun or weather, and warms toward the sun", () => {
    const sky: [number, number, number] = [0.5, 0.7, 0.9], sun: [number, number, number] = [1, 0.9, 0.6];
    expect(hazeColor(sky, sun, 0, 0)).toEqual(sky);
    expect(hazeColor(sky, sun, 1, 0)[0]).toBeGreaterThan(0.5);
  });
});

describe("quality tier", () => {
  it("url beats saved beats hardware", () => {
    expect(pickTier({ urlParam: "low", saved: "high", cores: 16, memGb: 16 })).toBe("low");
    expect(pickTier({ urlParam: "bogus", saved: "medium", cores: 2 })).toBe("medium");
    expect(pickTier({ cores: 2, memGb: 8 })).toBe("low");
    expect(pickTier({ cores: 6, memGb: 8 })).toBe("medium");
    expect(pickTier({ cores: 12, memGb: 8 })).toBe("high");
    expect(pickTier({ cores: 12 })).toBe("high");
  });
});

import { fogAltitudeMul } from "../../src/world/weatherMath";
describe("fogAltitudeMul", () => {
  it("is 1 on the ground and grows with altitude", () => {
    expect(fogAltitudeMul(0, 420)).toBe(1);
    expect(fogAltitudeMul(-5, 420)).toBe(1);
    expect(fogAltitudeMul(420, 420)).toBeCloseTo(Math.SQRT2, 9);
  });
});
