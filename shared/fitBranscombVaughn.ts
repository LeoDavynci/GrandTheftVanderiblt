import type { FeatureWindow, Massing, Slab, SlabTone } from "./buildingSpecs";
import {
  BRANSCOMB_GRID, PENTHOUSE_ROOF, WALL_BRICK, arcPoints, bigWindow, chordTurn, dormBlock, eaveSlab, glazedDoor, houseRows, latticePost,
  plainBlock, planter, polylineSlabs, railing, roofRailPath, roomWindow, walkway,
} from "./branscombKit";

// Vaughn House (way/544597204), the SW side of Branscomb Quad, as it stood before the 2025 demolition. Not the historic
// Vaughn Home (way/544597162, shared/fitVaughn.ts).
// Sources: pre-demolition lidar massing (grid 58.3, read here in the quad grid 59) for volumes and heights, plans.md for layout,
// top-2017feb and top-2022sep for the roof plan, and the Street View and web photos of its sister houses (Scales, Stapleton, Lupton)
// for appearance: no direct ground photo of Vaughn was found, so its look is the shared Branscomb look.
// Grid 59: +u NE (quad side is the +u face, u -375), +w SE. Heights are over the massing base (lowest ground, about 1.56 m;
// the site is flat within 0.2 m).

const EAVE = 9.5; // lidar main roof
const BAY_TOP = 12.1; // lidar raised stair bays
const MAIN_U: [number, number] = [-388.8, -375], MAIN_W: [number, number] = [186.6, 243.5]; // OSM footprint in grid 59
const BAYS: [number, number][] = [[194.7, 208.6], [222.7, 236.6]]; // lidar: raised over the quad half of the roof
const BAY_U: [number, number] = [-381.5, -375];
const SW_BAY_U: [number, number] = [-391.8, -388.8], SW_BAY_W: [number, number] = [209.8, 218.8]; // central -u bay, 3 m out (plans, lidar)
// narrower +w end bay: the quad side steps in about 1.9 m (top-downs)
const END_U: [number, number] = [-386.3, -376.9], END_W: [number, number] = [243.5, 248.5]; // narrower +w end bay
const ROWS = houseRows(EAVE); // three rows of room windows, sills about 0.89, 4.05, 7.22
const ROOM = 4.8; // window pitch read from sv-scales-ne-24th-ave (the sister house): about 5 columns over 24 m

// Stapleton's one storey entrance wing (u -385.2 to -376, w 248.5 to 257.4, lidar 4.1 over Stapleton's base, 0.12 m higher than
// this one) abuts the +w end. Its roof is the terrace about 9 m deep that the end bay doors open onto (plans.md), so the terrace
// deck is at about 4.22 here.
const TERRACE_Y = 4.22;
const TERRACE_U: [number, number] = [-385.2, -376], TERRACE_W: [number, number] = [248.5, 257.4];

// Bowed one storey entrance bay at the -w (NW) end (plans.md). The Market's dining arm stands 1.6 m away (w 185), so the bow is
// shallow: chord 8.4 m on the end wall, sagitta 0.4 m (leaves 1.2 m to walk up to the door), five facets, doors in the middle one.
// Radius (4.2^2 + 0.4^2) / 0.8 = 22.25, half angle asin(4.2 / 22.25).
const BOW_CENTER: [number, number] = [-384, 208.45], BOW_R = 22.25, BOW_HALF = 10.88, BOW_EAVE = 3.4; // eave estimate, as Lupton's lounge bay
const bowPoints = arcPoints(BOW_CENTER, BOW_R, -BOW_HALF, BOW_HALF, 5);
const bowFacets = bowPoints.slice(1).map((b, i) => {
  const a = bowPoints[i]!;
  return { u: (a[0] + b[0]) / 2, w: (a[1] + b[1]) / 2, turn: chordTurn(a, b) };
});
const bow: Slab[] = [
  ...polylineSlabs(bowPoints, 0.35, 0.35, { y0: BOW_EAVE - 0.35, tone: "white" }), // white fascia (as Lupton's bay)
  ...bowPoints.map(([u, w], i): Slab => latticePost(u, w + 0.1, BOW_EAVE - 0.35, [0.4, 0.3],
    chordTurn(bowPoints[Math.max(0, i - 1)]!, bowPoints[Math.min(bowPoints.length - 1, i + 1)]!))),
];

// Room windows of the plain volumes, one per room on each row.
const rowsAt = (u: number, w: number, axis: "u" | "w", flip: boolean, rows: number[], width = 1.2): FeatureWindow[] =>
  rows.map(y => roomWindow(u, w, axis, flip, y, ROWS.height, width));

