// Zerfoss Health Center (way/544597157), photo-fit from Google Earth 3D 10/2025, Street View 2013 and 2021 and lidar.
// Grid 6.4: u runs north, w runs east. Heights are above the building base, which is the low east side: the north
// sidewalk is at about 1.7 and the west lawn at 2.4 to 3.5. Lidar gives the roof (11.45), the courtyard deck (3.6), the
// low south-east roof (7.3), the plan steps and the roof plant. Floor lines, window bays, the courtyard side and the
// south faces are estimates read from the photos. No floor plans.
import type { FeatureWindow, Massing, Slab, SlabTone } from "./buildingSpecs";

const GRID = 6.4;
const ROOF = 11.45, FLOOR1 = 3.6, LOW_ROOF = 7.3;
const LOWER: [number, number] = [3.62, 6.45], UPPER: [number, number] = [7.55, 10.45];
/** How far the precast base, the floor bands and the roof fascia stand proud of the glass wall. */
const PROUD = 0.3;

// Wall faces: the line they stand on, the axis of their outward normal and its direction.
interface Face { at: number; axis: "u" | "w"; sign: 1 | -1 }
const north = (u: number): Face => ({ at: u, axis: "u", sign: 1 });
const south = (u: number): Face => ({ at: u, axis: "u", sign: -1 });
const east = (w: number): Face => ({ at: w, axis: "w", sign: 1 });
const west = (w: number): Face => ({ at: w, axis: "w", sign: -1 });
const N = north(-452), NW_STEP = north(-456.5), WEST = west(107.8), EAST = east(136.3), BAY_W = west(113.5), BAY_E = east(130.5);

/** A slab lying on a face, from a to b along it, standing proud by depth. */
function onFace(f: Face, [a, b]: [number, number], y0: number, h: number, depth: number, tone: SlabTone): Slab {
  const out: [number, number] = f.sign > 0 ? [f.at, f.at + depth] : [f.at - depth, f.at];
  return f.axis === "u" ? { u: out, w: [a, b], y0, h, tone } : { u: [a, b], w: out, y0, h, tone };
}

/** A fitted opening on a face, centred at c along it. */
function opening(f: Face, c: number, y: number, width: number, height: number, extra: Partial<FeatureWindow> = {}): FeatureWindow {
  return { u: f.axis === "u" ? f.at : c, w: f.axis === "u" ? c : f.at, axis: f.axis, flip: f.sign < 0, y, width, height, ...extra };
}

// One curtain wall bay is wide, narrow, narrow, wide, with a row of low lights under a transom.
const BAY = [0.36, 0.5, 0.64];
const WIDE = [1 / 12, 0.125 + 1 / 12, 1 / 3, 0.458, 0.542, 2 / 3, 0.792, 11 / 12];

/** Bronze tinted ribbon glazing on both storeys between a and b. */
function ribbon(f: Face, a: number, b: number, mullions: number[] = BAY, storeys: ("lower" | "upper")[] = ["lower", "upper"]): FeatureWindow[] {
  return storeys.map((s) => {
    const [y0, y1] = s === "lower" ? LOWER : UPPER;
    return opening(f, (a + b) / 2, y0, b - a, y1 - y0, { mullions, transomFraction: 0.27, trimTone: "zerfossBronze", glassTone: s === "lower" ? "zerfossGlass" : "zerfossGlassSky" });
  });
}

/** Tan precast spandrel and roof fascia over a glazed run, with the dark roof edge. */
const bands = (f: Face, run: [number, number]): Slab[] => [
  onFace(f, run, LOWER[1], UPPER[0] - LOWER[1], PROUD, "zerfossPrecast"),
  onFace(f, run, UPPER[1], ROOF + 0.1 - UPPER[1], PROUD, "zerfossPrecast"),
  onFace(f, run, ROOF + 0.1, 0.08, PROUD + 0.03, "zerfossBronze"),
];

/** Brick end piers and blank walls: a tan course at the spandrel and a tan coping. */
const brickTrim = (f: Face, run: [number, number]): Slab[] => [
  onFace(f, run, 6.95, 0.35, 0.06, "zerfossPrecast"),
  onFace(f, run, ROOF - 0.15, 0.32, 0.1, "zerfossPrecast"),
];

/** The exposed concrete base storey. */
const base = (f: Face, run: [number, number]): Slab => onFace(f, run, -0.3, FLOOR1 + 0.3, PROUD, "zerfossPrecast");

