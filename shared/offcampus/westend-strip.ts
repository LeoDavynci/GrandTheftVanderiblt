import type { Override, Slab, Volume } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// West End / Midtown restaurant strip along Division St between 20th and 19th Ave S, Nashville.
// References: data/reference/westend-strip (Street View Jan 2025). No Google Earth captures, so volumes and heights come
// from the lidar massing in public/world/lidar-massing.json. Sign bands are plain, no names or logos.
// Each massing uses its own lidar grid bearing, so u and w differ per building.

const post = (u: number, w: number, h: number, tone: Slab["tone"], size = 0.25): Slab => ({ u: [u - size / 2, u + size / 2], w: [w - size / 2, w + size / 2], h, tone });

// The Stillery (grid 43.4: u runs NE, w runs SE). The -w face is the 20th Ave side with the raised porch on a board-formed
// concrete wall; the +w face is Division St with a dark enclosed patio, a wood sign band and a glazed upper room.
// Lidar: hip 9.4 + 2.9 over the middle, flats 6.6 to 9.8. The 17.5 m cell at the north corner is a tree and is dropped.
const STILLERY: Override = {
  family: "F9", recipe: "westend-strip-stillery", levels: 2, wall: "brick_warm", parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 43.4, baseH: 0,
    volumes: [
      // Brick end block with the diamond window, roof deck on top (photo sv-stillery-w-h110). Lidar 9.8 includes the deck rail.
      { u: [410.4, 415], w: [214.7, 233.7], eave: 7.2, roof: "flat", coping: true, floors: 2 },
      // Ground and mezzanine under the bar (lidar 6.6).
      { u: [415, 429.3], w: [218.2, 233.7], eave: 6.6, roof: "flat", floors: 2 },
      // Glazed upper room with a low hip roof (lidar eave 9.4, ridge 2.9; span shifted toward the porch from the photos, estimate).
      { u: [415.5, 426], w: [219, 231.5], y0: 6.6, eave: 9.4, roof: "hip", ridge: 2.9, ridgeAlong: "w", solidWall: "garlandGlass", roofColor: "slate" },
      // Brick upper box at the north corner (lidar 9.6).
      { u: [426, 429.3], w: [222, 233.7], y0: 6.6, eave: 9.6, roof: "flat", coping: true },
    ],
    slabs: [
      // 20th Ave porch: board-formed concrete wall, wood deck and rail, dark porch roof on posts.
      { u: [415, 429.3], w: [214.7, 215.1], h: 2.4, tone: "ribConcrete" },
      { u: [415, 429.3], w: [214.7, 218.2], y0: 2.3, h: 0.1, tone: "door" },
      { u: [415, 429.3], w: [214.7, 214.95], y0: 2.4, h: 1.1, tone: "door" },
      { u: [415, 429.3], w: [214.6, 218.2], y0: 5.3, h: 0.25, tone: "iron" },
      ...[416, 420.5, 425, 429].map((u): Slab => ({ ...post(u, 214.85, 2.9, "iron", 0.2), y0: 2.4 })),
      // Division St: dark patio enclosure, plain wood sign band, glass rail at the upper deck edge.
      { u: [415, 429.3], w: [233.7, 233.85], y0: 0.4, h: 3.2, tone: "iron" },
      { u: [413, 429.3], w: [233.7, 234.2], y0: 3.6, h: 1.1, tone: "door" },
      { u: [415, 426], w: [232.6, 232.75], y0: 6.6, h: 1.1, tone: "glass" },
      // Roof deck rail on the brick end block.
      { u: [410.4, 415], w: [214.8, 214.95], y0: 7.2, h: 1.0, tone: "iron" },
    ],
    doors: [{ u: 422, w: 233.7, y: 0, width: 2, height: 2.8, axis: "w", glazed: true, storefront: true }],
  },
};

