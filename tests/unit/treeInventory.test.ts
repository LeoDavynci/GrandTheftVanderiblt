import { describe, expect, it } from "vitest";
import { isGone, mergeInventory } from "../../tools/build/inventory";
import { treeShape, treeSpecies, treeVariant } from "../../src/world/trees";

const l = (x: number, height = 12, crownRadius = 4) => ({ x, z: 0, height, crownRadius });
const t = (x: number, dbh = 20, genus = "Quercus", gone = false) => ({ x, z: 0, dbh, genus, gone });

describe("mergeInventory", () => {
  it("takes lidar size at the inventory position and drops extra peaks under the crown", () => {
    expect(mergeInventory([l(1), l(3)], [t(0)])).toEqual([{ ...l(0), genus: "Quercus" }]);
  });
  it("uses each lidar tree once and keeps a small tree small under a tall one", () => {
    const out = mergeInventory([l(2, 20, 5)], [t(0, 30), t(4, 2, "Cornus")]);
    expect(out.map((o) => o.height)).toEqual([20, 4.1]);
  });
  it("keeps lidar outside coverage and hand fits, drops removed trees", () => {
    const fit = l(0);
    expect(mergeInventory([fit, l(100), l(200)], [t(1), t(200, 5, "Acer", true)], new Set([fit]))).toEqual([fit, l(100)]);
    expect(isGone("Good", "Storm damage removed 2023")).toBe(true);
    expect(isGone("Good", "Alive")).toBe(false);
  });
  it("lets genus decide shape, color and conifer status", () => {
    expect(treeSpecies({ x: 0, z: 0, height: 20, crownRadius: 2, genus: "Liriodendron" })).toBe("broad");
    expect(treeSpecies({ x: 0, z: 0, height: 5, crownRadius: 3, genus: "Pinus" })).toBe("conifer");
    expect(treeShape({ x: 9, z: 9, genus: "Cornus" })).toBe(2);
    expect(treeVariant({ x: -26.72, z: 42.17, genus: "Ginkgo" })).toBe("yellow");
    expect(treeVariant({ x: 9, z: 9, genus: "Magnolia" })).toBe("green");
  });
});
