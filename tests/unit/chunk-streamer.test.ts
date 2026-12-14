import { Mesh, NullEngine, Scene } from "@babylonjs/core";
import { describe, expect, it } from "vitest";
import { chunkKey, planStreaming } from "../../src/world/chunkStreamer";
import { updateChunkCollisions, updateChunkDetails } from "../../src/world/chunkManager";

const opts = { loadRadius: 3, unloadRadius: 4, maxLoads: 2 };
const set = (...ids: [number, number][]) => new Set(ids.map(([x, z]) => chunkKey(x, z)));

describe("planStreaming", () => {
  it("loads the nearest missing chunks first and respects maxLoads", () => {
    const p = planStreaming({ cx: 0, cz: 0 }, new Set(), null, opts);
    expect(p.load).toHaveLength(2);
    expect(p.load[0]).toEqual({ cx: 0, cz: 0 }); // own chunk first
    expect(Math.abs(p.load[1]!.cx) + Math.abs(p.load[1]!.cz)).toBe(1); // then a direct neighbor
  });
  it("covers a 7 by 7 area when run to completion and then stops", () => {
    const loaded = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const p = planStreaming({ cx: 2, cz: -1 }, loaded, null, opts);
      if (!p.load.length) break;
      for (const c of p.load) loaded.add(chunkKey(c.cx, c.cz));
    }
    expect(loaded.size).toBe(49);
    expect(planStreaming({ cx: 2, cz: -1 }, loaded, null, opts).load).toEqual([]);
  });
  it("hysteresis: a chunk at distance 4 stays, distance 5 unloads, and distance 4 is not newly loaded", () => {
    const loaded = set([4, 0], [5, 0], [0, 4]);
    const p = planStreaming({ cx: 0, cz: 0 }, loaded, null, { ...opts, maxLoads: 100 });
    expect(p.unload).toEqual([{ cx: 5, cz: 0 }]);
    expect(p.load.some((c) => c.cx === 4 && c.cz === 0)).toBe(false);
  });
  it("keeps the returning player's loaded area while the title camera tours a distant area", () => {
    const loaded = set([0, 0], [3, 0], [4, 0]);
    const center = { cx: -8, cz: 0 };
    const touring = planStreaming(center, loaded, null, { ...opts, retainedCenter: { cx: 0, cz: 0 } });
    expect(touring.unload).toEqual([{ cx: 4, cz: 0 }]);
    const playable = planStreaming(center, loaded, null, opts);
    expect(playable.unload).toHaveLength(3);
  });
  it("only loads chunks that exist, and handles negative ids", () => {
    const p = planStreaming({ cx: -1, cz: -1 }, new Set(), set([-1, -1], [-2, -1]), { ...opts, maxLoads: 10 });
    expect(p.load.map((c) => chunkKey(c.cx, c.cz)).sort()).toEqual(["-1,-1", "-2,-1"]);
  });
  it("walking back and forth over a boundary does not thrash", () => {
    const loaded = new Set<string>();
    const run = (cx: number) => { const p = planStreaming({ cx, cz: 0 }, loaded, null, { ...opts, maxLoads: 1000 }); p.load.forEach((c) => loaded.add(chunkKey(c.cx, c.cz))); p.unload.forEach((c) => loaded.delete(chunkKey(c.cx, c.cz))); return p; };
    run(0); run(1);
    const back = run(0), fwd = run(1);
    expect(back.load.length + back.unload.length + fwd.load.length + fwd.unload.length).toBe(0);
  });
  it("enables collisions only on chunks within radius of the player", () => {
    const engine = new NullEngine(), scene = new Scene(engine);
    try {
      const near = new Mesh("near", scene), far = new Mesh("far", scene);
      near.metadata = { collidableChunk: { cx: 1, cz: -1 } };
      far.metadata = { collidableChunk: { cx: 3, cz: 0 } };
      updateChunkCollisions(scene, 0, 0, 1);
      expect(near.checkCollisions).toBe(true);
      expect(far.checkCollisions).toBe(false);
    } finally { scene.dispose(); engine.dispose(); }
  });
  it("enables building detail meshes only within radius of the player", () => {
    const engine = new NullEngine(), scene = new Scene(engine);
    try {
      const near = new Mesh("nearDetail", scene), far = new Mesh("farDetail", scene);
      near.metadata = { detailChunk: { cx: 1, cz: 0 } };
      far.metadata = { detailChunk: { cx: 2, cz: -2 } };
      updateChunkDetails(scene, 0, 0, 1);
      expect(near.isEnabled()).toBe(true);
      expect(far.isEnabled()).toBe(false);
    } finally { scene.dispose(); engine.dispose(); }
  });
});
