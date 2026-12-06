import { describe, expect, it } from "vitest";
import { adaptLevel, pickTier } from "../../src/systems/qualityMath";

describe("mobile quality", () => {
  it("picks mobile on touch unless forced", () => {
    expect(pickTier({ touch: true, cores: 16, memGb: 16 })).toBe("mobile");
    expect(pickTier({ touch: true, saved: "high" })).toBe("high");
  });
  it("coarsens after sustained slow frames and refines after sustained fast ones, within bounds", () => {
    const st = { slow: 0, fast: 0 };
    let level = 2;
    for (let i = 0; i < 130; i++) level = adaptLevel(level, 2, 25, 1 / 60, st); // ~2.2 s at 25 fps
    expect(level).toBe(2.25);
    for (let i = 0; i < 60 * 60; i++) level = adaptLevel(level, 2, 25, 1 / 60, st);
    expect(level).toBe(3);
    for (let i = 0; i < 60 * 60; i++) level = adaptLevel(level, 2, 60, 1 / 60, st);
    expect(level).toBe(2);
  });
});