const MAIN_RAIL_Y = EAVE + 0.22, IN = 0.25;
// Quad walk: the top-downs show a brown-red membrane (as the main roof) reaching about 2 m past the eave, on a thin white edge.
const WALK_U = -373.7, WALK_WIDTH = 2.6;
const MEMBRANE: SlabTone = "recBrown"; // the roof membrane tone (kit ROOF) as a slab tone: walk top and terrace deck
// Basement areaway stair in the -u inner corner at the +w end (both top-downs): a dark well behind a low white-coped brick wall.
const AREA_U: [number, number] = [-390.5, END_U[0]], AREA_W: [number, number] = [MAIN_W[1], END_W[1]];
// Brick paved court between the Market and the -w half of the -u face (both top-downs); the -u side walk (OSM sidewalk at u -393.8)
// is red brick from the court to about w 232.
const COURT_U: [number, number] = [-398.5, MAIN_U[0]], COURT_W: [number, number] = [187, 208];
const PATH_U: [number, number] = [-394.8, -392.8];
// end windows: wide, so three lights each (the plans' wide end rooms; the sister houses' tile has two lights per 1.2 m window)
const endWindow = (u: number, y: number, height: number, width: number): FeatureWindow =>
  ({ ...roomWindow(u, END_W[1], "w", false, y, height, width), columns: 3 });

