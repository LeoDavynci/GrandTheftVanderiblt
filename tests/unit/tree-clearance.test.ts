import { describe, expect, it } from "vitest";
import { signedDistToFootprint, treeHitsBuilding } from "../../src/props/treeClearance";

const sq: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];

describe("tree clearance", () => {
  it("signs the distance by inside or outside", () => {
    expect(signedDistToFootprint(5, 5, sq)).toBeCloseTo(-5);
    expect(signedDistToFootprint(13, 5, sq)).toBeCloseTo(3);
  });
  it("rejects trees inside or with a crown touching a wall", () => {
    expect(treeHitsBuilding(5, 5, 1, [sq], 0.6)).toBe(true);
    expect(treeHitsBuilding(11, 5, 3, [sq], 0.6)).toBe(true); // 1 m out, crown reach 1.8 m
  });
  it("keeps trees with clearance", () => {
    expect(treeHitsBuilding(15, 5, 3, [sq], 0.6)).toBe(false);
    expect(treeHitsBuilding(50, 50, 3, [sq], 0.6)).toBe(false);
  });
});
