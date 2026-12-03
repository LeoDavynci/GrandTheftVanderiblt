// Pure, deterministic grass tuft placement on a world grid. No Babylon imports.
import { pointInPolygon, rand01, type Pt } from "./streetProps";

export interface GrassCfg {
  seed: number; radius: number; cell: number; keep: number; flowerChance: number; maxTufts: number; maxFlowers: number;
  fadeBand: number; heightMin: number; heightMax: number; widthMin: number; widthMax: number; flowerSize: number; flowerHeight: number;
}
/** kind 0 is grass, 1 white, 2 yellow, 3 purple. t is a per-tuft random in [0,1) for tint. */
export interface Tuft { x: number; z: number; h: number; w: number; kind: number; t: number }

const cellSeed = (ix: number, iz: number, seed: number): number => seed ^ Math.imul(ix, 73856093) ^ Math.imul(iz, 19349663);

/** The tuft living in grid cell (ix, iz), or null. Depends only on the cell and config, never on the player. */
export function tuftAt(ix: number, iz: number, c: GrassCfg): Tuft | null {
  const s = cellSeed(ix, iz, c.seed), r = (k: number): number => rand01(s, k);
  if (r(0) >= c.keep) return null;
  const x = (ix + r(1)) * c.cell, z = (iz + r(2)) * c.cell, t = r(3);
  if (r(4) < c.flowerChance) {
    const k = r(5);
    return { x, z, h: c.flowerHeight * (0.8 + 0.4 * t), w: c.flowerSize, kind: k < 0.5 ? 1 : k < 0.8 ? 2 : 3, t };
  }
  return { x, z, h: c.heightMin + (c.heightMax - c.heightMin) * r(6), w: c.widthMin + (c.widthMax - c.widthMin) * r(7), kind: 0, t };
}

/** Scale in [0,1] that shrinks tufts over the outer fadeBand of the ring so they grow in instead of popping. */
export const edgeFade = (dist: number, radius: number, band: number): number => Math.max(0, Math.min(1, (radius - dist) / band));

/** Every tuft inside the ring around (px, pz) that `allowed` accepts, split into grass and flowers, capped. */
export function collectTufts(px: number, pz: number, c: GrassCfg, allowed: (x: number, z: number) => boolean): { grass: Tuft[]; flowers: Tuft[] } {
  const grass: Tuft[] = [], flowers: Tuft[] = [];
  const x0 = Math.floor((px - c.radius) / c.cell), x1 = Math.floor((px + c.radius) / c.cell);
  const z0 = Math.floor((pz - c.radius) / c.cell), z1 = Math.floor((pz + c.radius) / c.cell);
  for (let ix = x0; ix <= x1; ix++)
    for (let iz = z0; iz <= z1; iz++) {
      const t = tuftAt(ix, iz, c);
      if (!t) continue;
      const f = edgeFade(Math.hypot(t.x - px, t.z - pz), c.radius, c.fadeBand);
      if (f <= 0 || !allowed(t.x, t.z)) continue;
      const list = t.kind === 0 ? grass : flowers;
      if (list.length < (t.kind === 0 ? c.maxTufts : c.maxFlowers)) list.push({ ...t, h: t.h * f, w: t.w * (t.kind === 0 ? f : 1) });
    }
  return { grass, flowers };
}

const GRID = 16;
export type PolyGrid = Map<string, (readonly Pt[])[]>;

/** Bucket polygons by bounding box so a point test only touches the few polygons near it. */
export function buildPolyGrid(polys: readonly (readonly Pt[])[]): PolyGrid {
  const g: PolyGrid = new Map();
  for (const p of polys) {
    if (p.length < 3) continue;
    const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]);
    for (let cx = Math.floor(Math.min(...xs) / GRID); cx <= Math.floor(Math.max(...xs) / GRID); cx++)
      for (let cz = Math.floor(Math.min(...zs) / GRID); cz <= Math.floor(Math.max(...zs) / GRID); cz++) {
        const k = `${cx},${cz}`;
        (g.get(k) ?? g.set(k, []).get(k)!).push(p);
      }
  }
  return g;
}

export const inPolyGrid = (g: PolyGrid, x: number, z: number): boolean =>
  (g.get(`${Math.floor(x / GRID)},${Math.floor(z / GRID)}`) ?? []).some((p) => pointInPolygon(x, z, p));
