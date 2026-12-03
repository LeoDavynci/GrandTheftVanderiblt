import type { Mesh, Scene } from "@babylonjs/core";
import type { System } from "../core/game";
import { allocBuckets, bucketInstances, type Buckets } from "./instanceLod";

export interface InstanceSetOptions { farDist: readonly number[]; nearRadius: number; cosHalf: number; refillSec: number }

/** Owns one mesh per LOD level (levels[0] is the most detailed) and re-buckets all instances a few times a second. */
export class InstanceSet implements System {
  private buckets: Buckets;
  private timer: number;

  /** Level meshes become thin-instance hosts and must not be reused elsewhere. */
  constructor(private scene: Scene, readonly levels: Mesh[], private matrices: Float32Array, private colors: Float32Array, private opts: InstanceSetOptions) {
    if (levels.length !== opts.farDist.length) throw new Error("InstanceSet: need one far distance per level");
    this.buckets = allocBuckets(matrices.length / 16, levels.length);
    levels.forEach((m, k) => {
      m.alwaysSelectAsActiveMesh = true; // culling is done in refill
      m.isPickable = false;
      m.thinInstanceSetBuffer("matrix", this.buckets.matrices[k]!, 16, false);
      m.thinInstanceSetBuffer("color", this.buckets.colors[k]!, 4, false);
      m.thinInstanceCount = 0;
      m.isVisible = false; // a level with no instances must not render: Babylon compiles an instance-color shader without INSTANCES and fails
    });
    this.timer = opts.refillSec; // refill on the first update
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
    this.levels.forEach((m, k) => {
      const c = b.counts[k]!;
      m.thinInstanceCount = c;
      m.isVisible = c > 0;
      // upload only the used range
      m.thinInstancePartialBufferUpdate("matrix", b.matrices[k]!.subarray(0, c * 16), 0);
      m.thinInstancePartialBufferUpdate("color", b.colors[k]!.subarray(0, c * 4), 0);
    });
  }

  dispose(): void { this.levels.forEach((m) => m.dispose()); }
}
