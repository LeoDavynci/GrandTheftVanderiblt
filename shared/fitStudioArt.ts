import type { FittedDoor, Massing, Pavement, Slab, Volume } from "./buildingSpecs";
import { gridPoint, toGrid } from "./grid";

// E. Bronson Ingram Studio Art Center, OSM relation/10033309. References: data/reference/e-bronson-ingram-studio-art-center (Google Earth 3D
// 10/2025, Street View, floor plan notes). The building grid runs along the angled studio wing (its north-west face bears 58.9 degrees), so
// u runs north-east along the studio and w runs south-east across it. The long south wing bears 97.1 degrees; its parts are laid out in
// that wing's own grid (u east, w south) and turned onto this grid by wingBox. The rotunda sits where the two wings meet.
// Heights: lidar (public/world/lidar-massing.json, rmse 1.2 m) gives the rotunda 17.6, the studio roof 15.9 to 19.5 with the clerestories,
// the long wing about 15, the link 14.4 and the north-west gallery 5.8 to 6. Splits marked "estimate" are read from the Earth frames.
const GRID = 58.88;
const WING = 97.08; // long wing south face bearing (OSM)
const TURN = WING - GRID;

/** A point given in the long wing's grid, in this building's grid. */
function fromWing(u: number, w: number): [number, number] {
  const [x, z] = gridPoint(WING, u, w);
  return toGrid(GRID, x, z);
}

/** A long wing box (u, w in the wing grid) turned onto the building grid. */
function wingBox(u: [number, number], w: [number, number], eave: number, options: Partial<Volume> = {}): Volume {
  const [uc, wc] = fromWing((u[0] + u[1]) / 2, (w[0] + w[1]) / 2);
  const du = (u[1] - u[0]) / 2, dw = (w[1] - w[0]) / 2;
  return { u: [uc - du, uc + du], w: [wc - dw, wc + dw], turn: TURN, eave, roof: "flat", bands: [], ...options };
}

/** A slab given in the wing grid. */
function wingSlab(u: [number, number], w: [number, number], y0: number, h: number, tone: Slab["tone"]): Slab {
  const [uc, wc] = fromWing((u[0] + u[1]) / 2, (w[0] + w[1]) / 2);
  const du = (u[1] - u[0]) / 2, dw = (w[1] - w[0]) / 2;
  return { u: [uc - du, uc + du], w: [wc - dw, wc + dw], turn: TURN, y0, h, tone };
}

// Rotunda: circle fitted to the 41 OSM arc vertices (centre local -259.27, -484.51, radius 7.42, residual 0.02 m).
const [ROT_U, ROT_W] = toGrid(GRID, -259.27, -484.51);
const ROT_R = 7.42;
const ROT_SIDES = 16; // one window group per face, about 2.9 m (Street View W_s shows paired lights about 4 m apart)
const ROT_EAVE = 17.2; // wall top; the cast-stone cornice ring carries it to the lidar 17.6
const LOGGIA_TOP = 4.3, LOGGIA_DEPTH = 2.5;

/** Polygon of `sides` around the rotunda centre, in the building grid. */
function rotundaRing(radius: number, sides = ROT_SIDES): [number, number][] {
  return Array.from({ length: sides }, (_, i) => {
    const a = (2 * Math.PI * (i + 0.5)) / sides;
    return [ROT_U + radius * Math.cos(a), ROT_W + radius * Math.sin(a)];
  });
}

function ringVolume(radius: number, eave: number, options: Partial<Volume>, sides = ROT_SIDES): Volume {
  return { u: [ROT_U - radius, ROT_U + radius], w: [ROT_W - radius, ROT_W + radius], outline: rotundaRing(radius, sides), eave, roof: "flat", bands: [], ...options };
}

/** Point at compass bearing (degrees) and distance from the rotunda centre, in the building grid. */
function aroundRotunda(bearing: number, r: number): [number, number] {
  const a = ((bearing - GRID) * Math.PI) / 180;
  return [ROT_U + r * Math.cos(a), ROT_W + r * Math.sin(a)];
}

