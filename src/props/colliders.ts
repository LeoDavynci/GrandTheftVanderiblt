// Circle colliders for things Babylon cannot collide with: thin instances (trees, lamps, benches, props) and the walking crowd.
// Pure: no engine imports, so it is unit tested. Units are meters, +x east, +z north.
export interface Circle { x: number; z: number; r: number; y0: number; h: number; tree?: boolean } // y0 = ground under it, h = height

const CELL = 16;
const key = (cx: number, cz: number): number => cx * 100003 + cz;

export class Colliders {
  private cells = new Map<number, Circle[]>();
  private missing = new Set<Circle>();
  private dynamic: Array<(visit: (c: Circle) => void) => void> = [];
  count = 0;

  add(c: Circle): void {
    const k = key(Math.floor(c.x / CELL), Math.floor(c.z / CELL));
    const list = this.cells.get(k);
    if (list) list.push(c); else this.cells.set(k, [c]);
    this.count++;
  }

  /** Unlink a thin-instanced prop's collision until the owner has restored its transform. */
  hideAt(x: number, z: number): () => void {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    const hidden: Circle[] = [];
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) {
      for (const c of this.cells.get(key(i, j)) ?? []) {
        if (!this.missing.has(c) && Math.hypot(c.x - x, c.z - z) < 0.001) {
          this.missing.add(c);
          hidden.push(c);
        }
      }
    }
    return () => { for (const c of hidden) this.missing.delete(c); };
  }

  /** Horizontal distance from (x, z) to the closest tree trunk within maxDist, or Infinity. */
  nearestTree(x: number, z: number, maxDist: number): number {
    let best = Infinity;
    const r = Math.ceil(maxDist / CELL), cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    for (let ix = cx - r; ix <= cx + r; ix++) for (let iz = cz - r; iz <= cz + r; iz++)
      for (const c of this.cells.get(key(ix, iz)) ?? []) if (c.tree && !this.missing.has(c)) best = Math.min(best, Math.hypot(c.x - x, c.z - z));
    return best <= maxDist ? best : Infinity;
  }

  /** A source of moving circles, called on every resolve. Keep it cheap. */
  addDynamic(source: (visit: (c: Circle) => void) => void): void {
    this.dynamic.push(source);
  }

  /**
   * First static circle a ray passes within r + assist of, for web aiming at trees and poles. Only things at least minH tall count.
   * Returns the distance along the ray, the point on the surface facing the ray, and its horizontal unit normal.
   */
  rayHit(o: { x: number; y: number; z: number }, d: { x: number; y: number; z: number }, maxDist: number, assist: number, minH: number): { t: number; x: number; y: number; z: number; nx: number; nz: number; c: Circle; top: { x: number; y: number; z: number } } | null {
    const hl = Math.hypot(d.x, d.z);
    if (hl < 1e-6) return null;
    const seen = new Set<Circle>();
    let best: { t: number; x: number; y: number; z: number; nx: number; nz: number; c: Circle; top: { x: number; y: number; z: number } } | null = null;
    for (let s = 0; s <= maxDist * hl + CELL; s += CELL / 2) {
      const cx = Math.floor((o.x + (d.x / hl) * s) / CELL), cz = Math.floor((o.z + (d.z / hl) * s) / CELL);
      for (let ix = cx - 1; ix <= cx + 1; ix++) for (let iz = cz - 1; iz <= cz + 1; iz++) for (const c of this.cells.get(key(ix, iz)) ?? []) {
        if (this.missing.has(c) || seen.has(c) || c.h < minH) continue;
        seen.add(c);
        const t = ((c.x - o.x) * d.x + (c.z - o.z) * d.z) / (hl * hl); // closest approach in the horizontal plane
        if (t <= 0 || t > maxDist) continue;
        const px = o.x + d.x * t, pz = o.z + d.z * t, y = o.y + d.y * t, dx = px - c.x, dz = pz - c.z, dist = Math.hypot(dx, dz);
        if (dist > c.r + assist || y < c.y0 || y > c.y0 + c.h || (best && best.t <= t)) continue;
        const nx = dist > 1e-4 ? dx / dist : -d.x / hl, nz = dist > 1e-4 ? dz / dist : -d.z / hl;
        best = { t, x: c.x + nx * c.r, y, z: c.z + nz * c.r, nx, nz, c, top: { x: c.x + nx * c.r, y: c.y0 + c.h, z: c.z + nz * c.r } }; // top: the crown or tip, on the near side
      }
    }
    return best;
  }

  /** Pushes a moving circle of radius pr out of everything it overlaps. Things whose top is below feetY are stepped over. */
  resolve(x: number, z: number, pr: number, feetY: number, includeDynamic = true): { x: number; z: number } {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    let px = x, pz = z;
    const push = (c: Circle): void => {
      if (this.missing.has(c) || feetY > c.y0 + c.h - 0.05) return;
      const dx = px - c.x, dz = pz - c.z, min = pr + c.r, d2 = dx * dx + dz * dz;
      if (d2 >= min * min) return;
      const d = Math.sqrt(d2);
      if (d < 1e-4) { px += min; return; }
      const k = (min - d) / d;
      px += dx * k; pz += dz * k;
    };
    for (let pass = 0; pass < 2; pass++) { // a second pass settles a push that shoved us into a neighbor
      for (let ix = cx - 1; ix <= cx + 1; ix++) for (let iz = cz - 1; iz <= cz + 1; iz++) this.cells.get(key(ix, iz))?.forEach(push);
      if (includeDynamic) for (const d of this.dynamic) d(push);
    }
    return { x: px, z: pz };
  }
}
