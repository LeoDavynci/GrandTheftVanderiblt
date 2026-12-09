import { describe, expect, it } from "vitest";
import { TerrainHeights, VERTS } from "../../src/world/terrainMath";
import { fitLine, gradeToPaths, sampleLine, smoothValues } from "../../src/world/pathGrading";

const opts = { sampleStep: 1, shoulder: 3, edgeMargin: 0.6, smoothWindow: 0, straightLen: 0, maxDev: 9, kinds: ["sidewalk"], skip: () => false };
// One chunk (0,0) sloping up toward +z at 0.5 m per m, so a path running along x sits on a cross slope.
const slope = (): TerrainHeights => {
  const h = new TerrainHeights(), g = new Float32Array(VERTS * VERTS);
  for (let iz = 0; iz < VERTS; iz++) for (let ix = 0; ix < VERTS; ix++) g[iz * VERTS + ix] = iz;
  h.set(0, 0, g);
  return h;
};

describe("gradeToPaths", () => {
  it("levels the ground across a path on a cross slope and leaves distant ground alone", () => {
    const h = slope(), line: [number, number][] = [[20, 40], [60, 40]];
    gradeToPaths(h, [{ id: "a", kind: "sidewalk", width: 3, points: line }], opts);
    for (const z of [38, 40, 42]) expect(h.heightAt(40, z)).toBeCloseTo(h.heightAt(40, 40), 5); // flat across the paving
    expect(h.heightAt(40, 60)).toBeCloseTo(30, 5); // untouched far away (raw height z / 2)
  });
  it("ignores other kinds and skipped ids", () => {
    const h = slope(), before = h.heightAt(40, 42);
    gradeToPaths(h, [{ id: "a", kind: "road", width: 3, points: [[20, 40], [60, 40]] }, { id: "b", kind: "sidewalk", width: 3, points: [[20, 40], [60, 40]] }], { ...opts, skip: (id) => id === "b" });
    expect(h.heightAt(40, 42)).toBe(before);
  });
  it("samples lines and smooths values", () => {
    expect(sampleLine([[0, 0], [10, 0]], 1)).toHaveLength(11);
    expect(smoothValues([0, 10, 0], 1)[1]).toBeCloseTo(10 / 3, 5);
  });
});

import { densify } from "../../src/world/pathsGeometry";
describe("densify", () => {
  it("splits long segments and keeps the ends", () => {
    const p = densify([[0, 0], [10, 0]], 2);
    expect(p).toHaveLength(6);
    expect(p[5]).toEqual([10, 0]);
  });
});

describe("straight grade", () => {
  it("fits a line and keeps a short path straight over bumpy ground", () => {
    const v = fitLine([0, 2, 1, 3, 2, 4]);
    expect(v[1]! - v[0]!).toBeCloseTo(v[5]! - v[4]!, 9);
    const h = new TerrainHeights(), g = new Float32Array(VERTS * VERTS);
    for (let iz = 0; iz < VERTS; iz++) for (let ix = 0; ix < VERTS; ix++) g[iz * VERTS + ix] = (ix % 2) * 0.4; // bumps along x
    h.set(0, 0, g);
    gradeToPaths(h, [{ id: "a", kind: "sidewalk", width: 3, points: [[20, 40], [60, 40]] }], { ...opts, straightLen: 60, maxDev: 1.5 });
    expect(h.heightAt(30, 40)).toBeCloseTo(h.heightAt(50, 40), 1);
  });
  it("never moves the path more than maxDev from the ground", () => {
    const h = slope();
    gradeToPaths(h, [{ id: "a", kind: "sidewalk", width: 3, points: [[20, 20], [20, 60]] }], { ...opts, straightLen: 60, maxDev: 0.5 });
    expect(Math.abs(h.heightAt(20, 40) - 20)).toBeLessThanOrEqual(0.5 + 1e-6);
  });
});
