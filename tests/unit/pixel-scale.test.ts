import { describe, expect, it } from "vitest";
import { renderScale } from "../../src/systems/qualityMath";

describe("renderScale", () => {
  it("uses the coarser of tier and pixel level, and the tier alone when off", () => {
    expect(renderScale(1, { enabled: true, level: 2 })).toBe(2);
    expect(renderScale(3, { enabled: true, level: 2 })).toBe(3);
    expect(renderScale(1.15, { enabled: false, level: 2 })).toBe(1.15);
  });
});
