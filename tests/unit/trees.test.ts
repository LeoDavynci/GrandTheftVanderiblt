import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { treeInstances, treeSpecies, treeVariant } from "../../src/world/trees";

const tree = (height: number, crownRadius: number) => ({ x: 1, z: 2, height, crownRadius });

describe("treeSpecies", () => {
  it("picks conifer for tall narrow crowns and broadleaf otherwise", () => {
    expect(treeSpecies(tree(20, 2))).toBe("conifer");
    expect(treeSpecies(tree(12, 5))).toBe("broad");
  });
  it("keeps small saplings broadleaf even when narrow", () => {
    expect(treeSpecies(tree(5, 0.5))).toBe("broad");
  });
});

describe("treeInstances", () => {
  const list = Array.from({ length: 400 }, (_, i) => tree(10 + (i % 5), 3));
  it("writes one matrix and color per tree, deterministically", () => {
    const a = treeInstances(list), b = treeInstances(list);
    expect(a.matrices.length).toBe(list.length * 16);
    expect(a.colors.length).toBe(list.length * 4);
    expect(Array.from(a.colors)).toEqual(Array.from(b.colors));
  });
  it("turns about the configured share of broadleaf trees to autumn colors", () => {
    const trees = Array.from({ length: 2000 }, (_, i) => ({ x: i * 7.3, z: i * 3.1, height: 10, crownRadius: 3 }));
    const autumn = trees.filter((t) => treeVariant(t) !== "green").length;
    const share = autumn / trees.length;
    expect(share).toBeGreaterThan(CONFIG.trees.autumnFrac - 0.1);
    expect(share).toBeLessThan(CONFIG.trees.autumnFrac + 0.1);
    expect(new Set(trees.map(treeVariant)).size).toBe(5);
  });
  it("leaves autumn instance colors neutral so trunks stay brown", () => {
    const { colors } = treeInstances(list, undefined, "broad", "red");
    for (let i = 0; i < list.length; i++) expect(Math.abs(colors[i * 4]! - colors[i * 4 + 2]!)).toBeLessThan(1e-6);
  });
  it("keeps conifer tints near neutral", () => {
    const { colors } = treeInstances(list, undefined, "conifer");
    for (let i = 0; i < colors.length; i++) if (i % 4 < 3) expect(colors[i]!).toBeLessThan(1.5);
  });
});
