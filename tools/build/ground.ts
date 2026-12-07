// GIS planting areas (data/gis/, gitignored) -> public/world/ground.json. Run: npm run build:ground
// Lawns and ivy are not exported: the terrain is already green there.
import { readFileSync, writeFileSync } from "node:fs";
import { toLocal } from "../../shared/coords";
import { inPlayZone } from "../../shared/playZone";
import { CONFIG } from "../../src/core/config";
import { roundRing, type GroundArea } from "../../src/world/groundCover";

type Ring = [number, number][];
interface Feature {
  geometry: { type: "Polygon"; coordinates: Ring[] } | { type: "MultiPolygon"; coordinates: Ring[][] } | null;
  properties: { SURFTYPE: string | null; FEATURETYPE: string | null };
}

const KINDS: Record<string, string> = { Mulch: "mulch", Planter: "mulch", Rock: "rock", Gravel: "gravel", Dirt: "dirt", Sand: "sand", "Sports Turf": "turf" };

const data = JSON.parse(readFileSync("data/gis/vanderbilt_campus_geodata.json", "utf8")) as Record<string, { features: Feature[] }>;
const out: GroundArea[] = [];
// Beds that no longer fit a hand built feature: any area wholly inside one of these grid boxes is left out.
const removed = (ring: Ring) => CONFIG.ground.cover.removed.some(({ grid, u, w }) => ring.every(([x, z]) => {
  const s = Math.sin((grid * Math.PI) / 180), c = Math.cos((grid * Math.PI) / 180), pu = x * s + z * c, pw = x * c - z * s;
  return pu >= u[0] && pu <= u[1] && pw >= w[0] && pw <= w[1];
}));
for (const layer of ["ground_cover", "other_landscape"]) for (const { geometry: g, properties } of data[layer]!.features) {
  const kind = KINDS[properties.SURFTYPE ?? ""];
  if (!kind || !g) continue;
  for (const polygon of g.type === "Polygon" ? [g.coordinates] : g.coordinates) {
    const rings = polygon.map((ring) => ring.slice(0, -1).map(([lon, lat]): [number, number] => {
      const p = toLocal({ lat, lon });
      return [+p.x.toFixed(2), +p.z.toFixed(2)];
    }));
    // The source traces curves every few millimeters, so thin the points.
    const thin = rings.map((r) => r.filter((p, i) => i === 0 || Math.hypot(p[0] - r[i - 1]![0], p[1] - r[i - 1]![1]) > 0.01)
      .reduce<Ring>((a, p) => { const q = a.at(-1); if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.9) a.push(p); return a; }, [])).filter((r) => r.length >= 3);
    if (!thin[0]?.some(([x, z]) => inPlayZone(x, z)) || removed(thin[0])) continue;
    const { step, reach } = CONFIG.ground.cover.round;
    const shaped = CONFIG.ground.cover.soft.includes(kind) ? thin.map((r) => roundRing(r, step, reach)) : thin;
    // Tree rings stay bare mulch around the trunk, every other mulch bed gets shrubs.
    out.push({ kind, rings: shaped, ...(kind === "mulch" && properties.FEATURETYPE !== "Circular Tree Bed" ? { planted: true as const } : {}) });
  }
}
writeFileSync("public/world/ground.json", JSON.stringify(out));
console.log(`${out.length} ground areas written`);
