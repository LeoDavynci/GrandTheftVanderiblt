import { chunkOf } from "../../shared/coords";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { chunkKey, parseChunkKey, planStreaming } from "./chunkStreamer";

/** One kind of per-chunk content (terrain meshes, buildings, paths). Load builds it, unload frees it. */
export interface ChunkLayer {
  readonly name: string;
  load(cx: number, cz: number): void;
  unload(cx: number, cz: number): void;
}

/** Streams every layer by distance from the player. Layers must tolerate chunks that have no content. */
export class ChunkManager implements System {
  private loaded = new Set<string>();
  /** Longest single chunk load or unload so far, in ms. The perf check reads this. */
  maxOpMs = 0;

  constructor(
    private position: () => { x: number; z: number },
    private available: ReadonlySet<string> | null,
    private layers: ChunkLayer[],
  ) {}

  get loadedCount(): number { return this.loaded.size; }

  /** Add a layer after startup (its data may still be downloading). Chunks already in range are built for it right away. */
  addLayer(layer: ChunkLayer): void {
    this.layers.push(layer);
    for (const k of this.loaded) {
      const c = parseChunkKey(k);
      try { layer.load(c.cx, c.cz); } catch (e) { console.warn(`${layer.name} chunk ${k} failed to load`, e); }
    }
  }

  /** Load everything within `radius` chunks right now, ignoring the per-frame limit. Use once at startup. */
  prime(radius: number): void {
    const center = chunkOf(this.position());
    const plan = planStreaming(center, this.loaded, this.available, { loadRadius: radius, unloadRadius: Infinity, maxLoads: Infinity });
    for (const c of plan.load) this.loadChunk(c.cx, c.cz);
  }

  update(): void {
    const s = CONFIG.streaming;
    const plan = planStreaming(chunkOf(this.position()), this.loaded, this.available, {
      loadRadius: s.loadRadiusChunks, unloadRadius: s.unloadRadiusChunks, maxLoads: s.maxLoadsPerFrame,
    });
    for (const c of plan.unload) this.unloadChunk(c.cx, c.cz);
    for (const c of plan.load) this.loadChunk(c.cx, c.cz);
  }

  dispose(): void {
    for (const k of [...this.loaded]) { const c = parseChunkKey(k); this.unloadChunk(c.cx, c.cz); }
  }

  private loadChunk(cx: number, cz: number): void {
    const t = performance.now();
    this.loaded.add(chunkKey(cx, cz));
    for (const l of this.layers) {
      try { l.load(cx, cz); } catch (e) { console.warn(`${l.name} chunk ${cx},${cz} failed to load`, e); } // one bad chunk must not stop the rest
    }
    this.maxOpMs = Math.max(this.maxOpMs, performance.now() - t);
  }

  private unloadChunk(cx: number, cz: number): void {
    const t = performance.now();
    this.loaded.delete(chunkKey(cx, cz));
    for (const l of this.layers) {
      try { l.unload(cx, cz); } catch (e) { console.warn(`${l.name} chunk ${cx},${cz} failed to unload`, e); }
    }
    this.maxOpMs = Math.max(this.maxOpMs, performance.now() - t);
  }
}
