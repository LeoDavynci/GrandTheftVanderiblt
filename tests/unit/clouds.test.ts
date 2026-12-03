import { describe, expect, it } from "vitest";
import { cloudLook, skyState } from "../../src/world/sky";

describe("cloudLook", () => {
  it("is nearly invisible at night and opaque by day", () => {
    expect(cloudLook(skyState(1), 0.06, 0.6).opacity).toBeCloseTo(0.06, 2);
    expect(cloudLook(skyState(12), 0.06, 0.6).opacity).toBeCloseTo(1, 2);
  });
  it("tops are brighter than bases and tint warm at sunset", () => {
    const noon = cloudLook(skyState(12), 0.06, 0.6), dusk = cloudLook(skyState(19), 0.06, 0.6);
    expect(noon.light[0]).toBeGreaterThan(noon.shade[0]);
    expect(dusk.light[2] / dusk.light[0]).toBeLessThan(noon.light[2] / noon.light[0]);
  });
  it("is dim at night", () => {
    expect(cloudLook(skyState(1), 0.06, 0.6).light[0]).toBeLessThan(0.3);
  });
});
