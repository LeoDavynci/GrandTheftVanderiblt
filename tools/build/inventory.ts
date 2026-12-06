// Merge the campus GIS tree inventory with LiDAR detections. Pure, see trees.ts for file IO.
import { CONFIG } from "../../src/core/config";

export interface TreeOut { x: number; z: number; height: number; crownRadius: number; genus?: string }
export interface InventoryTree { x: number; z: number; dbh: number; genus?: string; gone: boolean }

export const isGone = (condition: string | null, status: string | null) =>
  /removed|dead/i.test(condition ?? "") || /remov|dead/i.test(status ?? "");

/** `fixed` are hand-fitted trees: never moved, replaced or dropped. */
export function mergeInventory(lidar: readonly TreeOut[], inventory: readonly InventoryTree[], fixed: ReadonlySet<TreeOut> = new Set()): TreeOut[] {
  const C = CONFIG.trees.inventory;
  const near = (a: { x: number; z: number }, b: { x: number; z: number }, r: number) => Math.hypot(a.x - b.x, a.z - b.z) < r;
  const standing = inventory.filter((t, i) =>
    !t.gone && ![...fixed].some((f) => near(f, t, C.matchRadius)) &&
    !inventory.slice(0, i).some((o) => !o.gone && near(o, t, C.duplicateRadius)));
  const est = (dbh: number) => ({
    height: Math.min(C.height.max, C.height.base + C.height.perInch * dbh),
    crownRadius: Math.min(C.crown.max, C.crown.base + C.crown.perInch * dbh),
  });

  // Closest pairs first, each side used once, so a small tree under an oak cannot take the oak's size twice.
  const pairs: [number, number, number][] = [];
  standing.forEach((t, i) => lidar.forEach((l, j) => {
    if (fixed.has(l) || !near(t, l, C.matchRadius) || (t.dbh > 0 && l.height > est(t.dbh).height * C.maxHeightRatio)) return;
    pairs.push([Math.hypot(t.x - l.x, t.z - l.z), i, j]);
  }));
  pairs.sort((a, b) => a[0] - b[0]);
  const match = new Map<number, number>(), used = new Set<number>();
  for (const [, i, j] of pairs) {
    if (match.has(i) || used.has(j)) continue;
    match.set(i, j); used.add(j);
  }

  const placed = standing.map((t, i): TreeOut => {
    const l = match.has(i) ? lidar[match.get(i)!]! : est(t.dbh);
    return { x: +t.x.toFixed(2), z: +t.z.toFixed(2), height: +l.height.toFixed(1), crownRadius: +l.crownRadius.toFixed(1), ...(t.genus ? { genus: t.genus } : {}) };
  });
  const gone = inventory.filter((t) => t.gone);
  // One big crown gives several LiDAR peaks, so drop leftovers under any placed crown, and ones at removed trees.
  const rest = lidar.filter((l, j) => fixed.has(l) || (!used.has(j) &&
    !placed.some((p) => near(p, l, p.crownRadius)) && !gone.some((g) => near(g, l, C.duplicateRadius * 2))));
  return [...rest, ...placed];
}