/** Small slot windows deep in the base, between shallow concrete fins. */
const slots = (face: Face, centres: number[]): FeatureWindow[] => centres.map((c) =>
  opening(face, c, 2.05, 0.4, 0.95, { columns: 1, transomFraction: 0.02, depth: 0.03, trimTone: "zerfossPrecastDeep", glassTone: "zerfossGlass" }));
const fins = (face: Face, centres: number[]): Slab[] => centres.map((c) => onFace(face, [c - 0.14, c + 0.14], 1, 2.3, 0.1, "zerfossPrecast"));

// Three slots about 2.1 m apart west of the door, a tighter run east of it. The brass plaque takes the place of one fin.
const NORTH_SLOTS = [114.2, 116.35, 118.45, 123.8, 125.15, 126.5, 127.85, 129.2];
const NORTH_FINS = [115.3, 124.45, 125.8, 127.15, 128.5];
const DECK_SLOTS = [131.5, 132.9, 134.3];
const BASE_FACE = north(N.at + PROUD);

/** Brick entrance tower on the north face, with the glass doors at grade. */
const TOWER = { u: [-452.6, -450.9] as [number, number], w: [119.4, 123] as [number, number], top: 11.75 };
const towerTrim = (y0: number, h: number): Slab => ({ u: [TOWER.u[0], TOWER.u[1] + 0.06], w: [TOWER.w[0] - 0.06, TOWER.w[1] + 0.06], y0, h, tone: "zerfossPrecast" });

const unit = (u: [number, number], w: [number, number], h: number, tone: SlabTone = "zerfossUnit", y0 = ROOF): Slab => ({ u, w, y0, h, tone });

/** Lamp post on the entrance walk. */
const lamp = (u: number, w: number): Slab[] => [
  { u: [u - 0.07, u + 0.07], w: [w - 0.07, w + 0.07], h: 3.4, onGround: true, tone: "iron" },
  { u: [u - 0.2, u + 0.2], w: [w - 0.2, w + 0.2], h: 0.3, rise: 3.4, onGround: true, tone: "iron" },
];

const WEST_DOOR = -465.5;

/** South edge of Stevenson Center Ln along the north front, as [u, w] (from the lane centre line in paths.json). */
const LANE_EDGE: [number, number][] = [[-447.6, 96], [-446.55, 120.2], [-443.9, 131.5], [-442.8, 133.6], [-441.6, 135.8]];
const CURB_W = 0.15;
/** Inner edge of the sidewalk: the ivy beds lie between it and the base wall. */
const WALK_U = -449.8;

/** A low ivy mound bed: leaf bushes in two rows over the flat ivy ground. */
const ivy = (a: number, b: number) => Array.from({ length: Math.floor((b - a) / 0.8) }, (_, i) => i).flatMap((i) =>
  [-451.2, -450.35].map((u, row) => ({ u: u + (i % 2) * 0.15, w: a + 0.45 + i * 0.8 + row * 0.3, size: [0.95, 0.32, 0.95] as [number, number, number] })));

