import { describe, expect, it } from "vitest";
import { EventBus } from "../../src/core/events";
import { distToFootprint, LandmarkDiscovery, landmarksInRange } from "../../src/systems/landmarks";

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

describe("LandmarkDiscovery", () => {
  it("knows a place by its building name once walked to, and counts progress", () => {
    const square = (x: number): [number, number][] => [[x, 0], [x + 10, 0], [x + 10, 10], [x, 10]];
    const buildings = [{ id: "a", name: "Kirkland Hall", footprint: square(0) }, { id: "b", name: "Test Lab", footprint: square(500) }];
    const at = { x: 5, z: 5 };
    const d = new LandmarkDiscovery(new EventBus(), [], () => at);
    d.setBuildings(buildings as unknown as Parameters<typeof d.setBuildings>[0]);
    expect(d.progress()).toEqual({ found: 0, total: 2 });
    expect(d.knows("Kirkland Hall")).toBe(false);
    d.update(1);
    expect(d.knows("Kirkland Hall")).toBe(true);
    expect(d.knows("Test Lab")).toBe(false);
    expect(d.progress()).toEqual({ found: 1, total: 2 });
  });
});
