import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { applyTerrainCuts } from "../../src/world/terrainCuts";
import type { TerrainHeights } from "../../src/world/terrainMath";
import { gridPoint } from "../../shared/grid";

describe("terrain cuts", () => {
  it("levels points inside the rotated box and leaves points outside", () => {
    const idx = CONFIG.terrain.cuts.findIndex((c) => !c.polygon && c.y1 === undefined);
    expect(idx).toBeGreaterThanOrEqual(0);
    const cut = CONFIG.terrain.cuts[idx]!;
    type Fn = (x: number, z: number, h: number) => number;
    const fns: Fn[] = [];
    applyTerrainCuts({ adjust: (_a: number, _b: number, _c: number, _d: number, f: Fn) => { fns.push(f); } } as unknown as TerrainHeights);
    const mid = gridPoint(cut.grid, (cut.u[0] + cut.u[1]) / 2, (cut.w[0] + cut.w[1]) / 2);
    const out = gridPoint(cut.grid, cut.u[1] + (cut.ease ?? 0) + 1, cut.w[0]);
    expect(fns[idx]!(...mid, 6)).toBe(cut.y);
    expect(fns[idx]!(...out, 6)).toBe(6);
  });

  it("eases smoothly outside an eased polygon cut and preserves points beyond ease", () => {
    const idx = CONFIG.terrain.cuts.findIndex((c) => c.polygon && c.ease);
    expect(idx).toBeGreaterThan(-1);
    const cut = CONFIG.terrain.cuts[idx]!;
    type Fn = (x: number, z: number, h: number) => number;
    const fns: Fn[] = [];
    applyTerrainCuts({ adjust: (_a: number, _b: number, _c: number, _d: number, f: Fn) => { fns.push(f); } } as unknown as TerrainHeights);
    const fn = fns[idx]!;
    const inside = gridPoint(cut.grid, -105, 80);
    const halfway = gridPoint(cut.grid, -105, cut.w[0] - cut.ease! / 2);
    const outside = gridPoint(cut.grid, -105, cut.w[0] - cut.ease! - 1);
    expect(fn(...inside, 3)).toBe(cut.y);
    expect(fn(...halfway, 3)).toBeCloseTo((cut.y + 3) / 2, 5);
    expect(fn(...outside, 3)).toBe(3);
  });
});