export const ZERFOSS_HEALTH_CENTER: Massing = {
  grid: GRID,
  baseH: 0,
  volumes: [
    // White membrane roof: the glazed block with its north bay and the west and east steps.
    { u: [-472, -452], w: [107.8, 136.3], outline: [[-452, 113.5], [-452, 130.5], [-456.5, 130.5], [-456.5, 136.3], [-472, 136.3], [-472, 107.8], [-456.5, 107.8], [-456.5, 113.5]],
      eave: ROOF, roof: "flat", facade: "brick_zerfoss", roofColor: "membrane", bands: [] },
    // Grey plant roof behind it.
    { u: [-484, -472], w: [107.8, 136.3], outline: [[-472, 107.8], [-472, 136.3], [-473.8, 136.3], [-473.8, 130], [-484, 130], [-484, 115.4], [-477.8, 115.4], [-477.8, 113.3], [-473.6, 113.3], [-473.6, 107.8]],
      eave: ROOF, roof: "flat", facade: "brick_zerfoss", roofColor: "slate", bands: [] },
    { u: TOWER.u, w: TOWER.w, eave: TOWER.top, roof: "flat", facade: "brick_zerfoss", roofColor: "slate", bands: [] },
    // One storey wing over the deck level in the south-east corner.
    { u: [-484, -473.8], w: [130, 145], eave: LOW_ROOF, roof: "flat", facade: "brick_zerfoss", roofColor: "membrane", bands: [], coping: true },
  ],
  featureWindows: [
    // North face: a ribbon bay either side of the entrance tower. Closer than 0.16 m to the tower they are dropped.
    ...ribbon(N, 115.3, 119.2),
    ...ribbon(N, 123.2, 127.9),
    ...ribbon(BAY_W, -455.9, -452.6, [0.33, 0.66]),
    // West front: full width upper ribbon, the lower storey split by the entrance bay.
    ...ribbon(WEST, -473.1, -457.1, WIDE, ["upper"]),
    ...ribbon(WEST, -462.75, -457.1, BAY, ["lower"]),
    ...ribbon(WEST, -473.1, -468.25, BAY, ["lower"]),
    // Courtyard side (estimate: under the sails in every photo).
    ...ribbon(EAST, -471.7, -457, WIDE),
    ...ribbon(north(-456.5), 131, 135.9),
    // South-east wing and the hidden south face (estimates).
    opening(north(-473.8), 140.6, 4.5, 7.6, 1.9, { columns: 6, trimTone: "zerfossBronze", glassTone: "zerfossGlass" }),
    opening(south(-484), 122.7, 4.5, 11, 1.7, { columns: 8, trimTone: "zerfossBronze", glassTone: "zerfossGlass" }),
    opening(south(-484), 122.7, 8.4, 11, 1.7, { columns: 8, trimTone: "zerfossBronze", glassTone: "zerfossGlass" }),
    ...slots(BASE_FACE, [...NORTH_SLOTS, ...DECK_SLOTS]),
  ],
  doors: [
    { u: TOWER.u[1], w: (TOWER.w[0] + TOWER.w[1]) / 2, y: 1.65, width: 0.9, height: 2.5, storefront: true },
    { u: WEST_DOOR, w: WEST.at, axis: "w", flip: true, y: FLOOR1, width: 2, height: 2.6, storefront: true },
  ],
  slabs: [
    // North face bands, glazed runs only: the brick tower and end piers run through.
    ...bands(N, [115.2, TOWER.w[0]]), ...bands(N, [TOWER.w[1], 128]),
    ...brickTrim(N, [113.5, 115.2]), ...brickTrim(N, [128, 130.5]),
    base(N, [113.5, TOWER.w[0]]), base(N, [TOWER.w[1], 130.5]),
    ...fins(BASE_FACE, NORTH_FINS),
    towerTrim(6.95, 0.35), towerTrim(TOWER.top, 0.18),
    // North bay returns and the brick step beside the west front.
    ...bands(BAY_W, [-456.2, -452]), base(BAY_W, [-456.5, -452]),
    ...brickTrim(BAY_E, [-456.5, -452]), base(BAY_E, [-456.5, -452]),
    ...brickTrim(NW_STEP, [107.8, 113.5]), base(NW_STEP, [107.8, 113.5]),
    // West front, with the brick piers either side of the entrance.
    ...bands(WEST, [-473.3, -456.8]),
    ...brickTrim(WEST, [-473.6, -473.3]), ...brickTrim(WEST, [-456.8, -456.5]),
    base(WEST, [-473.6, -456.5]),
    ...[[-463.6, -462.9], [-468.1, -467.4]].map(([a, b]): Slab => ({ ...onFace(WEST, [a!, b!], FLOOR1, LOWER[1] - FLOOR1, 0.24, "brick"), facade: "brick_zerfoss" })),
    // The deep entrance ledge that carries the building name, with its dark top.
    onFace(WEST, [-470.4, -461.2], 6.4, 1.15, 1.5, "zerfossPrecast"),
    onFace(WEST, [-470.3, -461.3], 7.55, 0.06, 1.4, "zerfossPrecastDeep"),
    // Courtyard side.
    ...bands(EAST, [-471.9, -456.8]), ...bands(north(-456.5), [130.8, 136.1]),
    // Courtyard deck over the concrete base, with its planting beds.
    { u: [-456.5, BASE_FACE.at], w: [130.5, 142.5], y0: -0.3, h: FLOOR1 + 0.3, tone: "zerfossPrecast" },
    { u: [-456.5, -455.1], w: [142.5, 145], y0: -0.3, h: FLOOR1 + 0.3, tone: "zerfossPrecast" }, // the Medical Center wall starts at w 142.5 north of this
    { u: [-473.8, -456.5], w: [136.3, 145], y0: -0.3, h: FLOOR1 + 0.3, tone: "zerfossPrecast" },
    { u: [-464, -459], w: [143.4, 144.7], y0: FLOOR1, h: 0.45, tone: "mulch" },
    { u: [-472, -468.5], w: [143.4, 144.7], y0: FLOOR1, h: 0.45, tone: "mulch" },
    // Raised concrete terrace in the north-west notch.
    { u: [-456.2, -452.4], w: [108.4, 113.2], y0: -0.3, h: 3.4, tone: "zerfossPrecast", cap: true, capTone: "mulch" },
    // Roof plant: the big angled duct rising to the north east with a leg running south from each end, the long air
    // handler behind it and smaller boxes (Google Earth top view, heights from lidar).
    { u: [-475.5, -473.3], w: [116.65, 127.35], y0: ROOF + 1.5, h: 1.2, turn: -28, tone: "zerfossUnit" },
    { u: [-475.1, -473.7], w: [117, 127], y0: ROOF + 2.7, h: 0.15, turn: -28, tone: "towerConcrete" },
    unit([-477.6, -476.2], [116.5, 117.9], 2.7),
    unit([-472.8, -471.8], [125.6, 127.3], 2.7),
    unit([-482, -477.6], [116.7, 117.7], 1),
    unit([-482, -472.8], [125.8, 127.1], 1),
    unit([-479, -476.6], [119.5, 125], 1.4),
    unit([-483, -479.4], [117.2, 127.8], 2.1),
    unit([-482.4, -480.2], [119, 124], 1, "towerConcrete", ROOF + 2.1),
    unit([-478.8, -477], [123, 124.6], 0.9, "towerConcrete", ROOF + 1.4),
    unit([-474.4, -472.6], [111.8, 114.2], 1.45),
    unit([-473.6, -472.2], [116, 118.4], 1.1),
    unit([-481, -478.4], [116.4, 120], 1.6),
    // Duct runs across the white roof, on short legs, turning up at their north ends.
    ...[[115.4, -466], [116.9, -466.6], [119.8, -463.4], [121.6, -463.8], [123.9, -467.4]].flatMap(([w, end]): Slab[] => [
      unit([-473.4, end!], [w! - 0.22, w! + 0.22], 0.4, "towerConcrete", ROOF + 0.25),
      unit([end! - 0.45, end!], [w! - 0.22, w! + 0.22], 0.75, "towerConcrete"),
    ]),
    // Door light, door mat, brass plaque, the small black post sign by the north entrance and the blue sign on the east fence.
    { u: [TOWER.u[1], TOWER.u[1] + 0.16], w: [120.85, 121.55], y0: 4.5, h: 0.2, tone: "white" },
    onFace(BASE_FACE, [117.05, 117.75], 2.75, 0.4, 0.04, "pergolaYellow"),
    { u: [-450.4, -450.3], w: [123.1, 123.8], h: 0.85, onGround: true, tone: "iron" },
    { u: [-450.6, -449.9], w: [120.5, 121.9], h: 0.15, onGround: true, tone: "iron" },
    { u: [-449.72, -449.66], w: [132.8, 133.4], h: 0.45, rise: 0.6, onGround: true, tone: "signBlue" },
    // Lawn sculpture body, under the leaning beams in ramps (estimate).
    { u: [-461.5, -460.5], w: [88.8, 89.8], y0: 3.2, h: 1.1, tone: "stadiumTan" },
    ...lamp(-471.3, 86), ...lamp(-468.3, 99.5), ...lamp(-468, 104),
  ],
  // The red-brown lawn sculpture: a long beam reaching up to the south and two short legs.
  ramps: [
    { u: [-463.4, -460.8], w: [89, 89.6], y: [7.2, 4], tone: "zerfossRust", canopyThickness: 0.55 },
    { u: [-460.8, -459.7], w: [88.5, 89], y: [4, 2.2], tone: "zerfossRust", canopyThickness: 0.5 },
    { u: [-462.3, -461.2], w: [89.6, 90.1], y: [2.2, 4], tone: "zerfossRust", canopyThickness: 0.5 },
  ],
  stairs: [
    // West entrance: a wide landing and two low steps down to the walk.
    { u: WEST_DOOR, w: WEST.at - PROUD, axis: "w", flip: true, width: 4.4, minW: 4.4, y0: 3.15, rise: 0.45, risers: 3, rails: true, bare: true, tone: "patio" },
    // North stair from the sidewalk up to the courtyard deck, climbing west along the base wall, with a low sloped side wall.
    { u: -451.05, w: 134.6, axis: "w", width: 1.4, minW: 1.4, y0: 1.3, rise: 2.3, risers: 14, rails: true, tone: "stone",
      brickCheeks: true, slopedCheeks: true, cheekTone: "zerfossPrecast", cheekHeight: 0.12, cheekWidth: 0.2 },
  ],
  fences: [
    // Deck guard rails.
    { points: [[-451.85, 130.6], [-451.85, 134.5]], y: FLOOR1, height: 1.05, pitch: 0.16 },
    { points: [[-451.85, 136.8], [-451.85, 142.4]], y: FLOOR1, height: 1.05, pitch: 0.16 },
    // Black picket fence between the north-west lawn and the lane sidewalk.
    { points: [[-450.35, 97], [-450.35, 108.2]], height: 1.05, pitch: 0.16 },
    // The same fence between the north east sidewalk and the ivy, stopping short of the stair foot.
    { points: [[-449.75, 130.6], [-449.75, 136.6]], height: 1.05, pitch: 0.16 },
  ],
  sails: [
    { foot: FLOOR1, points: [[-453.8, 142.3, 9.4], [-457.6, 136.9, 8.4], [-460.6, 143, 7.2]] },
    { foot: FLOOR1, points: [[-458.8, 136.9, 10], [-458.4, 141.6, 7.6], [-466.4, 142.8, 8.8], [-465.3, 137.2, 7.4]] },
    { foot: FLOOR1, points: [[-465.2, 136.8, 8.4], [-468.4, 144, 7], [-471.8, 139.2, 9]] },
  ],
  patioTables: [
    { u: -461.5, w: 139.2, y: FLOOR1, tone: "iron" }, { u: -469, w: 140.4, y: FLOOR1, tone: "iron" }, { u: -455, w: 139.6, y: FLOOR1, tone: "iron" },
  ],
  walks: [{ points: [[WEST_DOOR, 97.5], [WEST_DOOR, 105.4]], width: 3.4, tone: "sidewalk" }],
  pavements: [
    // Wide aggregate sidewalk from the ivy to the lane, the apron up to the door and the yellow curb on the lane side.
    { points: [[WALK_U, 96], ...LANE_EDGE.map(([u, w]): [number, number] => [u - CURB_W, w]), [WALK_U, 136]], tone: "paving" },
    { points: [[-451, 119.4], [WALK_U, 119.4], [WALK_U, 123], [-451, 123]], tone: "paving" },
    { points: [...LANE_EDGE, ...[...LANE_EDGE].reverse().map(([u, w]): [number, number] => [u - CURB_W, w])], tone: "pergolaYellow" },
    // Paving from the sidewalk round to the stair foot.
    { points: [[WALK_U, 136], [-441.6, 135.8], [-449.6, 142.3], [-451.7, 142.3], [-451.7, 140.3], [WALK_U, 140.3]], tone: "paving" },
    // Ivy beds along the north base, either side of the entrance apron.
    { points: [[-451.7, 113.6], [WALK_U, 113.6], [WALK_U, 119.4], [-451.7, 119.4]], tone: "ivy" },
    { points: [[-451.7, 123], [WALK_U, 123], [WALK_U, 130.5], [-451.7, 130.5]], tone: "ivy" },
  ],
  // Ivy mounds along the north base, then big rounded shrubs across the west front.
  shrubs: [
    ...ivy(113.6, 119.4), ...ivy(123.1, 130.4),
    ...[-457.6, -459.6, -461.4].map((u, i) => ({ u, w: 105.6 - (i % 2) * 0.4, size: [2, 1.7, 2] as [number, number, number] })),
    ...[-469.6, -471.6].map((u) => ({ u, w: 105.6, size: [1.9, 1.6, 1.9] as [number, number, number] })),
  ],
  signs: [
    { u: WEST_DOOR - 0.3, w: WEST.at - 1.52, axis: "w", flip: true, y0: 6.6, width: 8, height: 0.72, text: "ZERFOSS STUDENT HEALTH CENTER", bg: "#b39470", fg: "#2b2118" },
  ],
};
