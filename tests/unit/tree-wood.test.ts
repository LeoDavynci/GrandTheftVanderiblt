import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { treeWood } from "../../src/world/treeWood";
import { treeBare, treeInstances, treeLeafiness } from "../../src/world/trees";

const W = CONFIG.trees.wood, shapes = CONFIG.trees.shapes;

describe("treeWood", () => {
  it("grows a leaning trunk from the root to the fork and moves the crown over its top", () => {
    for (const [si, s] of shapes.entries()) for (const seed of [1, 7, 42]) {
      const wood = treeWood(s.trunkH, s.lobes, seed + si, false), trunk = wood.boughs[0]!;
      expect(trunk.order).toBe(0);
      for (const v of trunk.path[0]!) expect(Math.abs(v)).toBeLessThan(1e-9);
      expect(wood.top[1]).toBeCloseTo(s.trunkH);
      const lean = Math.hypot(wood.top[0], wood.top[2]);
      expect(lean).toBeGreaterThan(W.lean[0] * 0.5);
      expect(lean).toBeLessThan(W.lean[1] + W.bow * 1.5 + 1e-9);
      wood.lobes.forEach((l, j) => {
        expect(l[0]).toBeCloseTo(s.lobes[j]![0] + wood.top[0]);
        expect(l[2]).toBeCloseTo(s.lobes[j]![2] + wood.top[2]);
      });
    }
  });

  it("forks limbs off the upper trunk, tapers every bough, and gives bare trees more twigs", () => {
    for (const s of shapes) {
      const leafy = treeWood(s.trunkH, s.lobes, 3, false), bare = treeWood(s.trunkH, s.lobes, 3, true);
      for (const b of [...leafy.boughs, ...bare.boughs]) expect(b.d1).toBeLessThan(b.d0);
      for (const b of leafy.boughs.filter((b) => b.order === 1)) expect(b.path[0]![1]).toBeGreaterThanOrEqual(W.forkLow * s.trunkH - 1e-9);
      expect(bare.boughs.filter((b) => b.order === 3).length).toBeGreaterThan(leafy.boughs.filter((b) => b.order === 3).length);
      expect(bare.boughs.filter((b) => b.order === 3).length).toBeGreaterThan(20);
      expect(bare.boughs.filter((b) => b.order === 1).length).toBeGreaterThanOrEqual(W.bareLimbs);
    }
  });

  it("gives different seeds different trunks", () => {
    const s = shapes[0]!, a = treeWood(s.trunkH, s.lobes, 1, false).top, b = treeWood(s.trunkH, s.lobes, 2, false).top;
    expect(Math.hypot(a[0] - b[0], a[2] - b[2])).toBeGreaterThan(0.01);
  });
});

describe("treeLeafiness", () => {
  const trees = Array.from({ length: 4000 }, (_, i) => ({ x: i * 7.3, z: i * 3.1 }));
  const leaves = trees.map((t) => treeLeafiness(t));
  it("is a half normal: most trees full, fewer and fewer thinner, a few bare", () => {
    const share = (lo: number, hi: number) => leaves.filter((l) => l >= lo && l < hi).length / leaves.length;
    const bands = [share(0.8, 1.01), share(0.6, 0.8), share(0.4, 0.6), share(0.2, 0.4), share(0, 0.2)];
    for (let i = 1; i < bands.length; i++) expect(bands[i]!).toBeLessThan(bands[i - 1]!);
    const bare = trees.filter((t) => treeBare(t)).length / trees.length;
    expect(bare).toBeGreaterThan(0.03);
    expect(bare).toBeLessThan(0.2);
    for (const l of leaves) { expect(l).toBeGreaterThanOrEqual(0); expect(l).toBeLessThanOrEqual(1); }
  });
  it("keeps evergreens full and passes the share to the shader in instance alpha", () => {
    for (const genus of CONFIG.trees.evergreenGenera) expect(trees.every((t) => treeLeafiness({ ...t, genus }) === 1)).toBe(true);
    const list = trees.slice(0, 50).map((t) => ({ ...t, height: 10, crownRadius: 3 }));
    const { colors } = treeInstances(list);
    list.forEach((t, i) => expect(colors[i * 4 + 3]).toBeCloseTo(treeLeafiness(t)));
  });
});
