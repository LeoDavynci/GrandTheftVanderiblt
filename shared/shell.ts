// Placeholder shell for a building the lidar predates (OSM outline only, no roof returns): a ring of rooms around a courtyard.
// shortcut: shrinks the ring toward its centroid, fine for the convex-ish outlines this is used on; use a true inward offset if a concave one shows up.
export const SHELL = { depth: 14, height: 19, minArea: 2000, minOpeningYear: 2022 } as const;

type Ring = [number, number][];
const area = (r: Ring): number => Math.abs(r.reduce((s, [x, z], i) => { const [x2, z2] = r[(i + 1) % r.length]!; return s + (x * z2 - x2 * z); }, 0)) / 2;

/** Courtyard hole for a solid outline, or null when the outline is too thin to hold one. Wound opposite to the input. */
export function courtyard(ring: Ring, depth: number = SHELL.depth): Ring | null {
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cz = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  const r = Math.sqrt(area(ring) / Math.PI); // radius of the circle with the same area
  const k = 1 - depth / r;
  if (k < 0.25) return null;
  return ring.map(([x, z]) => [+(cx + (x - cx) * k).toFixed(2), +(cz + (z - cz) * k).toFixed(2)] as [number, number]).reverse();
}

export const needsShell = (openingYear: number, footprintArea: number): boolean => openingYear >= SHELL.minOpeningYear && footprintArea >= SHELL.minArea;
