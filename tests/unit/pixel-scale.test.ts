import { describe, expect, it } from "vitest";
import { renderScale } from "../../src/systems/qualityMath";

describe("renderScale", () => {
  it("uses the coarser of tier and pixel level, and the tier alone when off", () => {
    expect(renderScale(1, { enabled: true, level: 2 })).toBe(2);
    expect(renderScale(3, { enabled: true, level: 2 })).toBe(3);
    expect(renderScale(1.15, { enabled: false, level: 2 })).toBe(1.15);
  });
});

import { resolutionLevel } from "../../src/systems/qualityMath";
describe("resolutionLevel", () => {
  it("maps a fraction to a scaling level, clamped to 1..4", () => {
    expect(resolutionLevel(1)).toBe(1);
    expect(resolutionLevel(0.5)).toBe(2);
    expect(resolutionLevel(0.1)).toBe(4);
    expect(resolutionLevel(2)).toBe(1);
  });
});
