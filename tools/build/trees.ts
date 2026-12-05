// Lidar trees plus OSM benches -> public/world/trees.json (local meters). Run: npm run build:trees
// shortcut: OSM natural=tree points are ignored (lidar already covers them), add them if lidar misses street trees.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { toLocal } from "../../shared/coords";
import { gridPoint } from "../../shared/grid";
import { KISSAM_FRONT_BENCHES, KISSAM_FRONT_PAVING, KISSAM_GRID, inKissamFront } from "../../shared/kissamFrontFit";
import { pavementLift } from "../../src/world/buildingPaving";

interface OsmNode { type: string; lat?: number; lon?: number; tags?: Record<string, string> }
interface TreeOut { x: number; z: number; height: number; crownRadius: number }
export interface BenchOut { x: number; z: number; yaw: number; lift?: number }

// Fit the LiDAR detections to the planted strip at Kissam and the beds beside Moore's entry.
const warrenMoorePlantings = new Map<string, TreeOut>([
  ["84.64,98.29", { x: 89.51, z: 102.38, height: 3.2, crownRadius: 1.05 }],
  ["54.64,129.29", { x: 52.65, z: 126.87, height: 5, crownRadius: 2.4 }],
  ["59.64,131.29", { x: 51.82, z: 123.61, height: 6, crownRadius: 2.5 }],
  ["58.64,133.29", { x: 59.3, z: 132.78, height: 5.7, crownRadius: 2.55 }],
]);

const MAYFIELD_TREE_PLACEMENTS = new Map([
  ["-295.36,-927.71", { x: -294.86, z: -929.21 }],
  ["-309.36,-933.71", { x: -308.36, z: -934.71 }],
]);

export function fitMayfieldTrees(trees: readonly TreeOut[]): TreeOut[] {
  return trees.map((tree) => {
    // Shift the modeled trunks from the brick walk into the adjacent planting strips.
    const position = MAYFIELD_TREE_PLACEMENTS.get(`${tree.x},${tree.z}`);
    return position ? { ...tree, ...position } : tree;
  });
}

export function osmToBenches(els: OsmNode[]): BenchOut[] {
  const out: BenchOut[] = [];
  for (const e of els) {
    if (e.type !== "node" || e.tags?.amenity !== "bench" || e.lat === undefined || e.lon === undefined) continue;
    const p = toLocal({ lat: e.lat, lon: e.lon });
    const dir = parseFloat(e.tags.direction ?? ""); // compass degrees, bench faces this way; model faces +z (north)
    out.push({ x: +p.x.toFixed(2), z: +p.z.toFixed(2), yaw: Number.isFinite(dir) ? +((dir * Math.PI) / 180).toFixed(3) : 0 });
  }
  return out;
}

if (process.argv[1]?.endsWith("trees.ts")) {
  const { trees: raw } = JSON.parse(readFileSync("data/lidar/out/trees.json", "utf8")) as { trees: TreeOut[] };
  const trees = fitMayfieldTrees(raw.map((tree) => warrenMoorePlantings.get(`${tree.x},${tree.z}`) ?? tree));
  const benches = osmToBenches(JSON.parse(readFileSync("data/osm/campus.json", "utf8")).elements).filter(({ x, z }) => !inKissamFront(x, z));
  const lift = pavementLift(KISSAM_FRONT_PAVING[0]!);
  for (const bench of KISSAM_FRONT_BENCHES) {
    const [x, z] = gridPoint(KISSAM_GRID, bench.u, bench.w);
    benches.push({ x: +x.toFixed(2), z: +z.toFixed(2), yaw: +(bench.yaw * Math.PI / 180).toFixed(3), lift });
  }
  mkdirSync("public/world", { recursive: true });
  writeFileSync("public/world/trees.json", JSON.stringify({ trees, benches }));
  console.log(`${trees.length} trees, ${benches.length} benches written`);
}
