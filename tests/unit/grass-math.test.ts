import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { buildPolyGrid, collectTufts, edgeFade, inPolyGrid, tuftAt, type GrassCfg } from "../../src/props/grassMath";

const C = CONFIG.grass as GrassCfg;
const all = (): boolean => true;

describe("grass math", () => {
  it("tuftAt is deterministic per cell and stays inside its cell", () => {
    expect(tuftAt(12, -7, C)).toEqual(tuftAt(12, -7, C));
    for (let i = 0; i < 200; i++) {
      const t = tuftAt(i, -i, C);
      if (t) { expect(t.x).toBeGreaterThanOrEqual(i * C.cell); expect(t.x).toBeLessThan((i + 1) * C.cell); }
    }
  });
  it("same tuft appears at the same place whichever way the player came", () => {
    const a = collectTufts(0, 0, C, all).grass, b = collectTufts(3, 2, C, all).grass;
    const key = (t: { x: number; z: number }): string => `${t.x},${t.z}`;
    const kb = new Set(b.map(key));
    const inner = a.filter((t) => Math.hypot(t.x, t.z) < C.radius - C.fadeBand - 4);
    expect(inner.length).toBeGreaterThan(1000);
    inner.forEach((t) => expect(kb.has(key(t))).toBe(true));
  });
  it("respects the ring, the caps, and the allowed test", () => {
    const r = collectTufts(100, -50, C, all);
    expect(r.grass.length).toBeLessThanOrEqual(C.maxTufts);
    expect(r.flowers.length).toBeLessThanOrEqual(C.maxFlowers);
    expect(r.flowers.length).toBeGreaterThan(20);
    [...r.grass, ...r.flowers].forEach((t) => expect(Math.hypot(t.x - 100, t.z + 50)).toBeLessThanOrEqual(C.radius));
    expect(collectTufts(0, 0, C, () => false).grass).toHaveLength(0);
    expect(collectTufts(0, 0, C, (x) => x < 0).grass.every((t) => t.x < 0)).toBe(true);
  });
  it("edge fade and polygon grid", () => {
    expect(edgeFade(0, 25, 6)).toBe(1); expect(edgeFade(25, 25, 6)).toBe(0); expect(edgeFade(22, 25, 6)).toBeCloseTo(0.5);
    const g = buildPolyGrid([[[0, 0], [40, 0], [40, 10], [0, 10]]]);
    expect(inPolyGrid(g, 35, 5)).toBe(true); expect(inPolyGrid(g, 35, 15)).toBe(false);
  });
});
