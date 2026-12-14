import type { Scene } from "@babylonjs/core";
import { chunkOf } from "../../shared/coords";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { chunkKey, parseChunkKey, planStreaming, type ChunkId } from "./chunkStreamer";

/** Enable collisions only on terrain/building chunks within `radius` chunks of `(cx, cz)`, saving ~5x collision checks. */
export function updateChunkCollisions(scene: Scene, cx: number, cz: number, radius: number): void {
  for (const m of scene.meshes) {
    const c = (m.metadata as { collidableChunk?: { cx: number; cz: number } } | null)?.collidableChunk;
    if (c) m.checkCollisions = Math.max(Math.abs(c.cx - cx), Math.abs(c.cz - cz)) <= radius;
  }
}

/** Draw fine building trim/tile detail only within `radius` chunks of `(cx, cz)` so distant chunks stay cheap. */
export function updateChunkDetails(scene: Scene, cx: number, cz: number, radius: number): void {
  for (const m of scene.meshes) {
    const d = (m.metadata as { detailChunk?: { cx: number; cz: number } } | null)?.detailChunk;
    if (d) {
      const want = Math.max(Math.abs(d.cx - cx), Math.abs(d.cz - cz)) <= radius;
      if (m.isEnabled() !== want) m.setEnabled(want);
    }
  }
}

/** One kind of per-chunk content (terrain meshes, buildings, paths). Load builds it, unload frees it. */
export interface ChunkLayer {
  readonly name: string;
  load(cx: number, cz: number): void;
  /** Optional incremental version of load: each yield is a safe place to stop for the frame. */
  loadSteps?(cx: number, cz: number): Generator<void>;
  unload(cx: number, cz: number): void;
}

/** Streams every layer by distance from the player. Layers must tolerate chunks that have no content. */
export class ChunkManager implements System {
  private loaded = new Set<string>();
  private job: { key: string; steps: Generator<void>; ms: number } | null = null; // chunk load in progress
  private retainedCenter: ChunkId | null = null;
  revision = 0; // bumped whenever a chunk finishes loading or unloads
  /** Longest single chunk load or unload so far, in ms. The perf check reads this. */
  maxOpMs = 0;
  /** Longest time one update() spent streaming, the number that shows up as a hitch. */
  maxFrameMs = 0;
  /** Per-layer load time totals and worst case, ms, to find which layer is heavy. */
  layerMs: Record<string, { total: number; max: number; n: number }> = {};

  constructor(
    private position: () => { x: number; z: number },
    private available: ReadonlySet<string> | null,
    private layers: readonly ChunkLayer[],
  ) {}

  get loadedCount(): number { return this.loaded.size; }

  /** Chunks loaded around the player in each direction. Lower is faster on weak laptops; chunks past the new radius unload with the usual margin. */
  loadRadius: number = CONFIG.streaming.loadRadiusChunks;

  get areaReady(): boolean {
    return !this.job && planStreaming(chunkOf(this.position()), this.loaded, this.available, {
      loadRadius: this.loadRadius, unloadRadius: Infinity, maxLoads: 1,
    }).load.length === 0;
  }

  // Keep the area the player will return to while the menu tour streams other chunks.
  retainArea(position: { x: number; z: number }): void { this.retainedCenter ??= chunkOf(position); }
  releaseArea(): void { this.retainedCenter = null; }

  update(): void {
    const t0 = performance.now();
    this.stream();
    this.maxFrameMs = Math.max(this.maxFrameMs, performance.now() - t0);
  }

  private stream(): void {
    const s = CONFIG.streaming;
    const plan = planStreaming(chunkOf(this.position()), this.loaded, this.available, {
      loadRadius: this.loadRadius, unloadRadius: this.loadRadius + s.unloadRadiusChunks - s.loadRadiusChunks, maxLoads: s.maxLoadsPerFrame, retainedCenter: this.retainedCenter,
    });
    // Time-sliced: the first step always runs, more only while this frame's budget lasts, so a border crossing spreads over frames.
    const start = performance.now();
    let ops = 0;
    const ok = (): boolean => ops++ === 0 || performance.now() - start < s.opBudgetMs;
    for (const c of plan.unload.slice(0, s.maxLoadsPerFrame)) { if (!ok()) return; this.unloadChunk(c.cx, c.cz); }
    const queue = [...plan.load];
    while (ok()) {
      if (!this.job) {
        const c = queue.shift();
        if (!c) return;
        this.loaded.add(chunkKey(c.cx, c.cz));
        this.job = { key: chunkKey(c.cx, c.cz), steps: this.loadSteps(c.cx, c.cz), ms: 0 };
      }
      const t = performance.now();
      const r = this.job.steps.next();
      this.job.ms += performance.now() - t;
      if (r.done) { this.maxOpMs = Math.max(this.maxOpMs, this.job.ms); this.job = null; this.revision++; }
    }
  }

  dispose(): void {
    for (const k of [...this.loaded]) { const c = parseChunkKey(k); this.unloadChunk(c.cx, c.cz); }
  }

  /** Every layer's load for one chunk as steps. A layer without loadSteps runs whole in one step. */
  private *loadSteps(cx: number, cz: number): Generator<void> {
    for (const l of this.layers) {
      const m = (this.layerMs[l.name] ??= { total: 0, max: 0, n: 0 });
      let layerTotal = 0;
      try {
        const t0 = performance.now();
        const steps = l.loadSteps ? l.loadSteps(cx, cz) : (l.load(cx, cz), null);
        layerTotal += performance.now() - t0;
        if (steps) for (;;) { const t = performance.now(); const r = steps.next(); const d = performance.now() - t; layerTotal += d; if (r.done) break; yield; }
      } catch (e) { console.warn(`${l.name} chunk ${cx},${cz} failed to load`, e); } // one bad chunk must not stop the rest
      m.total += layerTotal; m.n++; m.max = Math.max(m.max, layerTotal);
      yield;
    }
  }

  private unloadChunk(cx: number, cz: number): void {
    const t = performance.now();
    this.loaded.delete(chunkKey(cx, cz));
    this.revision++;
    if (this.job?.key === chunkKey(cx, cz)) { this.job.steps.return(undefined); this.job = null; } // abandon a half-built chunk
    for (const l of this.layers) {
      try { l.unload(cx, cz); } catch (e) { console.warn(`${l.name} chunk ${cx},${cz} failed to unload`, e); }
    }
    this.maxOpMs = Math.max(this.maxOpMs, performance.now() - t);
  }
}
