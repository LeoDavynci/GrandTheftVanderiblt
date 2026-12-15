// Shape of public/world/map-context.json: the wider area around campus, drawn faded behind the full map. Coordinates are whole meters from the origin, flat [x, z, x, z, ...].
export interface MapContextJson {
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number }; // the box that was fetched
  buildings: number[][];
  roads: { k: number; p: number[] }[]; // k: 0 street, 1 collector, 2 main road, 3 highway
  parks: number[][];
  water: number[][]; // closed ones are filled, open ones (creeks) are stroked
  rails: number[][];
  labels: { name: string; x: number; z: number; kind: "park" | "area" }[];
}
