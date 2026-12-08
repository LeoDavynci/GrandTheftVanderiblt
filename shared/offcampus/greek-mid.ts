import type { FeatureWindow, FittedDoor, Override, Slab } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row middle block on Kensington Promenade (data/reference/greek-mid). Each house keeps its own lidar grid:
// +u runs ENE, +w runs SSE. Plans follow the OSM rings, heights the raw lidar grid (0.5 m cells, heights above base).
// Street View inside the block is Feb 2017 only, before ZTA and NPHC were built (2019), so those two come from
// Google Earth 3D (Oct 2025) and lidar. Letters, crests and signs are left off.

const house = (o: Partial<Override>): Override => ({
  family: "F7", recipe: "greek-mid", wall: "brick_rect", trim: "white_column", roof: "flat", parapet: false, parts: [],
  confidence: "medium", needsPhoto: false, ...o,
});

const glazedDoor = (u: number, w: number, width: number, height: number, extra: Partial<FittedDoor> = {}): FittedDoor =>
  ({ u, w, y: 0, width, height, axis: "w", glazed: true, ...extra });

// Pi Beta Phi: two-storey red brick box with a flat roof (lidar 9.9 m over the whole plan) and a full-height white
// portico of six columns on the SSE front (the 3 m lidar bump at w -21..-18). A short north bay at the rear.
// Low brick planter walls flank the front walk (2017 Street View). The front is mostly under trees in Earth 3D.
const PI_BETA_PHI = house({
  levels: 2, floorHeight: 4.6,
  massing: {
    grid: 59.3, baseH: 0.5, // low stone water table, brick above (default plinth is 3 m)
    volumes: [
      { u: [-393.9, -378.6], w: [-39.8, -20.7], eave: 9.9, roof: "flat", roofColor: "membrane" },
      { u: [-390.9, -384.3], w: [-44.6, -39.8], eave: 9.9, roof: "flat", roofColor: "membrane" },
    ],
    porticos: [{ u: -384.4, w: -20.7, axis: "w", width: 8.4, depth: 2.8, base: 0.45, eave: 9.5, ridge: 0, columns: 6, cornice: true }],
    slabs: [
      { u: [-388.6, -380.2], w: [-20.7, -17.9], h: 0.45, tone: "stone", foundation: true }, // porch deck
      { u: [-387.4, -381.4], w: [-17.9, -17.2], h: 0.22, tone: "stone" }, // bottom step
      { u: [-392.6, -389.0], w: [-17.6, -17.2], h: 0.9, brick: true, cap: true }, // planter wall west of the walk
      { u: [-379.8, -376.0], w: [-17.6, -17.2], h: 0.9, brick: true, cap: true }, // low wall east of the walk
    ],
    doors: [glazedDoor(-384.4, -20.7, 1.9, 2.6, { y: 0.45 })],
  },
});

// Sigma Nu: low two-storey brick block with a flat brown roof (lidar 6.8 m), chimney stack to 9.5 m near the east notch.
// South front: walled brick terrace before the recessed west part, white-framed glass band across the east half.
const SN_FACE = -21.5;
const SIGMA_NU = house({
  levels: 2, floorHeight: 3.3,
  massing: {
    grid: 58.8, baseH: 0.5, // low stone water table, brick above (default plinth is 3 m)
    volumes: [
      { u: [-424.6, -418.2], w: [-46.9, -23.5], eave: 6.8, roof: "flat", roofColor: "slate" },
      { u: [-418.2, -406.2], w: [-46.9, SN_FACE], eave: 6.8, roof: "flat", roofColor: "slate" },
      { u: [-406.2, -403.9], w: [-31.2, SN_FACE], eave: 6.8, roof: "flat", roofColor: "slate" },
    ],
    slabs: [
      { u: [-408.2, -406.4], w: [-32.0, -29.4], y0: 6.8, h: 2.7, brick: true }, // chimney stack (lidar 9.5 m)
      // terrace: low brick walls and a paved floor
      { u: [-423.6, -423.3], w: [-23.5, -17.2], h: 1.0, brick: true, cap: true },
      { u: [-414.6, -414.3], w: [-22.4, -17.2], h: 1.0, brick: true, cap: true },
      { u: [-423.6, -419.6], w: [-17.5, -17.2], h: 1.0, brick: true, cap: true },
      { u: [-418.0, -414.3], w: [-17.5, -17.2], h: 1.0, brick: true, cap: true },
      { u: [-423.3, -414.6], w: [-23.5, -17.5], h: 0.12, tone: "paving" },
      // glass band, upper storey east half, white frames
      { u: [-413.2, -404.6], w: [SN_FACE, SN_FACE + 0.06], y0: 3.6, h: 2.0, tone: "glass" },
      { u: [-413.4, -404.4], w: [SN_FACE, SN_FACE + 0.1], y0: 3.45, h: 0.15, tone: "white" },
      { u: [-413.4, -404.4], w: [SN_FACE, SN_FACE + 0.1], y0: 5.6, h: 0.15, tone: "white" },
      ...[-413.3, -411.2, -409.0, -406.8, -404.5].map((u): Slab => ({ u: [u - 0.08, u + 0.08], w: [SN_FACE, SN_FACE + 0.1], y0: 3.6, h: 2.0, tone: "white" })),
    ],
    doors: [glazedDoor(-416.2, SN_FACE, 1.8, 2.5)],
  },
});

