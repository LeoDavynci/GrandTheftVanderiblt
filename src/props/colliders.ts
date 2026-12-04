// Circle colliders for things Babylon cannot collide with: thin instances (trees, lamps, benches, props) and the walking crowd.
// Pure: no engine imports, so it is unit tested. Units are meters, +x east, +z north.
export interface Circle { x: number; z: number; r: number; y0: number; h: number } // y0 = ground under it, h = height

const CELL = 16;
const key = (cx: number, cz: number): number => cx * 100003 + cz;

export class Colliders {
  private cells = new Map<number, Circle[]>();
  private dynamic: Array<(visit: (c: Circle) => void) => void> = [];
  count = 0;

  add(c: Circle): void {
    const k = key(Math.floor(c.x / CELL), Math.floor(c.z / CELL));
    const list = this.cells.get(k);
    if (list) list.push(c); else this.cells.set(k, [c]);
    this.count++;
  }

  /** A source of moving circles, called on every resolve. Keep it cheap. */
  addDynamic(source: (visit: (c: Circle) => void) => void): void {
    this.dynamic.push(source);
  }

  /** Pushes a moving circle of radius pr out of everything it overlaps. Things whose top is below feetY are stepped over. */
  resolve(x: number, z: number, pr: number, feetY: number, includeDynamic = true): { x: number; z: number } {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    let px = x, pz = z;
    const push = (c: Circle): void => {
      if (feetY > c.y0 + c.h - 0.05) return;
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
