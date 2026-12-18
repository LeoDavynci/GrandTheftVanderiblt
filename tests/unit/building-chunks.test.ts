import { describe, expect, it } from "vitest";
import { CHUNK_SIZE } from "../../shared/world";
import { chunkKey } from "../../src/world/chunkStreamer";
import { centroid, footprintNear, groupByChunk } from "../../src/world/buildingChunks";

const sq = (x: number, z: number, s = 10): [number, number][] => [[x, z], [x + s, z], [x + s, z + s], [x, z + s]];

describe("groupByChunk", () => {
  it("handles negative coordinates with floor semantics", () => {
    const b = { id: "a", footprint: sq(-20, -20) }; // centroid (-15,-15) -> chunk -1,-1
    expect(groupByChunk([b]).get(chunkKey(-1, -1))).toEqual([b]);
  });
  it("puts a centroid exactly on a boundary in the north-east chunk", () => {
    const b = { id: "a", footprint: sq(CHUNK_SIZE - 5, CHUNK_SIZE - 5) }; // centroid (128,128)
    expect(centroid(b.footprint)).toEqual({ x: CHUNK_SIZE, z: CHUNK_SIZE });
    expect(groupByChunk([b]).get(chunkKey(1, 1))).toEqual([b]);
  });
  it("leaves empty chunks absent and groups shared chunks", () => {
    const a = { id: "a", footprint: sq(1, 1) }, b = { id: "b", footprint: sq(50, 50) }, c = { id: "c", footprint: sq(300, 5) };
    const g = groupByChunk([a, b, c]);
    expect(g.get(chunkKey(0, 0))).toEqual([a, b]);
    expect(g.get(chunkKey(2, 0))).toEqual([c]);
    expect(g.has(chunkKey(5, 5))).toBe(false);
    expect(g.size).toBe(2);
  });
  it("returns an empty map for no buildings", () => expect(groupByChunk([]).size).toBe(0));
});


describe("footprintNear", () => {
  const square: [number, number][] = [[0, 0], [100, 0], [100, 100], [0, 100]];
  it("hits interiors and edges without requiring a nearby vertex", () => {
    expect(footprintNear(square, 50, 50, 0)).toBe(true);
    expect(footprintNear(square, 50, -2, 3)).toBe(true);
    expect(footprintNear(square, 50, -4, 3)).toBe(false);
  });
});