// Velvet Taco (grid 46: +w faces Division St). White stucco box with a grey coping and a green base band, glass storefront,
// and a yellow and green pergola over the street patio (photo sv-velvettaco-division-h0). Lidar 5.3 to 6.5, roofs hidden by the parapet.
const VT_PATIO_W = 235.5; // pergola front line, estimate from the photo (about 6 m deep)
const VELVET_TACO: Override = {
  family: "F9", recipe: "westend-strip-velvet-taco", levels: 1, parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 46, baseH: 0,
    volumes: [
      { u: [500.5, 514.5], w: [202, 229.7], eave: 5.6, roof: "flat", coping: true, solidWall: "white" },
      { u: [501, 505], w: [207, 213], eave: 6.5, roof: "flat", coping: true, solidWall: "white" },
    ],
    slabs: [
      { u: [500.5, 514.5], w: [229.7, 229.9], h: 0.9, tone: "umbrellaGreen" },
      { u: [502, 513], w: [229.7, 229.85], y0: 0.9, h: 2.6, tone: "glass" },
      // Pergola: green posts, pale yellow beams.
      ...[500, 504, 508, 512, 516].map((u) => post(u, VT_PATIO_W, 3.6, "umbrellaGreen", 0.3)),
      { u: [499.6, 516.4], w: [VT_PATIO_W - 0.2, VT_PATIO_W + 0.2], y0: 3.6, h: 0.35, tone: "paving" },
      ...[500, 504, 508, 512, 516].map((u): Slab => ({ u: [u - 0.12, u + 0.12], w: [229.9, VT_PATIO_W + 0.2], y0: 3.75, h: 0.3, tone: "paving" })),
      { u: [499.6, 516.4], w: [229.9, VT_PATIO_W + 0.2], h: 0.12, tone: "patio" },
    ],
    doors: [{ u: 508, w: 229.7, y: 0, width: 2, height: 2.7, axis: "w", glazed: true, storefront: true }],
  },
};

// Winners (grid 55.4: -w faces Division St). Dark grey lap siding with tan pilasters, big black-framed windows, a steeple
// behind the front (photo sv-winners-division-h200). Lidar: front 6.4 flat, rear hip 6.7 + 2.9. The steeple is too thin
// for the lidar fit; its spot and the 16.5 m tip are estimates from the photo.
const WINNERS: Override = {
  family: "F9", recipe: "westend-strip-winners", levels: 2, wall: "siding_grey", parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 55.4, baseH: 0,
    volumes: [
      { u: [522, 535.7], w: [162, 172], eave: 6.4, roof: "flat", coping: true, floors: 2, bayWidth: 3.4 },
      { u: [532.4, 535.7], w: [172, 175.2], eave: 6.4, roof: "flat", coping: true, floors: 2 },
      { u: [520.6, 532.4], w: [172, 191], eave: 6.7, roof: "hip", ridge: 2.9, ridgeAlong: "w", roofColor: "slate", floors: 2 },
      { u: [520.2, 522], w: [170.8, 176], eave: 6.4, roof: "flat", floors: 2 },
      // Steeple: square shaft then a pyramid spire.
      { u: [525, 528], w: [172.5, 175.5], y0: 6.7, eave: 11, roof: "hip", ridge: 5.5, solidWall: "white", roofColor: "slate" },
    ],
    slabs: [
      ...[522.2, 526.7, 531.2, 535.5].map((u): Slab => ({ u: [u - 0.25, u + 0.25], w: [161.8, 162], h: 6.4, tone: "paving" })),
      { u: [522, 535.7], w: [161.75, 162], y0: 3.0, h: 0.7, tone: "iron" }, // plain sign band
      { u: [522, 535.7], w: [161.7, 162], y0: 6.2, h: 0.35, tone: "paving" }, // cornice
    ],
    groundRails: [[[522, 159.5], [535.7, 159.5]]],
    doors: [{ u: 529, w: 162, y: 0, width: 1.8, height: 2.6, axis: "w", flip: true, glazed: true, storefront: true }],
  },
};

// Losers (grid 54.7: -w faces Division St). Pale tan clapboard over a concrete base, roof deck with a rail over the front,
// a steel stair up the +u side (photo sv-losers-division-h210). Heights are the lidar flats and the 7.3 m gable.
const LOSERS: Override = {
  family: "F9", recipe: "westend-strip-losers", levels: 1, wall: "siding_tan", parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 54.7, baseH: 0,
    volumes: [
      { u: [534, 542.1], w: [168.2, 175.6], eave: 4.2, roof: "flat", floors: 1 },
      { u: [534, 544.2], w: [175.6, 181], eave: 5.5, roof: "flat", coping: true, floors: 1 },
      { u: [534, 546.4], w: [181, 186.1], eave: 5.5, roof: "flat", coping: true, floors: 1 },
      { u: [534, 545.4], w: [186.1, 196.6], eave: 7.3, roof: "gable", ridge: 1.1, ridgeAlong: "w", roofColor: "slate", floors: 2 },
      { u: [534, 540.8], w: [196.6, 209.9], eave: 4.9, roof: "flat", coping: true, floors: 1 },
    ],
    slabs: [
      { u: [534, 542.1], w: [167.95, 168.2], h: 1.2, tone: "patio" }, // concrete base wall
      { u: [534, 542.1], w: [168.25, 168.4], y0: 4.2, h: 1.05, tone: "iron" }, // roof deck rail
      { u: [541.9, 542.05], w: [168.2, 175.6], y0: 4.2, h: 1.05, tone: "iron" },
    ],
    stairs: [{ u: 542.1, w: 172.5, width: 1.3, rise: 4.2, rails: true, tone: "iron" }],
    doors: [{ u: 538, w: 168.2, y: 0, width: 1.8, height: 2.6, axis: "w", flip: true, glazed: true, storefront: true }],
  },
};

