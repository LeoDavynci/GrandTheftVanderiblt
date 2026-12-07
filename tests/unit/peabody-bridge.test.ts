import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import {
  BRIDGE_STRUCTURE_DEPTH, isPeabodyBridgeWay, peabodyBridgeLayout, repairPeabodyTerrainChunk,
} from "../../src/world/peabodyBridgeLayout";

describe("Peabody Bridge", () => {
  it("joins both campus sidewalks and the Werthan branch to a continuous deck", () => {
    const ground = (x: number, z: number) => x / 1000 + z / 500;
    const { west, span, east, werthan, stair, mrbStair } = peabodyBridgeLayout(ground);
    expect(mrbStair[0].y).toBe(west[0]!.y);
    expect(west.at(-1)).toEqual(span[0]);
    expect(east[0]).toEqual(span[1]);
    expect(werthan[0]).toEqual(west[2]);
    expect(werthan.at(-1)).toEqual(stair[0]);
    expect(west[0]!.y).toBeCloseTo(ground(250.8, -402.57) + 6.12);
    for (const p of [east.at(-1)!, stair[1], mrbStair[1]]) {
      expect(p.y).toBeCloseTo(ground(p.x, p.z) + CONFIG.paths.heights.sidewalk);
    }
    expect(span[0].y).toBe(span[1].y);
    expect(span[0].y - BRIDGE_STRUCTURE_DEPTH - ground(266.17, -467.91) - CONFIG.paths.heights.road)
      .toBeGreaterThanOrEqual(5.18);
  });

  it("removes deck-height ground returns without changing the adjoining road grade", () => {
    const side = 65;
    const road = (z: number) => 2 + z / 100;
    const raw = Float32Array.from({ length: side * side }, (_, index) => {
      const x = 256 + 2 * (index % side), z = -512 + 2 * Math.floor(index / side);
      const axisZ = -464.78 + (x - 238.93) * (-474.74 + 464.78) / (325.66 - 238.93);
      return road(z) + (Math.abs(z - axisZ) < 3 ? 4 : 0);
    });
    const fixed = repairPeabodyTerrainChunk(2, -4, raw);
    const at = (x: number, z: number) => (z + 512) / 2 * side + (x - 256) / 2;
    expect(fixed[at(266, -468)]).toBeCloseTo(road(-468));
    expect(raw[at(266, -468)]).toBeCloseTo(road(-468) + 4);
    expect(fixed[at(266, -454)]).toBe(raw[at(266, -454)]);
    expect(repairPeabodyTerrainChunk(0, 0, raw)).toBe(raw);
  });

  it("replaces just the elevated routes and retains the footpath below the stairs", () => {
    for (const id of ["203006126", "742727373", "742727375"]) expect(isPeabodyBridgeWay("way/" + id)).toBe(true);
    expect(isPeabodyBridgeWay("way/742727374")).toBe(false);
    expect(isPeabodyBridgeWay("way/507637984")).toBe(false);
  });
});
