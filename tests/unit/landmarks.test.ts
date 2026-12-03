import { describe, expect, it } from "vitest";
import { distToFootprint, landmarksInRange } from "../../src/systems/landmarks";

const square = [[0, 0], [10, 0], [10, 10], [0, 10]] as const;

describe("distToFootprint", () => {
  it("is 0 inside and measures to the nearest edge or corner outside", () => {
    expect(distToFootprint(5, 5, square)).toBe(0);
    expect(distToFootprint(15, 5, square)).toBeCloseTo(5);
    expect(distToFootprint(13, 14, square)).toBeCloseTo(5); // 3-4-5 from the corner
  });
  it("handles a degenerate polygon without NaN", () => {
    expect(distToFootprint(3, 4, [[0, 0], [0, 0]])).toBeCloseTo(5);
  });
});

describe("landmarksInRange", () => {
  const fps = new Map<string, readonly (readonly [number, number])[]>([
    ["kirkland", square],
    ["rand", [[100, 0], [110, 0], [110, 10], [100, 10]]],
  ]);
  it("returns only near, undiscovered landmarks", () => {
    expect(landmarksInRange(12, 5, 15, fps, new Set())).toEqual(["kirkland"]);
    expect(landmarksInRange(12, 5, 15, fps, new Set(["kirkland"]))).toEqual([]);
    expect(landmarksInRange(500, 500, 15, fps, new Set())).toEqual([]);
  });
});
