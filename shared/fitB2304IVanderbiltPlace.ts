import type { Massing } from "./buildingSpecs";
import { acUnit, westSideRowHouse, withParts } from "./westSideRowKit";

// 2304I Vanderbilt Place, way/544662563, one of the West Side Row cottages (shared/westSideRowKit.ts). Grid 60.2 from the OSM
// footprint. References: data/reference/vanderbilt-place-2304i (Street View NE head-on, SE and W, Mar 2026). Base -2.80 m world;
// front walk about 0.5 m over the base, the ground falls about 1 m just past the NW wall. Stone front steps with iron handrails, no
// deck, cream glazed doors, a deeper (scalloped in the photo, drawn plain) rake. The stair and balcony are seen only on the NW side.
// Estimates: floor 1.5 m (six risers over the walk and about 1 m of stone base in sv-northeast), steps 3.2 m wide.
// The tall brick wall NW of the house (sv-southeast) stands beyond the campus walk at w -85.6, on the lip where the ground drops
// to the sunken lane; it is not part of the Rothschild fit. Its height (2.2 m over the walk) and run are estimates.
const FRONT = -212.11, REAR = -223.73, NW = -81.37, SE = -70.56, FLOOR = 1.5, C = (NW + SE) / 2;

export const B_2304I_VANDERBILT_PLACE: Massing = withParts(
  westSideRowHouse({ grid: 60.2, u: [REAR, FRONT], w: [NW, SE], floor: FLOOR, doors: "cream", stairs: { nw: -0.2 }, rake: 0.38, basement: true }),
  {
    // The flight's 2 m landing starts 1.3 m inside the wall so only a 0.7 m top step shows, as in the photo.
    stairs: [{ u: FRONT - 1.3, w: C, width: 3.2, minW: 3.2, y0: 0, rise: FLOOR, risers: 8, light: true, rails: true, bare: true }],
    // Paved walk 3 m wide from the foot of the steps to the campus sidewalk.
    walks: [{ points: [[-209.4, C], [-196.6, C]], width: 3.0 }],
    slabs: [
      // Three condensers in a row along the rear, a refrigerant pipe up the wall (sv-west).
      acUnit(REAR - 0.8, -80.2), acUnit(REAR - 0.8, -77.4), acUnit(REAR - 0.8, -76.3),
      { u: [REAR - 0.1, REAR], w: [-79.2, -79.1], y0: 0.3, h: 2.6, tone: "recUnit" },
      // Red hydrant standpipe off the SE side near the front (sv-southeast).
      { u: [-213.6, -213.45], w: [-69.35, -69.2], h: 0.9, onGround: true, tone: "garlandCoral" },
      // Brick wall with a stone coping beyond the walk to the NW (sv-southeast).
      { u: [-225.5, -200.5], w: [-87.3, -86.9], y0: -3.4, h: 4.0, brick: true, cap: true },
    ],
  },
);
