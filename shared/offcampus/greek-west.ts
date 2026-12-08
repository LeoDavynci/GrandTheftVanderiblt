import type { FeatureWindow, FittedDoor, Massing, Override, Slab } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row west block, 25th Ave S at Kensington Pl (data/reference/greek-west). Each house keeps its own lidar grid.
// Heights from the raw class 6 lidar grid (data/lidar/out/building-chm.json, 0.5 m cells read on a 1 m u/w raster).
// Street View: SAE and ATO Jan 2025, PiKA front Jan 2025, KKG, ZBT and the PiKA north side only Feb 2017 (older).
// Letters, crests and banners are left off. OSM way/544597220 is the house Google now labels Phi Delta Theta.

const house = (massing: Massing, extra: Partial<Override> = {}): Override => ({
  family: "F7", recipe: "greek-west", levels: 2, floorHeight: 3.4, wall: "brick_warm", trim: "white_column", roof: "gable", parapet: false,
  parts: [], confidence: "medium", needsPhoto: false, massing, ...extra,
});

/** Regular polygon outline, counterclockwise in grid space like a volume ring (from +u toward +w). */
const round = (u: number, w: number, r: number, n = 12): [number, number][] =>
  Array.from({ length: n }, (_, i) => [u + r * Math.cos((2 * Math.PI * i) / n), w + r * Math.sin((2 * Math.PI * i) / n)]);

const post = (u: number, w: number, h: number, size: number, tone: Slab["tone"], y0?: number): Slab =>
  ({ u: [u - size / 2, u + size / 2], w: [w - size / 2, w + size / 2], h, tone, ...(y0 === undefined ? {} : { y0 }) });

// Sigma Alpha Epsilon (grid 60.1, +u faces 25th Ave S to the east-north-east, +w faces Kensington Pl).
// Pale grey rough-faced stone, two storeys over a raised basement. Lidar: hip peak 14.1 m, eaves about 9 m,
// round corner tower 11.5 m at the south-east (+w), porch roof 5 m at the north (-w), low rear wings 4 m and 5.2 m.
// Front (photo): crenellated round tower at the south end, rounded two-storey bay in the middle, stone porch at the north end.
const SAE_TOWER: [number, number] = [-518.6, -9.6];
const SAE: Override = house({
  grid: 60.1, baseH: 1.2, baseTone: "stone",
  volumes: [
    { u: [-533.6, -517.6], w: [-27.6, -7.6], eave: 9.0, roof: "hip", ridge: 5.0, roofColor: "slate", floors: 2 },
    { u: [-537.0, -533.6], w: [-27.7, -17.6], eave: 9.0, roof: "hip", ridge: 2.4, roofColor: "slate", floors: 2 },
    { u: [-548.6, -533.6], w: [-17.6, -10.5], eave: 5.2, roof: "flat", floors: 1 },
    { u: [-548.9, -544.1], w: [-30.1, -17.6], eave: 4.0, roof: "flat", floors: 1 },
    { u: [SAE_TOWER[0] - 2.2, SAE_TOWER[0] + 2.2], w: [SAE_TOWER[1] - 2.2, SAE_TOWER[1] + 2.2], outline: round(SAE_TOWER[0], SAE_TOWER[1], 2.2),
      eave: 11.0, roof: "flat", parapet: true, floors: 3 },
    { u: [-517.6, -515.6], w: [-20.3, -14.2], chamfer: 0.8, eave: 8.2, roof: "hip", ridge: 1.6, roofColor: "slate", floors: 2 }, // rounded front bay (OSM curve)
  ],
  slabs: [
    // Merlons on the tower rim, estimate from the front photo.
    ...[0, 1, 2, 3, 4, 5].map((i) => post(SAE_TOWER[0] + 1.95 * Math.cos((i / 6) * 2 * Math.PI), SAE_TOWER[1] + 1.95 * Math.sin((i / 6) * 2 * Math.PI), 0.6, 0.6, "stone", 11.35)),
    post(-520.0, -20.6, 5.6, 1.1, "stone", 9.0), // front chimney, top about 14.6 m (photo)
    { u: [-517.6, -513.6], w: [-27.6, -20.8], h: 1.2, tone: "stone" }, // porch deck
    { u: [-517.6, -513.4], w: [-27.8, -20.6], y0: 4.4, h: 0.5, tone: "stone" }, // porch roof with a flat stone edge
    ...[-27.2, -24.2, -21.2].map((w) => post(-514.0, w, 3.2, 0.8, "stone", 1.2)), // thick stone porch piers
  ],
  doors: [{ u: -517.6, w: -24.2, y: 1.2, width: 1.2, height: 2.3, glazed: true }],
  stairs: [{ u: -513.6, w: -24.2, width: 2.0, minW: 2.0, rise: 1.2, light: true }],
}, { wall: "greek_west_stone", roof: "hip" });

