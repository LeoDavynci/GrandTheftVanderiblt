import type { Massing } from "./buildingSpecs";
import { areaway, IRON, sash, sill, westSideRowHouse, withParts } from "./westSideRowKit";

// Cumberland House, way/544662560, one of the West Side Row cottages (shared/westSideRowKit.ts). Grid 59.2 from the OSM footprint;
// the small OSM bump on the front is not drawn as wall. The old rough lidar entry in campusFitsWest.ts (with its rejected 66 m return)
// is replaced by this fit. References: data/reference/cumberland-house (Street View NE and W, Mar 2026). Base -1.05 m world; the
// front sits on a raised terrace (baked ground 0.5 to 1.1 m over the base by the wall) behind a warm tan concrete retaining wall, lawn
// below at -0.4 to 0 m; the rear stone basement shows about 1.2 m. Estimates: floor 1.3 m, terrace 3.95 m deep; sv-northeast shows the
// wall and railing running at least 6 m past the SE corner, so the terrace spans w -56.5 to -37.5, with stairs down at both ends.
const FRONT = -210.55, REAR = -222.27, NW = -55.9, SE = -45.45, FLOOR = 1.3, C = (NW + SE) / 2;
const EDGE = -206.6, W0 = -56.5, W1 = -37.5;

// Rear: a small middle sash on each floor between the two large ones (sv-west), and two basement areaways.
const middle = [sash(REAR, C, "u", true, FLOOR + 0.9, 1.4, 0.6), sash(REAR, C, "u", true, FLOOR + 3.9, 1.4, 0.6)];
const wells = [areaway([REAR - 1.2, REAR], [-54.7, -52.7], 0.2), areaway([REAR - 1.2, REAR], [-48.7, -46.7], 0.4)];

export const CUMBERLAND_HOUSE: Massing = withParts(
  westSideRowHouse({ grid: 59.2, u: [REAR, FRONT], w: [NW, SE], floor: FLOOR, doors: "mixed", stairs: { nw: 0.6, se: 0.85 }, basement: true }),
  {
    featureWindows: middle,
    slabs: [
      { u: [FRONT, EDGE], w: [W0, W1], y0: 0, h: FLOOR, tone: "patio", facadeGrade: true, foundation: true },
      // Warm tan concrete retaining wall along the terrace front, a little above the terrace.
      { u: [EDGE, EDGE + 0.3], w: [W0, W1], y0: 0, h: FLOOR + 0.1, tone: "limestone", foundation: true },
      ...middle.map(sill),
      ...wells.flatMap((x) => x.slabs ?? []),
      // Grey meter boxes and a white banner near the NW rear corner (sv-west).
      { u: [REAR - 0.3, REAR], w: [-55.4, -54.4], h: 1.2, onGround: true, rise: 0.3, tone: "recUnit" },
      { u: [REAR - 0.03, REAR], w: [-55.5, -54.5], y0: FLOOR + 1.0, h: 2.0, tone: "white" },
      // Red sign on two posts on the front lawn (sv-northeast).
      { u: [-201.55, -201.45], w: [-47.0, -46.9], h: 1.0, onGround: true, tone: "divinityDark" },
      { u: [-201.55, -201.45], w: [-46.1, -46.0], h: 1.0, onGround: true, tone: "divinityDark" },
      { u: [-201.6, -201.5], w: [-47.1, -45.9], h: 0.6, onGround: true, rise: 0.4, tone: "garlandCoral" },
    ],
    // Ivy on the bank below the retaining wall (sv-northeast).
    pavements: [{ points: [[-206.3, W0 + 1.0], [-204.0, W0 + 1.0], [-204.0, W1 - 2.0], [-206.3, W1 - 2.0]], tone: "ivy" }],
    fences: [
      { points: [[EDGE + 0.15, W0 + 1.7], [EDGE + 0.15, W1 - 1.7]], y: FLOOR + 0.1, height: 1.0, pitch: 0.14, tone: IRON },
      ...wells.flatMap((x) => x.fences ?? []),
      // Black picket fence round the NW side yard, 4 m off the wall, with a gate gap at the rear (sv-west).
      { points: [[-211.5, NW - 4.0], [REAR - 0.6, NW - 4.0], [REAR - 0.6, NW - 2.6]], height: 1.3, pitch: 0.14, tone: IRON },
    ],
    // Iron rail along the outer edge of the rear campus walk (sv-west).
    groundRails: [[[-225.6, -62.0], [-225.6, -54.0]]],
    // Stairs off both ends of the terrace, plain treads with iron rails (sv-northeast shows the SE one beside the retaining wall).
    stairs: [
      { u: -208.6, w: W1 - 2.0, axis: "w", width: 1.4, minW: 1.4, y0: 0, rise: FLOOR, light: true, rails: true, bare: true },
      { u: -208.6, w: W0 + 2.0, axis: "w", flip: true, width: 1.4, minW: 1.4, y0: 0, rise: FLOOR, light: true, rails: true, bare: true },
    ],
  },
);
