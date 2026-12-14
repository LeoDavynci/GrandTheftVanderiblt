import { describe, expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { inTreeClearing, plantedTrees } from "../../src/props/treeClearings";

describe("tree clearings", () => {
  it("clears the courtyard and keeps trees elsewhere", () => {
    expect(inTreeClearing(...gridPoint(5.5, -351, 169))).toBe(true);
    expect(inTreeClearing(...gridPoint(5.5, -290, 170))).toBe(false);
  });
  it("keeps the EBI ginkgo and moves the Alumni serviceberry outside the screen", () => {
    expect(inTreeClearing(-26.72, 42.17)).toBe(false);
    expect(inTreeClearing(...gridPoint(59, 3.8, -51.7))).toBe(true);
    expect(inTreeClearing(...gridPoint(59, -45.5, 17.5))).toBe(true);
    const [x, z] = gridPoint(59, -40.6, 18.6);
    expect(plantedTrees()).toContainEqual(expect.objectContaining({ x, z, genus: "Amelanchier" }));
  });
  it("converts planted trees to world positions", () => {
    const first = plantedTrees()[0]!;
    expect([first.x, first.z]).toEqual(gridPoint(5.5, -379.5, 162.5));
  });
});
