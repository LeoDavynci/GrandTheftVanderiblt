import { describe, expect, it } from "vitest";
import { VertexData } from "@babylonjs/core";
import { CELLS, decodeChunk, dirtAmount, slopeTint, TerrainHeights, terrainColor, VERTS } from "../../src/world/terrainMath";
import { CONFIG } from "../../src/core/config";
import { CHUNK_SIZE, TERRAIN_SPACING } from "../../shared/world";

const f = (x: number, z: number): number => 0.01 * x + 0.02 * z - 3; // planar, so bilinear is exact

function grid(cx: number, cz: number): Float32Array {
  const g = new Float32Array(VERTS * VERTS);
  for (let iz = 0; iz < VERTS; iz++) for (let ix = 0; ix < VERTS; ix++)
    g[iz * VERTS + ix] = f(cx * CHUNK_SIZE + ix * TERRAIN_SPACING, cz * CHUNK_SIZE + iz * TERRAIN_SPACING);
  return g;
}

describe("terrain", () => {
  it("decodes the bin layout", () => {
    const buf = new ArrayBuffer(4 + VERTS * VERTS * 2);
    new DataView(buf).setFloat32(0, -2.5, true);
    new Uint16Array(buf, 4)[7] = 123;
    const g = decodeChunk(buf);
    expect(g[0]).toBeCloseTo(-2.5);
    expect(g[7]).toBeCloseTo(-1.27);
    expect(() => decodeChunk(new ArrayBuffer(8))).toThrow();
  });

  it("is continuous across chunk seams, negative ids included", () => {
    const t = new TerrainHeights();
    const ids: [number, number][] = [[-1, -1], [0, -1], [-1, 0], [0, 0]];
    for (const [cx, cz] of ids) t.set(cx, cz, grid(cx, cz));
    const pts: [number, number][] = [[0, 0], [0, 50.3], [-0.001, 50.3], [0.001, 50.3], [37.7, 0], [37.7, -0.001], [-0.5, -0.5], [-60, -120]];
    for (const [x, z] of pts)
      expect(t.heightAt(x, z)).toBeCloseTo(f(x, z), 4);
  });

  it("uses a neighbor when the owning chunk is missing, NaN when nothing covers", () => {
    const t = new TerrainHeights();
    t.set(0, 0, grid(0, 0));
    expect(t.heightAt(-0.5, 10)).toBeNaN(); // needs vertex at x=-2 too
    expect(t.heightAt(CHUNK_SIZE - 0.5, 10)).toBeCloseTo(f(CHUNK_SIZE - 0.5, 10), 4); // far edge of chunk 0 is its own vertex
    expect(CELLS).toBe(64);
  });

  it("winding used by the mesh faces up in Babylon", () => {
    const n: number[] = [];
    VertexData.ComputeNormals([0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 1], [0, 1, 2, 1, 3, 2], n);
    expect(n[1]).toBeGreaterThan(0.9);
  });
});

describe("terrain look", () => {
  const look = CONFIG.terrainLook;
  it("slope tint is 0 flat, 1 steep, monotonic", () => {
    expect(slopeTint(1, look.grassNy, look.rockNy)).toBe(0);
    expect(slopeTint(0.5, look.grassNy, look.rockNy)).toBe(1);
    expect(slopeTint(0.86, look.grassNy, look.rockNy)).toBeGreaterThan(slopeTint(0.9, look.grassNy, look.rockNy));
  });
  it("dirt only above the noise threshold", () => {
    expect(dirtAmount(look.dirtThreshold - 0.01, look.dirtThreshold, look.dirtMax)).toBe(0);
    expect(dirtAmount(1, look.dirtThreshold, look.dirtMax)).toBeCloseTo(look.dirtMax);
  });
  it("flat clean ground keeps the lawn patch color, steep ground turns to rock", () => {
    const base = CONFIG.terrain.color;
    expect(terrainColor(1, 1, 0, look, base)).toEqual([1, 1, 0.96]);
    const rock = terrainColor(1, 0.5, 0, look, base);
    expect(rock[0] * base[0]).toBeCloseTo(look.rockColor[0]);
    expect(rock[1] * base[1]).toBeCloseTo(look.rockColor[1]);
  });
});
