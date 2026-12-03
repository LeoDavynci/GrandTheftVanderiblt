import { describe, expect, it } from "vitest";
import { treeInstances, treeSpecies } from "../../src/world/trees";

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
  it("includes autumn and varied tints among broadleaf trees", () => {
    const { colors } = treeInstances(list);
    const reddish = Array.from({ length: list.length }, (_, i) => colors[i * 4]! > 3.4 * colors[i * 4 + 2]!).filter(Boolean).length;
    expect(reddish).toBeGreaterThan(0);
    expect(reddish).toBeLessThan(list.length / 4);
  });
  it("keeps conifer tints near neutral", () => {
    const { colors } = treeInstances(list, undefined, "conifer");
    for (let i = 0; i < colors.length; i++) if (i % 4 < 3) expect(colors[i]!).toBeLessThan(1.5);
  });
});
