import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { pavedTop } from "../../src/props/roadSurface";

describe("paved top", () => {
  const ways = [
    { kind: "road", width: 6, points: [[0, 0], [20, 0]] as [number, number][] },
    { kind: "sidewalk", width: 2, points: [[10, -10], [10, 10]] as [number, number][] },
  ];
  const top = pavedTop(ways as Parameters<typeof pavedTop>[0], () => 1);
  it("lifts onto sidewalks and roads, road winning where they cross", () => {
    expect(top(10, 8)).toBeCloseTo(1 + CONFIG.paths.heights.sidewalk);
    expect(top(10, 0)).toBeCloseTo(1 + CONFIG.paths.heights.road);
  });
  it("leaves bare ground alone", () => { expect(top(15, 8)).toBe(-Infinity); });
});
