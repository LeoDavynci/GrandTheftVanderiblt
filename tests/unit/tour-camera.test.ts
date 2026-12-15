import { describe, expect, it } from "vitest";
import { clearOfGround, widenStops } from "../../src/ui/tourCamera";

const stops = [{ name: "A", x: 1, z: 2, r: 50, h: 20 }, { name: "B", x: -3, z: 4, r: 80, h: 40 }];

describe("title camera", () => {
  it("scales orbit radius and height and keeps everything else", () => {
    const wide = widenStops(stops, 1.5, 2);
    expect(wide.map((s) => [s.r, s.h])).toEqual([[75, 40], [120, 80]]);
    expect(wide.map((s) => [s.name, s.x, s.z])).toEqual([["A", 1, 2], ["B", -3, 4]]);
    expect(stops[0]!.r).toBe(50); // input untouched
  });
  it("is a no-op at a multiplier of one", () => {
    expect(widenStops(stops, 1, 1)).toEqual(stops);
  });
  it("lifts the camera only when it is below the clearance", () => {
    expect(clearOfGround(30, 10, 8)).toBe(30);
    expect(clearOfGround(12, 10, 8)).toBe(18);
    expect(clearOfGround(5, 20, 8)).toBe(28);
  });
});