// Zeta Tau Alpha (2019): red brick, two storeys. Main block with a gable roof running SSE, an octagonal bay with an
// eight-sided hip at the NW corner, a white two-storey porch (balcony on a one-storey colonnade) on the promenade
// front beside it, a short west wing with a gable across, a courtyard notch, and a one-storey south wing with a white
// flat roof and four arched openings. Lidar ridges 9 to 9.9 m, porch roof 4 m, south wing 4 to 5 m.
const ZTA_FRONT = 22.5;
const ZTA_SOUTH = 53.9;
const ZETA_TAU_ALPHA = house({
  levels: 2, floorHeight: 3.6,
  massing: {
    grid: 59.5, baseH: 0.5, // low stone water table, brick above (default plinth is 3 m)
    volumes: [
      { u: [-392.0, -381.7], w: [ZTA_FRONT, 48.0], eave: 7.2, roof: "gable", ridge: 2.6, ridgeAlong: "w", roofColor: "slate" },
      { u: [-399.6, -392.9], w: [20.4, 28.3], chamfer: 2.0, eave: 7.2, roof: "flat", roofColor: "slate" }, // octagonal bay
      { u: [-398.9, -393.6], w: [21.1, 27.6], y0: 7.2, eave: 7.3, roof: "hip", ridge: 2.1, roofColor: "slate" }, // its roof, square hip as a stand-in for the eight-sided one
      { u: [-396.4, -392.0], w: [25.5, 31.2], eave: 7.0, roof: "flat", roofColor: "slate" },
      { u: [-396.8, -392.0], w: [39.1, 46.6], eave: 7.0, roof: "gable", ridge: 1.8, ridgeAlong: "u", roofColor: "slate" },
      { u: [-396.1, -381.8], w: [46.6, ZTA_SOUTH], eave: 4.2, roof: "flat", roofColor: "membrane" },
    ],
    porticos: [{ u: -388.0, w: ZTA_FRONT, axis: "w", flip: true, width: 7.6, depth: 2.0, base: 0, eave: 3.9, ridge: 0, columns: 4, cornice: true }],
    slabs: [
      { u: [-396.1, -381.8], w: [ZTA_SOUTH, ZTA_SOUTH + 0.2], y0: 3.9, h: 0.3, tone: "white" }, // south wing white cornice
      { u: [-391.8, -384.2], w: [20.5, 20.65], y0: 3.9, h: 0.95, tone: "white" }, // balcony balustrade
      { u: [-391.8, -391.65], w: [20.5, ZTA_FRONT], y0: 3.9, h: 0.95, tone: "white" },
      { u: [-384.35, -384.2], w: [20.5, ZTA_FRONT], y0: 3.9, h: 0.95, tone: "white" },
    ],
    featureWindows: [
      ...[-393.6, -390.6, -387.6, -384.6].map((u): FeatureWindow => ({ u, w: ZTA_SOUTH, y: 0.5, width: 1.7, height: 2.6, arch: 0.45, axis: "w" })), // flat rise: feature arches are drawn pointed, the real ones are round
      { u: -386.9, w: 48.0, y: 7.6, width: 0.8, height: 0.9, axis: "w" }, // small window in the south gable
      { u: -386.9, w: ZTA_FRONT, y: 7.6, width: 1.0, height: 1.0, axis: "w", flip: true, round: true }, // round window in the front gable
    ],
    doors: [glazedDoor(-388.0, ZTA_FRONT, 1.8, 2.5, { flip: true })],
  },
});

// NPHC House (2019): three-storey red brick block with a hip roof (lidar eave 11.7 m, ridge 14.5 m), a cross gable over
// the centre of the promenade (NNW) front with an arched recessed entry, and a lower gabled rear wing to the SSE.
// A white balcony under a cross gable on the ENE side.
const NPHC_FRONT = 15.2; // NNW face on the promenade (Earth NW and W obliques show the gable bay and arched entry there)
const NPHC = house({
  levels: 3, floorHeight: 3.9,
  massing: {
    grid: 58.9, baseH: 0.5, // low stone water table, brick above (default plinth is 3 m)
    volumes: [
      { u: [-376.0, -360.5], w: [NPHC_FRONT, 38.1], eave: 11.7, roof: "hip", ridge: 2.8, ridgeAlong: "w", roofColor: "slate" },
      { u: [-369.0, -360.5], w: [38.1, 48.3], eave: 11.2, roof: "gable", ridge: 1.6, ridgeAlong: "w", roofColor: "slate" },
      { u: [-371.5, -364.9], w: [NPHC_FRONT - 0.4, 21.0], eave: 11.7, roof: "gable", ridge: 2.4, ridgeAlong: "w", roofColor: "slate" }, // front cross gable
      { u: [-365.5, -360.1], w: [23.5, 30.0], eave: 11.7, roof: "gable", ridge: 2.2, ridgeAlong: "u", roofColor: "slate" }, // rear cross gable
    ],
    slabs: [
      { u: [-360.1, -358.9], w: [24.2, 29.3], y0: 3.9, h: 0.15, tone: "white" }, // ENE balcony deck
      { u: [-359.0, -358.9], w: [24.2, 29.3], y0: 4.05, h: 1.0, tone: "white" },
    ],
    doors: [{ u: -368.2, w: NPHC_FRONT - 0.4, y: 0, width: 2.4, height: 3.2, axis: "w", flip: true, arch: 1.2, glazed: true }],
  },
});

export const GREEK_MID: Record<string, Override> = {
  "way/544597215": PI_BETA_PHI,
  "way/544597216": SIGMA_NU,
  "way/856050857": ZETA_TAU_ALPHA,
  "way/856050858": NPHC,
};
