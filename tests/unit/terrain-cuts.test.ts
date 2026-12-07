import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { applyTerrainCuts } from "../../src/world/terrainCuts";
import type { TerrainHeights } from "../../src/world/terrainMath";
import { gridPoint } from "../../shared/grid";

describe("terrain cuts", () => {
  it("levels points inside the rotated box and leaves points outside", () => {
    const cut = CONFIG.terrain.cuts[0]!;
    type Fn = (x: number, z: number, h: number) => number;
    const fns: Fn[] = [];
    applyTerrainCuts({ adjust: (_a: number, _b: number, _c: number, _d: number, f: Fn) => { fns.push(f); } } as unknown as TerrainHeights);
    const mid = gridPoint(cut.grid, (cut.u[0] + cut.u[1]) / 2, (cut.w[0] + cut.w[1]) / 2);
    const out = gridPoint(cut.grid, cut.u[1] + 3, cut.w[0]);
    expect(fns[0]!(...mid, 6)).toBe(cut.y);
    expect(fns[0]!(...out, 6)).toBe(6);
  });
});
