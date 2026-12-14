import type { Mesh, Scene } from "@babylonjs/core";
import type { System } from "../core/game";
import { allocBuckets, bucketInstances, faceCamera, type Buckets } from "./instanceLod";

export interface InstanceSetOptions { farDist: readonly number[]; nearRadius: number; cosHalf: number; refillSec: number; billboardLast?: boolean }

/** Owns one mesh per LOD level (levels[0] is the most detailed) and re-buckets all instances a few times a second. */
export class InstanceSet implements System {
  private buckets: Buckets;
  private timer: number;

  /** Level meshes become thin-instance hosts and must not be reused elsewhere. */
  constructor(private scene: Scene, readonly levels: Mesh[], private matrices: Float32Array, private colors: Float32Array, private opts: InstanceSetOptions, private shadowLevels: readonly Mesh[] = []) {
    if (levels.length !== opts.farDist.length) throw new Error("InstanceSet: need one far distance per level");
    this.buckets = allocBuckets(matrices.length / 16, levels.length);
    levels.forEach((m, k) => {
      this.initLevel(m, k);
      m.thinInstanceSetBuffer("color", this.buckets.colors[k]!, 4, false);
    });
    shadowLevels.forEach((m, k) => this.initLevel(m, k));
    this.timer = opts.refillSec; // refill on the first update
  }

  private initLevel(m: Mesh, k: number): void {
    m.alwaysSelectAsActiveMesh = true; // culling is done in refill
    m.isPickable = false;
    m.freezeWorldMatrix(); // thin-instance host sits at origin; only instance buffers change
    m.thinInstanceSetBuffer("matrix", this.buckets.matrices[k]!, 16, false);
    m.thinInstanceCount = 0;
    m.isVisible = false; // Babylon renders an empty thin-instance host as an ordinary mesh
  }

  update(dt: number): void {
    this.timer += dt;
    if (this.timer >= this.opts.refillSec) { this.timer = 0; this.refill(); }
  }

  refill(): void {
    const cam = this.scene.activeCamera;
    if (!cam) return;
    const p = cam.globalPosition, f = cam.getForwardRay(1).direction;
    const o = this.opts, b = this.buckets;
    bucketInstances(this.matrices, this.colors, p, f, o.farDist, o.nearRadius, o.cosHalf, b);
    const last = this.levels.length - 1;
    if (o.billboardLast) faceCamera(b.matrices[last]!, b.counts[last]!, p);
    this.levels.forEach((m, k) => {
      this.uploadLevel(m, k);
      m.thinInstancePartialBufferUpdate("color", b.colors[k]!.subarray(0, b.counts[k]! * 4), 0);
    });
    this.shadowLevels.forEach((m, k) => this.uploadLevel(m, k));
  }

  private uploadLevel(m: Mesh, k: number): void {
    const count = this.buckets.counts[k]!;
    m.thinInstanceCount = count;
    m.isVisible = count > 0;
    m.thinInstancePartialBufferUpdate("matrix", this.buckets.matrices[k]!.subarray(0, count * 16), 0);
  }

  dispose(): void { for (const m of [...this.levels, ...this.shadowLevels]) m.dispose(); }
}
