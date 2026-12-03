import { pointInPolygon } from "./streetProps";

type Pt = readonly [number, number];

function distToSegment(px: number, pz: number, a: Pt, b: Pt): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / l2));
  return Math.hypot(px - (a[0] + dx * t), pz - (a[1] + dz * t));
}

/** Pure: meters from a point to a footprint outline, negative when inside it. */
export function signedDistToFootprint(x: number, z: number, f: readonly Pt[]): number {
  let d = Infinity;
  for (let i = 0, j = f.length - 1; i < f.length; j = i++) d = Math.min(d, distToSegment(x, z, f[j]!, f[i]!));
  return pointInPolygon(x, z, f) ? -d : d;
}

/** Pure: true when a tree's crown (radius scaled by crownFrac) would overlap any footprint. Boxes speed up the common miss. */
export function treeHitsBuilding(x: number, z: number, crownRadius: number, footprints: readonly (readonly Pt[])[], crownFrac: number): boolean {
  const r = crownRadius * crownFrac;
  for (const f of footprints) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [px, pz] of f) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); z0 = Math.min(z0, pz); z1 = Math.max(z1, pz); }
    if (x < x0 - r || x > x1 + r || z < z0 - r || z > z1 + r) continue;
    if (signedDistToFootprint(x, z, f) < r) return true;
  }
  return false;
}