// Studio wing (building grid). North-west face w 276.9 (OSM), gallery lean-to out to it from the studio wall at w 282.6 (lidar boxes),
// studio south-east face about w 298 (OSM steps 295.4 to 301), south-west gable end on the court at u -450.7 (OSM courtyard hole),
// north-east end u -415.25 in OSM, carried 1.5 m further to the Earth outline (earth-low-from-ne, round 1 validator).
const STUDIO_NW = 282.6, STUDIO_SE = 298.0, STUDIO_SW = -450.7, STUDIO_NE = -413.75;
const GALLERY_NW = 276.9, GALLERY_WALL = 278.9; // the outer 2 m is an open canopy on piers (plan notes: piers at regular spacing)
const STUDIO_EAVE = 15.4; // estimate between lidar 15.9 (which averages in the clerestories) and Earth mid-from-n, eave just under the clerestory sills
const STUDIO_RIDGE = 1.8; // estimate, ridge at 17.2 just under the clerestory roofs
const CLERE_HIGH = STUDIO_EAVE + 3.5, CLERE_LOW = STUDIO_EAVE + 0.5; // faces 3.5 m above the eave (validator round 1: 4.5 m read too tall)
const CLERESTORIES = [-446.1, -437.9, -429.7, -421.5]; // four across the roof in earth-top and earth-mid-from-n
const CLERE_HALF = 2.3;
const GALLERY_GRADE = 1.2 / (STUDIO_NW - GALLERY_NW);

// Long wing (wing grid): south face w 520.62 and north face w 510.05 (OSM), east end u -137.0 (OSM). The darker link next to the rotunda
// runs to u -184.5 (lidar box edge -188.8 to -179.3, Earth low-from-sw shows its pale flat roof about a third of the way along).
const WING_N = 510.05, WING_S = 520.62, WING_E = -137.0, LINK_E = -184.5;
const WING_SPLIT = 9.6; // two 4.8 m storeys under the top storey (Street View S_near), estimate
// One low dark slope rising to the north at about 8 degrees with a square brick east end (earth-low-from-se, earth-mid-from-s). The lidar
// mean of 14.9 to 15.2 puts the south eave at 14.0 and the north eave at 15.5 (estimate).
const WING_EAVE = 14.0, WING_RISE = Math.tan((8 * Math.PI) / 180) * (WING_S - WING_N);
const WING_BAY = 4.3;
const EYEBROWS = [-178.0, -170.0, -162.0, -154.0, -146.0, -140.5]; // six, spread along the slope (estimate) // about 11 window bays along the south face (earth-low-from-se)

const volumes: Volume[] = [
  // Rotunda: loggia storey and three window storeys, cast-stone cornice ring and a low drum on the roof (earth-low-from-sw).
  // The loggia: a glazed core recessed 2.5 m behind 1 m brick piers (Street View W_s); the window storeys stand on the piers.
  ringVolume(ROT_R, ROT_EAVE, { y0: LOGGIA_TOP, facade: "brick_sac_rotunda", floors: 3, bayWidth: 2.9, roofColor: "membrane" }),
  ringVolume(ROT_R - LOGGIA_DEPTH, LOGGIA_TOP, { facade: "stadium_glass", floors: 1, bayWidth: 2.4, roofColor: "membrane" }),
  ringVolume(ROT_R + 0.3, 17.6, { y0: 16.8, solidWall: "white", roofColor: "membrane" }, 32),
  ringVolume(2.4, 18.2, { y0: 17.0, solidWall: "white", roofColor: "membrane" }, 24), // drum height an estimate

  // Long wing: dark brick link with a tall glass slot, then two window storeys and the top storey under a low gable.
  wingBox([-196, LINK_E], [WING_N, WING_S], 14.4, { facade: "brick_sac_dark", roofColor: "membrane" }),
  wingBox([LINK_E, WING_E], [WING_N, WING_S], WING_SPLIT, { facade: "brick_sac", groundFacade: "brick_sac_ground", floors: 2, bayWidth: WING_BAY }),
  wingBox([LINK_E, WING_E], [WING_N, WING_S], WING_EAVE, { y0: WING_SPLIT, facade: "brick_sac_top", floors: 1, bayWidth: WING_BAY }),
  // Monopitch roof: falls south (+w in the wing grid); its walls are plain brick, a square-topped east end.
  wingBox([LINK_E, WING_E], [WING_N, WING_S], WING_EAVE + WING_RISE, { y0: WING_EAVE - 0.05, slopeW: -WING_RISE, facade: "brick_sac_plain", roofColor: "slate", smoothRoof: false }),

  // Studio wing: gallery lean-to on the north-west face, the gabled studio block, four clerestory monitors across its roof.
  // Gallery roof plane 5.4 m at the canopy edge rising to 6.6 m at the studio wall (lidar 5.8 to 6); the canopy is a thin dark metal edge.
  { u: [-467, STUDIO_NE], w: [GALLERY_WALL, STUDIO_NW], eave: 5.4 + GALLERY_GRADE * (GALLERY_WALL - GALLERY_NW), slopeW: GALLERY_GRADE * (STUDIO_NW - GALLERY_WALL), roof: "flat", facade: "brick_sac_ground", floors: 1, bayWidth: 3.7, roofColor: "slate", smoothRoof: false, bands: [] },
  { u: [-467, STUDIO_NE], w: [GALLERY_NW, GALLERY_WALL + 0.05], y0: 5.1, eave: 5.4, slopeW: GALLERY_GRADE * (GALLERY_WALL + 0.05 - GALLERY_NW), roof: "flat", solidWall: "stadiumCharcoal", roofColor: "slate", smoothRoof: false },
  { u: [STUDIO_SW, STUDIO_NE], w: [STUDIO_NW, STUDIO_SE], eave: STUDIO_EAVE, roof: "gable", ridge: STUDIO_RIDGE, ridgeAlong: "u", facade: "brick_sac", floors: 3, bayWidth: 4.4, roofColor: "slate", bands: [] },
  ...CLERESTORIES.map((u): Volume => ({
    u: [u - CLERE_HALF, u + CLERE_HALF], w: [STUDIO_NW, STUDIO_SE], y0: STUDIO_EAVE - 1.2, eave: CLERE_HIGH, slopeW: CLERE_LOW - CLERE_HIGH,
    roof: "flat", facade: "brick_sac_plain", roofColor: "slate", smoothRoof: false, bands: [],
  })),
  // Sloped glazed bay on the studio's south-east wall, about 6 m wide, glass leaning out from 12.5 m at the wall to 9.5 m (earth-low-from-se, estimate).
  { u: [-424.5, -418.5], w: [STUDIO_SE - 0.3, STUDIO_SE + 2.5], eave: 12.5, slopeW: -3.0, roof: "flat", facade: "stadium_glass", floors: 3, bayWidth: 2.0, roofColor: "slateBlue" },
  // North-east end bay (OSM notch to u -412.1) and a brick stair block beside the glazed stair tower on the yard side (estimates from
  // earth-mid-from-e and Street View E_near).
  { u: [STUDIO_NE - 0.5, -410.6], w: [287.3, 295.5], eave: 12.0, roof: "flat", facade: "brick_sac_plain", roofColor: "membrane", bands: [] },
  { u: [-432.7, -425.0], w: [STUDIO_SE - 1.5, 300.95], eave: 16.0, roof: "flat", facade: "stadium_glass", floors: 4, bayWidth: 2.6, roofColor: "membrane" },
  { u: [-441.0, -435.5], w: [STUDIO_SE - 2.0, 299.6], eave: 16.8, roof: "flat", facade: "brick_sac_plain", roofColor: "membrane", bands: [] },
];