// The Baked Bear (grid 58.4: -u faces 19th Ave S). Red board-clad low building with a band of windows, a low hip roof,
// a roof deck with rails on the front block and a red stair on the -w side (photo sv-bakedbear-19th-h90). Lidar 5.4 to 5.6, hip ridge 2.3.
const BAKED_BEAR: Override = {
  family: "F9", recipe: "westend-strip-baked-bear", levels: 1, wall: "brick_warm", trim: "glass", parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 58.4, baseH: 0,
    volumes: [
      { u: [667, 680.8], w: [84.8, 106], eave: 5.6, roof: "hip", ridge: 2.3, ridgeAlong: "w", roofColor: "slate", floors: 1 },
      { u: [659, 667], w: [92.9, 106.1], eave: 5.4, roof: "flat", coping: true, floors: 1 },
      { u: [666.9, 679.3], w: [79.1, 84.8], eave: 5.5, roof: "flat", coping: true, floors: 1 },
    ],
    slabs: [
      { u: [659, 659.15], w: [92.9, 106.1], y0: 5.4, h: 1.0, tone: "iron" }, // roof deck rail
      { u: [659, 667], w: [92.9, 93.05], y0: 5.4, h: 1.0, tone: "iron" },
    ],
    stairs: [{ u: 663, w: 92.9, width: 1.3, axis: "w", flip: true, rise: 5.4, rails: true, tone: "terracotta" }],
    doors: [{ u: 659, w: 99.5, y: 0, width: 1.8, height: 2.6, flip: true, glazed: true, storefront: true }],
  },
};

// Chuy's (grid 51.9: -w faces Broadway). One storey salmon stucco with a raised parapet, a blue trim band and a covered
// front patio on a tile base wall with a green rail (photo sv-chuys-broadway-h140). The lidar fit was not trusted
// (coverage 0.71), so the blocks follow its main flats (5.2 to 5.7) inside the OSM ring; the rear is an estimate.
const CHUY_BACK: Volume[] = [
  { u: [603, 624.5], w: [129, 143], eave: 5.7, roof: "flat", coping: true, floors: 1 },
  { u: [605, 621], w: [143, 163], eave: 5.4, roof: "flat", coping: true, floors: 1 },
  { u: [614.5, 621], w: [163, 180], eave: 5.2, roof: "flat", coping: true, floors: 1 },
];
const CHUYS: Override = {
  family: "F9", recipe: "westend-strip-chuys", levels: 1, wall: "stucco_salmon", parts: [], confidence: "low", needsPhoto: false,
  massing: {
    grid: 51.9, baseH: 0,
    volumes: [
      { u: [601.5, 624.5], w: [121, 129], eave: 5.2, roof: "flat", coping: true, floors: 1 },
      { u: [608, 618], w: [121, 122.5], eave: 6.9, roof: "flat", coping: true, floors: 1 }, // raised center parapet (lidar 6.7 to 7.7)
      ...CHUY_BACK,
    ],
    slabs: [
      { u: [601.5, 621], w: [116.45, 116.65], y0: 3.0, h: 0.45, tone: "sky" }, // blue fascia on the patio roof
      { u: [601.5, 621], w: [116.6, 121], y0: 3.2, h: 0.25, tone: "white" }, // patio roof
      ...[602, 606.5, 611, 615.5, 620.5].map((u) => post(u, 116.8, 3.2, "white")),
      { u: [601.5, 621], w: [116.5, 116.8], h: 0.9, tone: "terracotta" }, // tile base wall
      { u: [601.5, 621], w: [116.55, 116.75], y0: 0.9, h: 0.8, tone: "umbrellaGreen" }, // green rail panels
    ],
    doors: [{ u: 612, w: 121, y: 0, width: 2, height: 2.7, axis: "w", flip: true, glazed: true, storefront: true }],
  },
};

export const WESTEND_STRIP: Record<string, Override> = {
  "way/665475241": STILLERY,
  "way/683936772": VELVET_TACO,
  "way/683962459": WINNERS,
  "way/683962460": LOSERS,
  "way/683936783": BAKED_BEAR,
  "way/575898137": CHUYS,
};
