import type { Massing, Override, Slab } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// 21st Ave S strip across from campus (data/reference/midtown-strip). In every grid +u runs NNE along 21st Ave and +w runs ESE,
// so the street fronts face -w. Heights from public/world/lidar-massing.json; facade detail from the Feb 2025 Street View shots.
// No logos, brand names or readable signs: every sign is a plain band.

const box = (u: [number, number], w: [number, number], y0: number, h: number, tone: Slab["tone"]): Slab => ({ u, w, y0, h, tone });
// Glass pane or plain band on a -w (street) face at w, or on a +-u face at u.
const westPane = (w: number, u: [number, number], y0: number, h: number, tone: Slab["tone"] = "glass"): Slab => box(u, [w - 0.1, w + 0.05], y0, h, tone);
const uPane = (u: number, w: [number, number], y0: number, h: number, tone: Slab["tone"] = "glass"): Slab => box([u - 0.05, u + 0.05], w, y0, h, tone);
// Square post from the ground.
const post = (u: number, w: number, h: number): Slab => box([u - 0.12, u + 0.12], [w - 0.12, w + 0.12], 0, h, "iron");

// San Antonio Taco Co. (way/558056297): white sided house, gable end to the street, raised wood deck in front and north of the
// neighbouring ice cream shop, stair down to the sidewalk (sv-03, sv-04). Lidar: eave 5.6, ridge +2.4 along w.
const TACO_DECK = 1.0; // estimate: deck top about knee to hip high in sv-04b
const TACO: Massing = {
  grid: 6.6, baseH: 0,
  volumes: [{ u: [-190.5, -176.4], w: [345, 359.6], eave: 5.4, roof: "gable", ridge: 2.6, ridgeAlong: "w", roofColor: "slate", solidWall: "white", floors: 1 }],
  slabs: [
    { u: [-184.7, -174.5], w: [336, 345], h: TACO_DECK, tone: "door" },
    { u: [-190.5, -184.7], w: [339.9, 345], h: TACO_DECK, tone: "door" },
    // wood rail on the deck edges, gap for the sidewalk stair
    box([-184.7, -181.6], [336, 336.1], TACO_DECK, 1, "door"),
    box([-179.4, -174.5], [336, 336.1], TACO_DECK, 1, "door"),
    box([-174.6, -174.5], [336, 345], TACO_DECK, 1, "door"),
    westPane(345, [-189.3, -187.9], 1.7, 1.5),
    westPane(345, [-178.9, -177.5], 1.7, 1.5),
    westPane(345, [-186.5, -180.3], 4.1, 0.8, "iron"), // plain sign board in the gable
  ],
  stairs: [{ u: -180.5, w: 336, width: 2, axis: "w", flip: true, y0: 0, rise: TACO_DECK, tone: "door" }],
  doors: [{ u: -183.4, w: 345, y: TACO_DECK, width: 1.2, height: 2.2, axis: "w", flip: true, glazed: true }],
};

// Ben & Jerry's (way/558056298): one storey painted box on the corner, sky blue above a green base band, dark roof cornice,
// two street windows and a corner door with a small blue awning (sv-03). Lidar eave 5.1; the parapet hides the low roof.
const BJ_U: [number, number] = [-193.3, -184.7], BJ_W: [number, number] = [332.3, 339.8];
const BJ: Massing = {
  grid: 6.6, baseH: 0,
  volumes: [{ u: BJ_U, w: BJ_W, eave: 5.0, roof: "flat", roofColor: "slate", solidWall: "white", floors: 1 }],
  slabs: [
    { u: [BJ_U[0] - 0.05, BJ_U[1] + 0.05], w: [BJ_W[0] - 0.05, BJ_W[1] + 0.05], y0: 0, h: 1.5, tone: "umbrellaGreen", foundation: true },
    box([BJ_U[0] - 0.05, BJ_U[1] + 0.05], [BJ_W[0] - 0.05, BJ_W[1] + 0.05], 1.5, 3.5, "sky"),
    box([BJ_U[0] - 0.15, BJ_U[1] + 0.15], [BJ_W[0] - 0.15, BJ_W[1] + 0.15], 5.0, 0.4, "slate"),
    westPane(332.2, [-187.1, -185.5], 1.0, 1.6),
    westPane(332.2, [-189.0, -187.6], 1.0, 1.6),
    westPane(332.2, [-191.3, -189.6], 0.9, 1.8),
    westPane(332.15, [-191.2, -185.9], 3.5, 0.8, "door"), // plain sign board
    box([-193.2, -191.7], [331.3, 332.25], 2.5, 0.15, "sky"), // door awning
    uPane(-193.4, [334, 335.6], 1.0, 1.6),
    uPane(-193.4, [336.6, 338.2], 1.0, 1.6),
  ],
  doors: [{ u: -192.4, w: 332.2, y: 0, width: 1.0, height: 2.2, axis: "w", flip: true, glazed: true }],
};