export const BRANSCOMB_VAUGHN: Massing = {
  grid: BRANSCOMB_GRID, baseH: 0, closedEaves: true,
  volumes: [
    dormBlock(MAIN_U, MAIN_W, EAVE, { floors: 3, bayWidth: ROOM }),
    // raised stair bays: blank brick boxes on the quad half of the roof, flush with the quad face, grey roofs in both top-downs
    ...BAYS.map(w => plainBlock(BAY_U, w, BAY_TOP, { y0: EAVE, floors: 1, roofColor: PENTHOUSE_ROOF })),
    // central -u bay: lounge on the ground storey, rooms over it
    plainBlock(SW_BAY_U, SW_BAY_W, EAVE, { floors: 3 }),
    // narrower +w end bay, two wide end windows per storey (plans.md)
    plainBlock(END_U, END_W, EAVE, { floors: 3 }),
    // bowed entrance bay on the -w end
    plainBlock([-388.2, -379.8], [186.2, 187], BOW_EAVE, { outline: [...bowPoints, [-379.8, 187], [-388.2, 187]], floors: 1 }),
  ],
  featureWindows: [
    // -u bay: two rooms on rows 2 and 3, a wide three-light lounge window on the ground storey
    ...rowsAt(SW_BAY_U[0], 212, "u", true, ROWS.y.slice(1)), ...rowsAt(SW_BAY_U[0], 216.6, "u", true, ROWS.y.slice(1)),
    bigWindow(SW_BAY_U[0], 214.3, "u", true, 0.6, 5.4, 2.3, 3),
    // +w end: two wide end windows on the top row, and on the terrace storey either side of the terrace doors (deck over row 1)
    ...[-384.3, -378.9].flatMap(u => [
      endWindow(u, ROWS.y[2]!, ROWS.height, 2.1),
      endWindow(u, TERRACE_Y + 0.75, ROWS.height - 0.2, 1.8),
    ]),
    // bow: one tall light per facet except the door facet
    ...bowFacets.filter((_, i) => i !== 2).map(f => bigWindow(f.u, f.w, "w", true, 0.55, 1.3, 2.3, 2, f.turn)),
  ],
  doors: [
    // two stair doors near the third points of the quad face (plans.md), in the stair bays between window columns, under the walk
    glazedDoor("quad-nw", MAIN_U[1], 200.8, "u", false, 0.05),
    glazedDoor("quad-se", MAIN_U[1], 229.3, "u", false, 0.05),
    // entrance in the middle facet of the bow, facing the Market arm's doors across the link
    glazedDoor("bow", bowFacets[2]!.u, bowFacets[2]!.w, "w", true, 0.05, 1.6, 2.4),
    // end bay doors onto the terrace over Stapleton's entrance wing
    glazedDoor("terrace", (END_U[0] + END_U[1]) / 2, END_W[1], "w", false, TERRACE_Y, 1.8, 2.3),
  ],
  slabs: [
    // one continuous eave stepping round the outline: the bays' inner sides are open and the main frame is cut where they join
    ...eaveSlab(MAIN_U, MAIN_W, EAVE, 0.6, 0.22, 0.5,
      { gaps: { u0: [[SW_BAY_W[0] - 0.6, SW_BAY_W[1] + 0.6]], w1: [[END_U[0] - 0.6, END_U[1] + 0.6]] } }),
    ...eaveSlab(SW_BAY_U, SW_BAY_W, EAVE, 0.6, 0.22, 0.5, { open: ["u1"] }),
    ...eaveSlab(END_U, END_W, EAVE, 0.6, 0.22, 0.5, { open: ["w0"] }),
    // raised bays: plain grey tops with only a thin white rim (top-downs)
    ...BAYS.flatMap(w => eaveSlab(BAY_U, w, BAY_TOP, 0.15, 0.2, 0.2)),
    ...bow,
    // canopy over the link between the bow and the Market arm: grey-green metal roof in both top-downs (3.6 m estimate)
    { u: [-389.2, -375], w: [184.9, 186.7], y0: 3.6, h: 0.22, tone: "recTeal" },
    // quad-side covered walk along the +u face, continuing from Lupton's walk past the Market arm's glazed end (roof level with
    // Lupton's: 4.51 over the ground datum)
    ...walkway([[WALK_U, 178.8], [WALK_U, 248.5]], WALK_WIDTH, 2.95, -1, 2.6, { flush: true, top: MEMBRANE }),
    // terrace deck on Stapleton's entrance wing roof
    { u: [TERRACE_U[0] + 0.3, TERRACE_U[1] - 0.3], w: [TERRACE_W[0] + 0.1, TERRACE_W[1] - 0.3], y0: TERRACE_Y, h: 0.06, tone: MEMBRANE },
    // small planter in front of the -u lounge bay (plans.md), between the bay and the walk
    planter([PATH_U[1], SW_BAY_U[0]], [210.6, 218], 0.5),
    // planting bed along the -u wall SE of the bay (2017 top-down)
    { u: [-391.2, MAIN_U[0]], w: [219.2, 228], h: 0.4, onGround: true, tone: "mulch", cap: true, capTone: "brick" },
    // areaway: dark floor and the coped wall on its two open sides (open toward -w, where the steps go down)
    { u: [AREA_U[0], AREA_U[1]], w: [AREA_W[0], AREA_W[1]], h: 0.04, onGround: true, tone: "deck" },
    { u: [AREA_U[0] - 0.3, AREA_U[0]], w: [AREA_W[0], AREA_W[1] + 0.3], h: 0.9, onGround: true, tone: WALL_BRICK, cap: true, capTone: "white" },
    { u: [AREA_U[0], AREA_U[1]], w: [AREA_W[1], AREA_W[1] + 0.3], h: 0.9, onGround: true, tone: WALL_BRICK, cap: true, capTone: "white" },
  ],
  pavements: [
    { points: [[-375, 178.8], [-372.2, 178.8], [-372.2, 248.5], [-375, 248.5]], tone: "patio" }, // paving under the quad walk
    { points: [[COURT_U[0], COURT_W[0]], [COURT_U[1], COURT_W[0]], [COURT_U[1], COURT_W[1]], [COURT_U[0], COURT_W[1]]], tone: "redBrick" },
    { points: [[PATH_U[0], COURT_W[1]], [PATH_U[1], COURT_W[1]], [PATH_U[1], 232], [PATH_U[0], 232]], tone: "redBrick" },
  ],
  fences: [
    // roof railing round the main roof, broken where the raised bays sit on the +u edge, round the -u bay and the +w end bay
    roofRailPath([
      [MAIN_U[1] - IN, BAYS[0]![0] - 0.2], [MAIN_U[1] - IN, MAIN_W[0] + IN], [MAIN_U[0] + IN, MAIN_W[0] + IN],
      [MAIN_U[0] + IN, SW_BAY_W[0]], [SW_BAY_U[0] + IN, SW_BAY_W[0] + IN], [SW_BAY_U[0] + IN, SW_BAY_W[1] - IN], [MAIN_U[0] + IN, SW_BAY_W[1]],
      [MAIN_U[0] + IN, MAIN_W[1] - IN], [END_U[0] + IN, MAIN_W[1] - IN], [END_U[0] + IN, END_W[1] - IN], [END_U[1] - IN, END_W[1] - IN],
      [END_U[1] - IN, MAIN_W[1] - IN], [MAIN_U[1] - IN, MAIN_W[1] - IN], [MAIN_U[1] - IN, BAYS[1]![1] + 0.2],
    ], MAIN_RAIL_Y),
    roofRailPath([[MAIN_U[1] - IN, BAYS[0]![1] + 0.2], [MAIN_U[1] - IN, BAYS[1]![0] - 0.2]], MAIN_RAIL_Y),
    // terrace railings along the two open sides of the wing roof
    railing([[TERRACE_U[1] - 0.15, TERRACE_W[0]], [TERRACE_U[1] - 0.15, TERRACE_W[1] - 0.2]], TERRACE_Y, 1.0, 1.6),
    railing([[TERRACE_U[0] + 0.15, TERRACE_W[0]], [TERRACE_U[0] + 0.15, TERRACE_W[1] - 0.2]], TERRACE_Y, 1.0, 1.6),
  ],
  bayWidth: ROOM,
};
