import { gridPoint } from "../../shared/grid";

type Pt = [number, number];
const rand = (u: number, w: number): Pt => gridPoint(58.8, u, w).map((v) => +v.toFixed(2)) as Pt;

// OSM puts a three-way junction on Rand's corner steps. The floor plan and photo 0622 put it on the lower
// paving, with the walk continuing up the steps between the building and the planter wall.
const JUNCTION = rand(-97.4, 136.3);
const BELOW_STEPS = rand(-97.9, 133.6);
const WALKWAY = [rand(-98, 190), rand(-97.95, 184), rand(-97.95, 138)];
const RAND_WALKS = new Set(["way/259811255", "way/259811256", "way/259811261"]);

// Buttrick Hall west walk: OSM runs it straight down the face over the sunken areaway. The user's photos (user-west-walk-night,
// user-areaway-fence-night) show it against the wall to the south, then curving west round the areaway fence with a planting
// bed between, and back to the junction at the north west corner.
const buttrick = (u: number, w: number): Pt => gridPoint(5.7, u, w).map((v) => +v.toFixed(2)) as Pt;
const BUTTRICK_WEST = "way/1052259456";
const BUTTRICK_ENDS = [buttrick(-238.9, 25.8), buttrick(-285.8, 30.8)] as const;
const BUTTRICK_ROUTE = [[-239.6, 26.7], [-241.5, 27.1], [-257.0, 27.1], [-259.2, 27.9], [-260.8, 30.0], [-262.6, 31.2], [-266.5, 31.4]]
  .map(([u, w]) => buttrick(u!, w!));

function correctButtrick(points: Pt[]): Pt[] {
  const near = (p: Pt, q: Pt): boolean => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.5;
  const a = points.findIndex((p) => near(p, BUTTRICK_ENDS[0])), b = points.findIndex((p) => near(p, BUTTRICK_ENDS[1]));
  if (a < 0 || b <= a) return points; // OSM changed: leave it alone rather than guess
  return [...points.slice(0, a + 1), ...BUTTRICK_ROUTE, ...points.slice(b)];
}

export function correctPath(id: string, points: Pt[]): Pt[] {
  if (id === BUTTRICK_WEST) return correctButtrick(points);
  if (!RAND_WALKS.has(id)) return points;
  return points.flatMap((p): Pt[] => {
    if (Math.hypot(p[0] - JUNCTION[0], p[1] - JUNCTION[1]) > 0.5) return [p];
    return id === "way/259811255" ? [...WALKWAY, BELOW_STEPS] : [BELOW_STEPS];
  });
}
