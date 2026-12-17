import { describe, expect, it } from "vitest";
import { pickTier } from "../../src/systems/qualityMath";

describe("mobile quality", () => {
  it("picks mobile on touch unless forced", () => {
    expect(pickTier({ touch: true, cores: 16, memGb: 16 })).toBe("mobile");
    expect(pickTier({ touch: true, saved: "high" })).toBe("high");
  });
});
