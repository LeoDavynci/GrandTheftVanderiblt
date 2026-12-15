import { describe, expect, it } from "vitest";
import { fitCrown, signedDistToFootprint, treeHitsBuilding } from "../../src/props/treeClearance";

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

describe("crown fit", () => {
  const tree = (x: number) => ({ x, z: 5, height: 12, crownRadius: 3 });
  const fit = (x: number) => fitCrown(tree(x), 6, [sq], 0.2, 0.4);
  it("leaves a tree with room alone", () => expect(fit(17)).toEqual(tree(17)));
  it("shrinks a close tree until its crown clears the wall", () => {
    const small = fit(13.2)!; // 3.2 m out, half of the 6 m reach after the gap
    expect(small.crownRadius).toBeCloseTo(1.5);
    expect(small.height).toBeCloseTo(6);
  });
  it("drops a tree against or inside the wall", () => {
    expect(fit(11)).toBeNull();
    expect(fit(5)).toBeNull();
  });
});

