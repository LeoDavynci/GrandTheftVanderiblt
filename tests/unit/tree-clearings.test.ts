import { describe, expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { inTreeClearing, plantedTrees } from "../../src/props/treeClearings";

describe("tree clearings", () => {
  it("clears the courtyard and keeps trees elsewhere", () => {
    expect(inTreeClearing(...gridPoint(5.5, -351, 169))).toBe(true);
    expect(inTreeClearing(...gridPoint(5.5, -290, 170))).toBe(false);
  });
  it("converts planted trees to world positions", () => {
    const first = plantedTrees()[0]!;
    expect([first.x, first.z]).toEqual(gridPoint(5.5, -379.5, 162.5));
  });
});
