// Fetch the wider area around campus (Centennial Park, Midtown, a bit of downtown) once from Overpass for the full map's backdrop.
// Run: npx tsx tools/fetch/mapContext.ts   (delete data/osm/context.json to refetch). Then: npx tsx tools/build/mapContext.ts
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

import { CONTEXT_BBOX } from "./contextBox";
const OUT = "data/osm/context.json";
const b = `${CONTEXT_BBOX.s},${CONTEXT_BBOX.w},${CONTEXT_BBOX.n},${CONTEXT_BBOX.e}`;
const query = `[out:json][timeout:240];
(
  way["building"](${b});
  way["highway"~"^(motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|residential|unclassified)$"](${b});
  way["leisure"~"^(park|golf_course|pitch|garden|nature_reserve)$"](${b});
  way["landuse"~"^(grass|forest|recreation_ground|meadow|cemetery)$"](${b});
  way["natural"~"^(water|wood)$"](${b});
  way["waterway"~"^(river|riverbank)$"](${b});
  way["railway"="rail"](${b});
  node["place"~"^(suburb|neighbourhood|quarter)$"](${b});
);
out geom;`;

if (existsSync(OUT)) console.log(`${OUT} exists, delete it to refetch`);
else {
  mkdirSync("data/osm", { recursive: true });
  let body = "";
  for (let attempt = 1; ; attempt++) { // the public server is often at capacity: back off and retry
    const res = await fetch(process.env.OVERPASS_URL ?? "https://overpass-api.de/api/interpreter", { method: "POST", body: new URLSearchParams({ data: query }), headers: { "User-Agent": "campus-game-dev/0.1" } });
    if (res.ok) { body = await res.text(); break; }
    const why = (await res.text()).slice(0, 120);
    if (attempt >= 8) throw new Error(`Overpass ${res.status}: ${why}`);
    console.log(`Overpass ${res.status}, retry ${attempt} in ${attempt * 30}s`);
    await new Promise((r) => setTimeout(r, attempt * 30000));
  }
  JSON.parse(body); // some mirrors return an HTML error with status 200, never cache that
  writeFileSync(OUT, body);
  console.log(`wrote ${OUT}, ${(body.length / 1e6).toFixed(1)} MB`);
}
