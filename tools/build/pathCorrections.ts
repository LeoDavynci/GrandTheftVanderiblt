import { gridPoint } from "../../shared/grid";

type Pt = [number, number];
const rand = (u: number, w: number): Pt => gridPoint(58.8, u, w).map((v) => +v.toFixed(2)) as Pt;

// OSM puts a three-way junction on Rand's corner steps. The floor plan and photo 0622 put it on the lower
// paving, with the walk continuing up the steps between the building and the planter wall.
const JUNCTION = rand(-97.4, 136.3);
const BELOW_STEPS = rand(-97.9, 133.6);
const WALKWAY = [rand(-98, 190), rand(-97.95, 184), rand(-97.95, 138)];
const RAND_WALKS = new Set(["way/259811255", "way/259811256", "way/259811261"]);

export function correctPath(id: string, points: Pt[]): Pt[] {
  if (!RAND_WALKS.has(id)) return points;
  return points.flatMap((p): Pt[] => {
    if (Math.hypot(p[0] - JUNCTION[0], p[1] - JUNCTION[1]) > 0.5) return [p];
    return id === "way/259811255" ? [...WALKWAY, BELOW_STEPS] : [BELOW_STEPS];
  });
}