// Panera (way/558056293): long tan stucco box along w with a dark flat roof, a taller sign tower on the street corner, brown
// awnings on the street, south and north faces, and a low glazed patio room under a tan canopy at the south west corner (sv-01, sv-06, ge-02). Plain stone walls
// with glass slabs read closer to the photos than any window tile.
// Lidar: main body eave 5.5, canopy 3.4. Tower height is an estimate from sv-01 (about 1.5 m over the main parapet).
const PANERA_AWNINGS: [number, number][] = [[341, 344.5], [345.5, 349], [350, 353.5], [354.5, 358], [359, 362.5]];
const PANERA: Massing = {
  grid: 6.6,
  volumes: [
    { u: [-140.2, -126.3], w: [331, 363.9], eave: 5.5, roof: "flat", roofColor: "slate", coping: true, solidWall: "stone", floors: 1 },
    { u: [-140.2, -131.5], w: [331, 338], eave: 7.0, roof: "flat", roofColor: "slate", coping: true, solidWall: "stone", floors: 1 },
    { u: [-146.9, -140.2], w: [331.3, 339.6], eave: 3.1, roof: "flat", roofColor: "slate", solidWall: "stone", floors: 1 }, // glazed patio room
  ],
  slabs: [
    box([-146.9, -140.2], [330.9, 340], 3.1, 0.35, "limestone"), // patio room canopy
    post(-146.6, 331.2, 3.1), post(-146.6, 339.7, 3.1), post(-143.5, 331.2, 3.1), post(-143.5, 339.7, 3.1),
    westPane(331.3, [-146.3, -143.8], 0.3, 2.5), westPane(331.3, [-143.2, -140.6], 0.3, 2.5),
    uPane(-146.9, [331.6, 335.3], 0.3, 2.5), uPane(-146.9, [335.9, 339.4], 0.3, 2.5),
    westPane(331, [-139.3, -137.0], 0.4, 2.3), westPane(331, [-134.6, -132.4], 0.4, 2.3), // street windows beside the door
    westPane(331, [-130.6, -127.0], 0.5, 2.3),
    box([-139.6, -132.1], [330.0, 331], 2.8, 0.45, "door"), // tower awning on the street face
    westPane(331, [-139.2, -132.5], 5.6, 1.0, "white"), // plain sign band on the tower
    box([-140.35, -131.35], [330.85, 338.15], 7.0, 0.25, "limestone"),
    ...PANERA_AWNINGS.map((w) => box([-141.2, -140.2], w, 2.8, 0.45, "door")),
    ...PANERA_AWNINGS.map((w) => uPane(-140.2, [w[0] + 0.3, w[1] - 0.3], 0.5, 2.2)),
    ...[...PANERA_AWNINGS, [332, 335.5] as [number, number], [336.5, 340] as [number, number]].flatMap((w) => [
      box([-126.3, -125.3], w, 2.8, 0.45, "door"), uPane(-126.3, [w[0] + 0.3, w[1] - 0.3], 0.5, 2.2)]),
  ],
  doors: [{ u: -135.8, w: 331, y: 0, width: 1.8, height: 2.6, axis: "w", flip: true, glazed: true, storefront: true }],
};

