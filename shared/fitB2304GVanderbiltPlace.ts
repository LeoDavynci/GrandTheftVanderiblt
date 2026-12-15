import type { Massing } from "./buildingSpecs";
import { acUnit, areaway, frontDeck, IRON, westSideRowHouse, withParts } from "./westSideRowKit";

// 2304G Vanderbilt Place, way/544662565, one of the West Side Row cottages (shared/westSideRowKit.ts). Grid 59.1 from the OSM
// footprint. References: data/reference/vanderbilt-place-2304g (Street View NE, SE and W, Mar 2026). Base -0.02 m world; front lawn
// 0 to 0.4 m over the base. Estimates: floor 1.1 m (five deck steps), deck 2.45 m deep running about 2.4 m past the NW corner,
// steps off its front just NW of the doors (2.2 m wide). The iron yard fence (sv-west) stands 2.75 m off the NW wall; its rear run
// keeps 1.3 m off the rear wall because the campus walk runs about 2.4 m behind it.
const FRONT = -210.35, REAR = -221.93, NW = -31.65, SE = -21.35, FLOOR = 1.1;

const deck = frontDeck([FRONT, -207.9], [-34.0, -22.3], FLOOR, [
  [[FRONT, -34.0], [-207.9, -34.0], [-207.9, -30.6]],
  [[-207.9, -28.4], [-207.9, -22.3], [FRONT, -22.3]],
]);
const wells = [areaway([REAR - 1.2, REAR], [-30.5, -28.5], 0.2), areaway([REAR - 1.2, REAR], [-24.5, -22.5], 0.53)];

export const B_2304G_VANDERBILT_PLACE: Massing = withParts(
  westSideRowHouse({ grid: 59.1, u: [REAR, FRONT], w: [NW, SE], floor: FLOOR, doors: "black", stairs: { nw: 0.05, se: 0.5 }, basement: true }),
  {
    ...deck,
    slabs: [
      ...deck.slabs ?? [], ...wells.flatMap((x) => x.slabs ?? []),
      // Two condensers by the SE rear corner and a red standpipe at the SE front corner (sv-southeast, sv-northeast).
      acUnit(-220.9, -20.4), acUnit(-219.8, -20.4),
      { u: [-209.95, -209.8], w: [-21.05, -20.9], h: 0.9, onGround: true, tone: "garlandCoral" },
    ],
    // Iron yard fence round the NW side yard and along the rear, with a 1.2 m gate opposite the NW side door.
    fences: [
      ...deck.fences ?? [], ...wells.flatMap((x) => x.fences ?? []),
      { points: [[-211.6, -34.4], [-217.25, -34.4]], height: 1.1, pitch: 0.14, tone: IRON },
      { points: [[-218.45, -34.4], [REAR - 1.3, -34.4], [REAR - 1.3, -30.7]], height: 1.1, pitch: 0.14, tone: IRON },
    ],
    stairs: [{ u: -209.9, w: -29.5, width: 2.2, minW: 2.2, y0: 0, rise: FLOOR, tone: "stripDeck", rails: true, bare: true }],
  },
);