// Stepped amphitheatre wrapping the south-west of the rotunda (Street View W_s, plan notes): a landing 2.5 m deep at the loggia floor, then
// seven curved steps 0.8 m deep down to the plaza, eight 0.17 m risers in all (validator round 1 from W_s). The east ends stop on the long
// wing's south face line.
const STEP_RISE = 0.17, STEPS = 7, LANDING = 2.5, TREAD = 0.8;
const STEP_FROM = 160, STEP_TO = 330; // compass bearings from the rotunda centre, clockwise through west

function stepRing(radius: number): [number, number][] {
  const n = 40;
  const arc = Array.from({ length: n + 1 }, (_, i) => aroundRotunda(STEP_FROM + ((STEP_TO - STEP_FROM) * i) / n, radius));
  return [[ROT_U, ROT_W], ...arc.map(([u, w]): [number, number] => {
    const [x, z] = gridPoint(GRID, u, w);
    const [wu, ww] = toGrid(WING, x, z);
    if (ww <= WING_S) return [u, w];
    const [cx, cz] = gridPoint(WING, wu, WING_S); // clamp onto the south face line
    return toGrid(GRID, cx, cz);
  })];
}

const steps: Pavement[] = Array.from({ length: STEPS + 1 }, (_, i): Pavement => ({
  points: stepRing(ROT_R + LANDING + (STEPS - i) * TREAD).reverse(),
  y: (i + 1) * STEP_RISE, tone: "paving", foundation: true,
}));

// Paved plaza outside the gallery (plan notes: square paving grid, low wall, steps at its far west corner). Extent is an estimate.
const plaza: Pavement = { points: [[-462, GALLERY_NW], [-418, GALLERY_NW], [-418, 266], [-458, 266]], tone: "paving" };

