import type { Massing } from "./buildingSpecs";
import { acUnit, frontDeck, westSideRowHouse, withParts } from "./westSideRowKit";

// K.C. Potter Center, way/544662568, one of the West Side Row cottages (shared/westSideRowKit.ts). Grid 59.3 from the OSM footprint;
// the small OSM bump on the front is the deck footing and is not drawn as wall. References: data/reference/kc-potter-center
// (Street View NE and SE Mar 2026, W Dec 2007). Base 0.89 m world; front lawn 0.1 to 0.3 m over the base, SE side up to 0.6 m.
// Estimates: floor 0.95 m (deck about 0.8 m over the lawn in sv-northeast), deck 2.6 m deep, ramp to the SE about 7 m long.
// The paved patio between this house and the Cuninggim Center (both fit reports ask for it) is drawn here, about 6 by 8 m.
const FRONT = -210.2, NW = -6.27, SE = 4.3, FLOOR = 0.95, C = (NW + SE) / 2;

const deck = frontDeck([FRONT, -207.6], [-5.0, 3.2], FLOOR, [
  [[FRONT, -5.0], [-209.7, -5.0]],
  [[-208.1, -5.0], [-207.6, -5.0], [-207.6, 3.2]],
  [[FRONT, 3.2], [-209.2, 3.2]],
]);

export const K_C_POTTER_CENTER: Massing = withParts(
  westSideRowHouse({ grid: 59.3, u: [-221.75, FRONT], w: [NW, SE], floor: FLOOR, doors: "black", stairs: { nw: 0.0, se: 0.55 } }),
  {
    ...deck,
    slabs: [
      ...deck.slabs ?? [],
      // Small dark name plaque between the doors (sv-northeast).
      { u: [FRONT, FRONT + 0.03], w: [C - 0.22, C + 0.22], y0: FLOOR + 1.55, h: 0.15, tone: "divinityDark" },
      // Two condensers by the rear wall, toward the patio (sv-southeast).
      acUnit(-222.4, 1.4), acUnit(-222.4, 2.6),
    ],
    // Steps off the NW end of the deck, and the ramp running down the front toward the SE path.
    stairs: [{ u: -208.9, w: -3.0, axis: "w", flip: true, width: 1.5, minW: 1.5, y0: 0, rise: FLOOR, tone: "stripDeck", rails: true, bare: true }],
    ramps: [{ u: [-209.2, -207.8], w: [3.2, 10.0], y: [FLOOR, 0.55], axis: "w", rails: true, tone: "stripDeck", foundation: true }],
    // Patio off the SE side beside the ramp, two tables with chairs (sv-southeast; ground 0.7 to 1.0 m over the base there).
    pavements: [{ points: [[-218.0, 7.0], [-210.0, 7.0], [-210.0, 13.0], [-218.0, 13.0]], tone: "patio" }],
    patioTables: [{ u: -213.0, w: 9.5, y: 0.82, tone: "recUnit" }, { u: -216.0, w: 11.5, y: 0.95, tone: "recUnit" }],
  },
);