// Starbucks (way/558056294): white stucco box with big dark windows, thin black flat awnings, plain sign band on the south face
// over the drive, and a fenced patio with green umbrellas between the street face and the sidewalk (sv-02, sv-05).
// Lidar eave 4.9. The Google 3D mesh shows teal walls and orange awnings; the Feb 2025 Street View is used instead.
const SBX_PATIO: [number, number] = [331.2, 335.6];
const STARBUCKS: Massing = {
  grid: 6.9,
  volumes: [{ u: [-111.6, -96.6], w: [335.7, 356.6], eave: 4.9, roof: "flat", roofColor: "membrane", coping: true, solidWall: "white", floors: 1 }],
  slabs: [
    ...([[-110.6, -108.2], [-107.4, -105.0], [-102.0, -99.6], [-98.8, -97.6]] as [number, number][]).map((u) => westPane(335.7, u, 0.4, 2.4)),
    ...([[-110.8, -104.8], [-102.2, -97.4]] as [number, number][]).map((u) => box(u, [334.9, 335.7], 3.0, 0.12, "iron")),
    ...([[337, 339.4], [340.2, 342.6], [343.4, 345.8]] as [number, number][]).map((w) => uPane(-96.6, w, 0.4, 2.4)),
    box([-96.6, -95.8], [336.6, 346.4], 3.0, 0.12, "iron"),
    uPane(-111.6, [337, 339.4], 0.4, 2.4),
    box([-112.4, -111.6], [336.6, 339.8], 3.0, 0.12, "iron"),
    uPane(-111.65, [340.5, 348.5], 3.4, 0.9, "iron"), // plain sign band
    { u: [-109, -97], w: SBX_PATIO, h: 0.12, tone: "patio" },
    box([-109, -104.2], [331.2, 331.3], 0, 1.1, "door"),
    box([-102.8, -97], [331.2, 331.3], 0, 1.1, "door"),
    box([-97.1, -97], SBX_PATIO, 0, 1.1, "door"),
    box([-109.1, -109], SBX_PATIO, 0, 1.1, "door"),
  ],
  doors: [{ u: -103.5, w: 335.7, y: 0, width: 1.8, height: 2.6, axis: "w", flip: true, glazed: true, storefront: true }],
  umbrellas: [{ u: -107.2, w: 333.4 }, { u: -99.6, w: 333.4 }],
  umbrellaY: 0.12, umbrellaTone: "umbrellaGreen",
};

// Subway (way/558056295): one storey red brick unit at the south end of the strip set back behind the parking lot, storefront
// glass under a pale sign band and cornice (sv-02, ge-01). Lidar eave 4.6. The two storey brick block to the north is not part of this fit.
const SUBWAY: Massing = {
  grid: 7.4,
  volumes: [{ u: [-79.5, -66.6], w: [346.2, 359.6], eave: 4.6, roof: "flat", roofColor: "membrane", solidWall: "brick", floors: 1 }],
  slabs: [
    westPane(346.2, [-78.6, -74.4], 0.4, 2.4),
    westPane(346.2, [-71.6, -67.5], 0.4, 2.4),
    westPane(346.2, [-79.3, -66.8], 3.0, 0.9, "stone"), // plain sign band
    box([-79.6, -66.5], [345.95, 346.6], 4.4, 0.4, "stone"), // cornice
  ],
  doors: [{ u: -73, w: 346.2, y: 0, width: 1.8, height: 2.6, axis: "w", flip: true, glazed: true, storefront: true }],
};

const shop = (massing: Massing, levels = 1): Override =>
  ({ family: "F9", recipe: "midtown-strip", levels, floorHeight: 4, roof: "flat", parts: [], confidence: "medium", needsPhoto: false, massing });

export const MIDTOWN_STRIP: Record<string, Override> = {
  "way/558056297": { ...shop(TACO), roof: "gable" },
  "way/558056298": shop(BJ),
  "way/558056293": shop(PANERA),
  "way/558056294": shop(STARBUCKS),
  "way/558056295": shop(SUBWAY),
};
