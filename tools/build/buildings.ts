// OSM buildings -> public/world/buildings.json (local meters, counter-clockwise footprints).
// Run: npm run build:world. Heights come from OSM tags, else lidar estimate if present, else 3 floors at 3.5 m.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { toLocal } from "../../shared/coords";

export interface BuildingOut { id: string; name?: string; footprint: [number, number][]; height: number }
interface OsmWay { type: string; id: number; tags?: Record<string, string>; geometry?: { lat: number; lon: number }[] }

const area2 = (p: [number, number][]) => p.reduce((s, [x, z], i) => { const [x2, z2] = p[(i + 1) % p.length]!; return s + (x * z2 - x2 * z); }, 0);

export function osmToBuildings(els: OsmWay[], lidar: Record<string, number> = {}): BuildingOut[] {
  const out: BuildingOut[] = [];
  for (const e of els) {
    if (e.type !== "way" || !e.tags?.building || !e.geometry || e.geometry.length < 4) continue;
    let fp = e.geometry.slice(0, -1).map((g) => { const p = toLocal(g); return [+p.x.toFixed(2), +p.z.toFixed(2)] as [number, number]; });
    if (area2(fp) < 0) fp = fp.reverse(); // enforce counter-clockwise
    const id = `way/${e.id}`;
    const tagH = parseFloat(e.tags.height ?? "");
    const levels = parseFloat(e.tags["building:levels"] ?? "");
    const height = Number.isFinite(tagH) ? tagH : Number.isFinite(levels) ? levels * 3.5 : (lidar[id] ?? 10.5);
    out.push({ id, name: e.tags.name, footprint: fp, height: +height.toFixed(1) });
  }
  return out;
}

if (process.argv[1]?.endsWith("buildings.ts")) {
  const els = JSON.parse(readFileSync("data/osm/campus.json", "utf8")).elements as OsmWay[];
  const hp = "data/lidar/out/building-heights.json";
  const lidar = existsSync(hp) ? (JSON.parse(readFileSync(hp, "utf8")).heights as Record<string, number>) : {};
  const b = osmToBuildings(els, lidar);
  mkdirSync("public/world", { recursive: true });
  writeFileSync("public/world/buildings.json", JSON.stringify(b));
  console.log(`${b.length} buildings written (${Object.keys(lidar).length ? "with" : "without"} lidar heights)`);
}
