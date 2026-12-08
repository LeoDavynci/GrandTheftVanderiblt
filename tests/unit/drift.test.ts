import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { stepSlip } from "../../src/player/moves";

describe("car drift", () => {
  it("builds slip while turning with Space, up to a limit, and grips again after", () => {
    let slip = 0;
    for (let i = 0; i < 300; i++) slip = stepSlip(slip, 0.05, true, 1 / 60);
    expect(slip).toBeCloseTo(CONFIG.drift.maxSlip, 6);
    for (let i = 0; i < 60; i++) slip = stepSlip(slip, 0.05, false, 1 / 60);
    expect(slip).toBeLessThan(0.02);
    expect(stepSlip(0, 0.05, false, 1 / 60)).toBe(0); // normal driving never slides
  });
});
