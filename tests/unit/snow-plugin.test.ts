import { describe, expect, it } from "vitest";
import { GROUND_SNOW, LEAF_SNOW, ROOF_SNOW, snowAmount } from "../../src/world/snowPlugin";

describe("snowAmount", () => {
  it("is zero with no cover and full on flat ground under heavy cover", () => {
    expect(snowAmount(0, 1, 0.5, GROUND_SNOW)).toBe(0);
    expect(snowAmount(1, 1, 0.2, GROUND_SNOW)).toBeCloseTo(1);
  });
  it("leaves walls bare and slopes partly covered", () => {
    expect(snowAmount(1, 0, 0, ROOF_SNOW)).toBe(0);
    const slope = snowAmount(1, 0.75, 0, ROOF_SNOW);
    expect(slope).toBeGreaterThan(0);
    expect(slope).toBeLessThan(1);
  });
  it("covers in patches that grow with cover", () => {
    const thin = snowAmount(0.4, 1, 0.9, LEAF_SNOW), thick = snowAmount(1, 1, 0.9, LEAF_SNOW);
    expect(thin).toBeLessThan(thick);
  });
});
