// Pure: a spatial hash so "who is near me" costs the few people around instead of everyone. No Babylon imports so Vitest can run it.

/** Buckets people by where they stand. rebuild() once a frame, then query() as often as needed. Nothing is allocated after the constructor. */
export class SpatialGrid {
  private head: Int32Array;
  private next: Int32Array;
  private seen: Int32Array;
  private stamp = 0;
  private xs: ArrayLike<number> = [];
  private zs: ArrayLike<number> = [];
  private n = 0;

  /** cell is the bucket size in meters (a bit over the usual query radius is best), capacity the most people, buckets a power of two. */
  constructor(private cell: number, capacity: number, private buckets = 1024) {
    this.head = new Int32Array(buckets); this.next = new Int32Array(capacity); this.seen = new Int32Array(capacity);
  }

  private bucket(cx: number, cz: number): number { return ((cx * 73856093) ^ (cz * 19349663)) & (this.buckets - 1); }

  /** Files every live person under their cell. xs and zs are read again by query, so keep them unchanged until the next rebuild. */
  rebuild(xs: ArrayLike<number>, zs: ArrayLike<number>, live: ArrayLike<boolean>): void {
    this.head.fill(-1); this.xs = xs; this.zs = zs; this.n = Math.min(xs.length, this.next.length);
    for (let i = this.n - 1; i >= 0; i--) if (live[i]) { const b = this.bucket(Math.floor(xs[i]! / this.cell), Math.floor(zs[i]! / this.cell)); this.next[i] = this.head[b]!; this.head[b] = i; }
  }

  /** Puts the indices of everyone within r of (x, z) in out, lowest first, and returns how many. A bucket shared by two cells is read once. */
  query(x: number, z: number, r: number, out: number[]): number {
    const c = this.cell, r2 = (r + 1e-6) * (r + 1e-6), stamp = ++this.stamp;
    let count = 0;
    for (let cx = Math.floor((x - r) / c), x1 = Math.floor((x + r) / c); cx <= x1; cx++) {
      for (let cz = Math.floor((z - r) / c), z1 = Math.floor((z + r) / c); cz <= z1; cz++) {
        for (let j = this.head[this.bucket(cx, cz)]!; j >= 0; j = this.next[j]!) {
          if (this.seen[j] === stamp) continue;
          this.seen[j] = stamp;
          const dx = this.xs[j]! - x, dz = this.zs[j]! - z;
          if (dx * dx + dz * dz <= r2) out[count++] = j;
        }
      }
    }
    for (let a = 1; a < count; a++) { const v = out[a]!; let b = a - 1; while (b >= 0 && out[b]! > v) { out[b + 1] = out[b]!; b--; } out[b + 1] = v; } // few entries, so insertion sort
    return count;
  }
}
