import { describe, expect, it } from "vitest";
import { pickSquirrelSpots } from "../../src/props/goldenSquirrels";

const trees = Array.from({ length: 400 }, (_, i) => ({ x: (i % 20) * 30, z: Math.floor(i / 20) * 30, crownRadius: 3 }));

describe("pickSquirrelSpots", () => {
  it("is deterministic and finds the full count", () => {
    const a = pickSquirrelSpots(trees, 15, 1, 90);
    expect(a).toHaveLength(15);
    expect(pickSquirrelSpots(trees, 15, 1, 90)).toEqual(a);
  });
  it("keeps spots apart and near a tree", () => {
    const spots = pickSquirrelSpots(trees, 15, 1, 90);
    for (const [i, a] of spots.entries()) {
      expect(Math.min(...trees.map((t) => Math.hypot(t.x - a.x, t.z - a.z)))).toBeLessThan(3);
      for (const b of spots.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(80);
    }
  });
  it("returns fewer when the trees are too few", () => {
    expect(pickSquirrelSpots(trees.slice(0, 3), 15, 1, 90).length).toBeLessThanOrEqual(3);
  });
});