// Alpha Tau Omega (grid 58.5, -u faces 25th Ave S). One-storey buff brick ranch, low gable with its ridge along w
// (lidar 5.8 m peak, 4.2 m eaves), gable ends to the north-north-west and south-south-east, brick chimney 7.2 m.
// Wood double door in the south gable end (2017 photo), black yard fence on the street side (2025 photo).
const ATO_FENCE_U = -485.8;
const ATO: Override = house({
  grid: 58.5, baseH: 0.4,
  volumes: [{ u: [-481.9, -462.3], w: [-49.7, -25.3], eave: 4.2, roof: "gable", ridge: 1.6, ridgeAlong: "w", roofColor: "bronze", floors: 1 }],
  slabs: [
    post(-477.0, -35.4, 3.0, 1.2, "brick", 4.2), // chimney
    { u: [ATO_FENCE_U, ATO_FENCE_U + 0.08], w: [-49.0, -36.5], h: 1.8, tone: "iron" }, // black board fence, estimate
    { u: [ATO_FENCE_U, -481.9], w: [-49.08, -49.0], h: 1.8, tone: "iron" },
    { u: [ATO_FENCE_U, -481.9], w: [-36.58, -36.5], h: 1.8, tone: "iron" },
    { u: [-480.5, -463.5], w: [-22.4, -21.9], h: 0.6, tone: "stone", cap: true }, // low stone wall along the south walk
  ],
  doors: [{ u: -472.1, w: -25.3, y: 0.3, width: 1.8, height: 2.3, axis: "w" }],
  stairs: [{ u: -464.5, w: -25.3, axis: "w", width: 1.6, minW: 1.6, rise: 0.4, light: true }],
}, { wall: "greek_west_buff", trim: "stone", levels: 1, floorHeight: 3.6 });

// Kappa Kappa Gamma (grid 60.4). Red brick, grey shingle gable with the ridge along u (lidar peak 8.4 m, eaves 5 to 5.6 m),
// two-storey gable ends east and west, a cross gable at the west end running south (lidar 8.4 m along w), chimney 9.2 m.
// Front gable and open porch on the long south side (+w), lidar 6.6 to 7.2 m there (2017 photo from the south-east). Replaces the old rough draft removed in 419d3d1.
const KKG_DOOR: FittedDoor = { u: -450.0, w: -11.1, y: 0.2, width: 1.1, height: 2.2, axis: "w" };
const KKG: Override = house({
  grid: 60.4, baseH: 0.5,
  volumes: [
    { u: [-457.3, -436.1], w: [-29.5, -13.0], eave: 5.2, roof: "gable", ridge: 3.2, ridgeAlong: "u", roofColor: "slate", floors: 2 },
    { u: [-457.3, -452.3], w: [-21.0, -11.1], eave: 5.2, roof: "gable", ridge: 3.2, ridgeAlong: "w", roofColor: "slate", floors: 2 },
    { u: [-452.3, -447.8], w: [-14.0, -11.1], eave: 4.6, roof: "gable", ridge: 2.6, ridgeAlong: "w", roofColor: "slate", floors: 1 }, // front gable (lidar 7.2 m)
    { u: [-452.3, -447.8], w: [-11.1, -9.0], y0: 2.6, eave: 3.0, roof: "gable", ridge: 1.2, ridgeAlong: "w", roofColor: "slate", solidWall: "white" }, // open porch
    { u: [-441.5, -436.1], w: [-14.7, -12.9], eave: 3.0, roof: "flat", floors: 1 },
  ],
  slabs: [
    post(-447.6, -20.2, 3.2, 1.0, "brick", 6.0), // chimney
    { u: [-452.3, -447.8], w: [-11.1, -9.0], h: 0.2, tone: "stone" }, // porch floor
    post(-452.15, -9.15, 2.6, 0.2, "white", 0.2),
    post(-447.95, -9.15, 2.6, 0.2, "white", 0.2),
  ],
  doors: [KKG_DOOR],
});