// Yard wall closing the service yard between the long wing's east end and the studio's north-east corner (Street View E_near), 2.8 m
// (estimate), with a 1.5 m gate opening near its north end.
function wallBetween(a: [number, number], b: [number, number], h: number, thick: number): Slab {
  const [ax, az] = gridPoint(GRID, ...a), [bx, bz] = gridPoint(GRID, ...b);
  const length = Math.hypot(bx - ax, bz - az), bearing = (Math.atan2(bx - ax, bz - az) * 180) / Math.PI;
  const [uc, wc] = toGrid(GRID, (ax + bx) / 2, (az + bz) / 2);
  return { u: [uc - length / 2, uc + length / 2], w: [wc - thick / 2, wc + thick / 2], turn: bearing - GRID, y0: 0, h, tone: "sacBrick", foundation: true };
}
const YARD_A = toGrid(GRID, -201.9, -488.92), YARD_B = toGrid(GRID, -201.1, -465.55); // OSM corners
const GATE: [[number, number], [number, number]] = [toGrid(GRID, -201.4, -472.75), toGrid(GRID, -201.35, -471.25)];

const slabs: Slab[] = [
  wingSlab([-192.5, -191.6], [WING_S, WING_S + 0.12], 0.3, 13.8, "glass"), // 0.9 m glass slot, base to eave, in the dark link (Street View W_s)
  ...CLERESTORIES.map((u): Slab => ({ u: [u - 1.9, u + 1.9], w: [STUDIO_NW - 0.14, STUDIO_NW - 0.02], y0: STUDIO_EAVE + 0.3, h: 2.9, tone: "glass" })),
  wallBetween(YARD_A, GATE[0], 2.8, 0.4),
  wallBetween(GATE[1], YARD_B, 2.8, 0.4),
  // Dark standing-seam fascia band, 1.6 m, over the top storey windows on the south face (Street View S_near, earth-low-from-se).
  wingSlab([LINK_E, WING_E], [WING_S, WING_S + 0.15], WING_EAVE - 1.6, 1.6, "stadiumCharcoal"),
  // Six eyebrow clerestory dormers on the south roof slope (earth-low-from-se, earth-mid-from-s): dark metal hood and a low glass strip.
  ...EYEBROWS.flatMap((u): Slab[] => [
    wingSlab([u - 1.2, u + 1.2], [WING_S - 2.0, WING_S - 0.1], WING_EAVE - 0.2, 1.25, "stadiumCharcoal"),
    wingSlab([u - 1.0, u + 1.0], [WING_S - 0.12, WING_S], WING_EAVE + 0.15, 0.8, "glass"),
  ]),
  // Rotunda loggia piers, 1 m wide and 0.6 m deep at each face corner, carrying the window storeys.
  ...Array.from({ length: ROT_SIDES }, (_, i): Slab => {
    const a = (2 * Math.PI * (i + 0.5)) / ROT_SIDES, r = ROT_R - 0.3; // at the face corners, under the brick between window groups
    const u = ROT_U + r * Math.cos(a), w = ROT_W + r * Math.sin(a);
    return { u: [u - 0.3, u + 0.3], w: [w - 0.5, w + 0.5], turn: (a * 180) / Math.PI, y0: 0, h: LOGGIA_TOP, tone: "sacBrick", foundation: true };
  }),
  // Gallery canopy piers, 14 at about 3.6 m (plan notes).
  ...Array.from({ length: 14 }, (_, i): Slab => {
    const u = -463.5 + i * ((STUDIO_NE - 1.5 - -463.5) / 13);
    return { u: [u - 0.25, u + 0.25], w: [GALLERY_NW + 0.2, GALLERY_NW + 0.7], y0: 0, h: 5.15, tone: "sacBrick", foundation: true };
  }),
];

/** Door facing the compass bearing on the rotunda wall. */
function rotundaDoor(name: string, bearing: number, y: number): FittedDoor {
  const [u, w] = aroundRotunda(bearing, ROT_R - LOGGIA_DEPTH);
  return { name, u, w, y, width: 2.4, height: 2.5, turn: bearing - GRID, glazed: true };
}

const [EAST_U, EAST_W] = fromWing(WING_E, 516.5);
const doors: FittedDoor[] = [
  rotundaDoor("rotunda", 235, (STEPS + 1) * STEP_RISE), // 8 ft double doors behind the loggia (web fact), at the landing
  { name: "east", u: EAST_U, w: EAST_W, y: 0, width: 1.8, height: 2.4, turn: TURN, glazed: true },
];

export const STUDIO_ART: Massing = {
  grid: GRID, baseH: 0, closedEaves: true, volumes, slabs, doors,
  pavements: [plaza, ...steps],
};

// Camera helpers for tests/e2e/views.ts.
export const STUDIO_ART_DOORS = doors.map((d) => ({ name: d.name ?? "", u: d.u, w: d.w, bearing: GRID + (d.turn ?? 0) }));
