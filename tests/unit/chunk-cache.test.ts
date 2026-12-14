import { describe, expect, it } from "vitest";
import { BuildingChunkCache, fnv1a, packMesh } from "../../src/world/chunkCache";

describe("chunk cache helpers", () => {
  it("hashes version strings deterministically", () => {
    expect(fnv1a("abc")).toBe(fnv1a("abc"));
    expect(fnv1a("abc")).not.toBe(fnv1a("abd"));
  });

  it("packs MeshData arrays into compact typed arrays", () => {
    const p = packMesh({ positions: [1, 2, 3], normals: [0, 1, 0], uvs: [0, 1], colors: [1, 1, 1, 1], indices: [0] });
    expect(p.positions).toBeInstanceOf(Float32Array);
    expect(p.indices).toBeInstanceOf(Uint32Array);
    expect(Array.from(p.positions)).toEqual([1, 2, 3]);
    expect(Array.from(p.indices)).toEqual([0]);
  });

  it("gracefully no-ops when IndexedDB is absent", async () => {
    const cache = new BuildingChunkCache();
    expect((await cache.loadAll("v1")).size).toBe(0);
    await expect(cache.put("v1", "0,0", {
      walls: [], roofs: packMesh({ positions: [], normals: [], uvs: [], colors: [], indices: [] }),
      roofDetail: null, roofAccent: null, signs: [], casters: null, entrances: [],
    })).resolves.toBeUndefined();
  });
});