// Pi Kappa Alpha per OSM (grid 58.5, -u faces 25th Ave S). Red brick, two storeys, gable with its ridge along u
// (lidar peak 9.7 m, eaves 7 m), a full-width white pediment on four giant columns over a brick porch (2025 photo),
// a tall glazed stair window left of the door, one-storey wings north (curved end, octagon window) and south (lidar 5.1 m).
const PIKA_FRONT = -482.5;
const PIKA_STAIR_WINDOW: FeatureWindow = { u: PIKA_FRONT, w: 23.4, y: 3.5, width: 1.3, height: 3.0, flip: true, clearGlass: true };
const PIKA: Override = house({
  grid: 58.5, baseH: 0.9,
  volumes: [
    { u: [PIKA_FRONT, -461.7], w: [20.4, 32.9], eave: 7.0, roof: "gable", ridge: 2.7, ridgeAlong: "u", roofColor: "slate", floors: 2, gableTone: "white" }, // white pediment face
    { u: [-478.8, -471.5], w: [13.9, 20.4], outline: [[-478.8, 14.7], [-477.0, 14.1], [-475.1, 13.9], [-473.3, 14.1], [-471.5, 14.8], [-471.5, 20.4], [-478.8, 20.4]],
      eave: 5.0, roof: "flat", floors: 1 },
    { u: [-479.0, -471.5], w: [32.9, 37.3], eave: 4.8, roof: "flat", floors: 1 },
  ],
  porticos: [{ u: PIKA_FRONT, w: 26.65, flip: true, width: 12.5, depth: 2.6, base: 0.9, eave: 7.0, ridge: 2.7, columns: 4, roofColor: "slate", cornice: true }],
  slabs: [{ u: [PIKA_FRONT - 2.6, PIKA_FRONT], w: [20.6, 32.7], h: 0.9, tone: "brick" }], // brick porch under the portico
  featureWindows: [PIKA_STAIR_WINDOW, { u: -475.1, w: 13.9, y: 2.0, width: 1.0, height: 1.0, axis: "w", flip: true, round: true }],
  doors: [{ u: PIKA_FRONT, w: 23.4, y: 0.9, width: 1.2, height: 2.4, flip: true, glazed: true }],
  stairs: [{ u: PIKA_FRONT - 2.6, w: 26.65, flip: true, width: 3.0, minW: 3.0, rise: 0.9, tone: "brick", rails: true }],
});

// Zeta Beta Tau (grid 59, -w faces the north drive). Mid-century two-storey flat block (lidar 6.9 m) with one-storey rear
// wings (4.7 m) round a courtyard on the east. Front (2017 photo): thin white square piers the full height under a white
// fascia, wall set back behind them, low brick patio wall, stone retaining wall at the drive.
const ZBT_FRONT = 17.2;
const ZBT: Override = house({
  grid: 59, baseH: 0.3,
  volumes: [
    { u: [-453.2, -435.5], w: [ZBT_FRONT, 28.6], eave: 6.9, roof: "flat", roofColor: "gravel", floors: 2 },
    { u: [-453.2, -443.2], w: [28.6, 49.4], eave: 4.7, roof: "flat", roofColor: "gravel", floors: 1 },
    { u: [-443.2, -435.9], w: [42.5, 49.4], eave: 4.7, roof: "flat", roofColor: "gravel", floors: 1 },
  ],
  slabs: [
    { u: [-453.5, -435.2], w: [15.2, ZBT_FRONT], y0: 6.5, h: 0.45, tone: "white" }, // roof overhang and fascia
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => post(-452.9 + i * (17.1 / 6), 15.5, 6.5, 0.35, "white")),
    { u: [-453.2, -435.5], w: [15.2, ZBT_FRONT], h: 0.15, tone: "patio" },
    { u: [-453.2, -435.5], w: [13.6, 13.9], h: 0.9, tone: "brick", cap: true }, // patio wall
  ],
  doors: [{ u: -444.4, w: ZBT_FRONT, y: 0.15, width: 1.8, height: 2.4, axis: "w", flip: true, glazed: true }],
}, { family: "F3", trim: "glass", roof: "flat" });

export const GREEK_WEST: Record<string, Override> = {
  "way/544597251": SAE,
  "way/544597218": ATO,
  "way/544597217": KKG,
  "way/544597220": PIKA,
  "way/544597222": ZBT,
};
