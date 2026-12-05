// Lidar trees plus OSM benches -> public/world/trees.json (local meters). Run: npm run build:trees
// shortcut: OSM natural=tree points are ignored (lidar already covers them), add them if lidar misses street trees.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { toLocal } from "../../shared/coords";

interface OsmNode { type: string; lat?: number; lon?: number; tags?: Record<string, string> }
export interface BenchOut { x: number; z: number; yaw: number }
interface TreePoint { x: number; z: number; height: number; crownRadius: number }

const MAYFIELD_TREE_PLACEMENTS = new Map([
  ["-295.36,-927.71", { x: -294.86, z: -929.21 }],
  ["-309.36,-933.71", { x: -308.36, z: -934.71 }],
]);

export function fitMayfieldTrees(trees: readonly TreePoint[]): TreePoint[] {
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
  const trees = fitMayfieldTrees(JSON.parse(readFileSync("data/lidar/out/trees.json", "utf8")).trees as TreePoint[]);
  const benches = osmToBenches(JSON.parse(readFileSync("data/osm/campus.json", "utf8")).elements);
  mkdirSync("public/world", { recursive: true });
  writeFileSync("public/world/trees.json", JSON.stringify({ trees, benches }));
  console.log(`${trees.length} trees, ${benches.length} benches written`);
}
