import type { Massing } from "./buildingSpecs";
import { gridPoint } from "./grid";

// OSM traces Rand and Sarratt 3.9 m east of the 2026 county orthophoto, while the paths around them agree with it.
// The offset is in the 58.8 degree campus grid. The building floor plan confirms it to about 0.1 m at the east stair.
const CAMPUS_GRID = 58.8;
export const RAND_SHIFT = { u: -3.4, w: -2 } as const;
const [dx, dz] = gridPoint(CAMPUS_GRID, RAND_SHIFT.u, RAND_SHIFT.w);

/** Corrections in local meters for OSM outlines, keyed by building id. */
export const FOOTPRINT_SHIFT: Readonly<Record<string, readonly [number, number]>> = {
  "way/1465205768": [dx, dz],
  "way/1465205624": [dx, dz],
};

const add = (value: unknown, d: number): unknown =>
  typeof value === "number" ? value + d : Array.isArray(value) ? value.map((v) => add(v, d)) : value;
const addPoint = (p: unknown): unknown =>
  Array.isArray(p) ? p.map((v, i) => (i < 2 ? add(v, i ? RAND_SHIFT.w : RAND_SHIFT.u) : v)) : p;

function moved(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(moved);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([key, v]) => {
    if (key === "u") return [key, add(v, RAND_SHIFT.u)];
    if (key === "w") return [key, add(v, RAND_SHIFT.w)];
    if (key === "points" && Array.isArray(v)) return [key, v.map(addPoint)];
    if (key === "from" || key === "to") return [key, addPoint(v)];
    return [key, moved(v)];
  }));
}

/** Moves massing parts authored against the OSM outline onto the surveyed position. */
export const onSurvey = <T extends Partial<Massing>>(parts: T): T => moved(parts) as T;
