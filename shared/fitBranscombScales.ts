import type { FeatureWindow, Massing, Slab } from "./buildingSpecs";
import {
  BRANSCOMB_GRID, PENTHOUSE_ROOF, WALL_BRICK, along, bigWindow, dormBlock, eaveSlab, gardenWall, glazedDoor, houseRows, pier,
  plainBlock, roofRailPath, roomWindow, walkway,
} from "./branscombKit";

// Scales House (way/544597202), the NE side of Branscomb Quad along 24th Ave S, as it stood before the 2025 demolition.
// Sources: pre-demolition lidar massing (grid 58.1, read here in the quad grid 59) for volumes and heights, plans.md for layout,
// top-2017feb and top-2022sep for the roof plan and the brick walk on the 24th Ave side, Street View Jan 2025
// (sv-scales-ne-24th-ave: the +u face over the retaining wall) and the Lupton web photos 009 and 036 for the quad walk.
// Grid 59: +u NE (24th Ave side, face u -317), quad face u -331.8, +w SE. Heights are over the massing base (lowest ground,
// about 1.89 m, at the NW corner); the ground rises about 1.4 m toward the SE end.

const EAVE = 9.9; // lidar main roof
const BAY_TOP = 12.5; // lidar raised stair bays
const MAIN_U: [number, number] = [-331.8, -317], MAIN_W: [number, number] = [185.1, 243.2]; // OSM footprint in grid 59
const BAYS: [number, number][] = [[194.2, 209.1], [222.2, 235.1]]; // lidar: raised over the quad half of the roof
const BAY_U: [number, number] = [-331.8, -323.5];
const NE_BAY_U: [number, number] = [-317, -313.8], NE_BAY_W: [number, number] = [208.9, 219.4]; // central +u bay, blank brick (SV)
const END_U: [number, number] = [-329.3, -319], END_W: [number, number] = [243.2, 248.2]; // narrower +w end bay
const ROWS = houseRows(EAVE); // three rows of room windows (SV: three rows over the 24th Ave wall)
const ROOM = 4.8; // SV: about five window columns between the NW end and the central bay (24 m)

// Ground over the base where doors meet it (terrain bins, estimates): quad face at the stair doors, 24th Ave side.
const QUAD_NW = 0.75, QUAD_SE = 1.3;
// Stoop at the SE stair door (plans.md: small stoop outline), two risers up from the walk (estimate).
const STOOP_Y = QUAD_SE + 0.15;

// Doors sit between the tile window columns (4.84 m pitch from w 185.1).
const DOOR_W = [204.45, 228.6];

// The NW end meets Lupton's one storey connector (Lupton's massing, u -330 to -322, w 175 to 186.5), which is the lower, narrower
// lounge pavilion and link of plans.md; that volume is left as Lupton has it. The rest of the NW end wall (u -322 to -317) gets the
// pavilion's glazed lounge wall and a door pair onto the 24th Ave side (plans.md: double doors on both sides).
const LOUNGE_U = -318.5; // clear of the lounge door's surround, or the overlap filter drops it

// 24th Ave S retaining wall (sv-scales-ne-24th-ave): brick, pale stone coping, stepping toward Lupton, from the SE end to a corner
// pier near the central bay, where a coped return runs back to the bay; NW of it the ground is open (top-downs: lawn and planting).
// Line between the sidewalk (u -305) and the brick walk: u -307.6 (estimate). About 1.6 m, piers 1.9 (the corner pier stands a little
// over a passer-by in the photo). Only short black post tops show behind the coping, no rail.
const WALL_U = -307.6, WALL_STEPS = [216, 228, 240, 251], WALL_H = 1.6, PIER_H = 1.9;
const wallPost = ([u, w]: [number, number]): Slab =>
  ({ u: [u - 0.03, u + 0.03], w: [w - 0.03, w + 0.03], h: WALL_H + 0.25, onGround: true, tone: "iron" });

const rowsAt = (u: number, w: number, axis: "u" | "w", flip: boolean, width: number): FeatureWindow[] =>
  ROWS.y.map(y => roomWindow(u, w, axis, flip, y, ROWS.height, width));

const IN = 0.25, RAIL_Y = EAVE + 0.22;

export const BRANSCOMB_SCALES: Massing = {
  grid: BRANSCOMB_GRID, baseH: 0, closedEaves: true,
  volumes: [
    dormBlock(MAIN_U, MAIN_W, EAVE, { floors: 3, bayWidth: ROOM }),
    ...BAYS.map(w => plainBlock(BAY_U, w, BAY_TOP, { y0: EAVE, floors: 1, roofColor: PENTHOUSE_ROOF })),
    plainBlock(NE_BAY_U, NE_BAY_W, EAVE, { floors: 3 }),
    plainBlock(END_U, END_W, EAVE, { floors: 3 }),
  ],
  featureWindows: [
    // +w end bay: two wide end windows per storey (plans.md)
    ...[-326.7, -321.6].flatMap(u => rowsAt(u, END_W[1], "w", false, 2.1).map(f => ({ ...f, columns: 3 }))),
    // NW end: glazed lounge wall beside the Lupton connector
    bigWindow(LOUNGE_U, MAIN_W[0], "w", true, 0.35, 2.2, 2.5, 3),
  ],
  doors: [
    // two stair doors on the quad face, in the stair bays (plans.md)
    glazedDoor("quad-nw", MAIN_U[0], DOOR_W[0]!, "u", true, QUAD_NW),
    glazedDoor("quad-se", MAIN_U[0], DOOR_W[1]!, "u", true, STOOP_Y),
    // lounge door pair at the NW end
    glazedDoor("lounge", -321.1, MAIN_W[0], "w", true, 0.1, 1.8, 2.4),
  ],
  slabs: [
    // one continuous eave stepping round the outline: the bays' inner sides are open and the main frame is cut where they join
    ...eaveSlab(MAIN_U, MAIN_W, EAVE, 0.6, 0.22, 0.5,
      { gaps: { u1: [[NE_BAY_W[0] - 0.6, NE_BAY_W[1] + 0.6]], w1: [[END_U[0] - 0.6, END_U[1] + 0.6]] } }),
    ...eaveSlab(NE_BAY_U, NE_BAY_W, EAVE, 0.6, 0.22, 0.5, { open: ["u0"] }),
    ...eaveSlab(END_U, END_W, EAVE, 0.6, 0.22, 0.5, { open: ["w0"] }),
    // raised bays: plain grey tops with only a thin white rim (top-downs)
    ...BAYS.flatMap(w => eaveSlab(BAY_U, w, BAY_TOP, 0.15, 0.2, 0.2)),
    // quad-side covered walk, from Lupton's walk to the walk along Stapleton. The quad rises about 1.3 m toward the SE, so the roof
    // steps up twice to keep about 2.6 m clear (Lupton's is level at 4.51 over the ground datum; here 4.85, 5.4 and 6.0).
    // flush ends, so the three runs meet at w 190 and 203 instead of overlapping at two heights
    ...walkway([[-333.6, 178.8], [-333.6, 190]], 3.6, 2.96, 1, 2.6, { flush: true }),
    ...walkway([[-333.6, 190], [-333.6, 203]], 3.6, 3.51, 1, 2.6, { flush: true }),
    ...walkway([[-333.6, 203], [-333.6, 253.7]], 3.6, 4.11, 1, 2.6, { flush: true }),
    // stoop at the SE stair door
    { u: [-333.5, MAIN_U[0]], w: [DOOR_W[1]! - 1.5, DOOR_W[1]! + 1.5], y0: 0, h: STOOP_Y, foundation: true, facadeGrade: true, tone: "patio" },
    // 24th Ave retaining wall, its return to the central bay, piers at the two ends, short black post tops behind the coping
    ...gardenWall(WALL_STEPS.map((w): [number, number] => [WALL_U, w]), WALL_H, 0.4, WALL_BRICK),
    ...gardenWall([[WALL_U, WALL_STEPS[0]!], [NE_BAY_U[1], WALL_STEPS[0]!]], WALL_H, 0.4, WALL_BRICK),
    ...[WALL_STEPS[0]!, WALL_STEPS[WALL_STEPS.length - 1]!].map(w => pier(WALL_U, w, PIER_H, 0.6, WALL_BRICK)),
    ...along([WALL_U - 0.4, 217.2], [WALL_U - 0.4, 250], 1.2).map(wallPost),
  ],
  stairs: [
    // two plain risers, no cheek walls (plans: a small stoop outline only)
    { u: -333.5, w: DOOR_W[1]!, width: 2.4, flip: true, rise: STOOP_Y - (QUAD_SE - 0.1), y0: QUAD_SE - 0.1, light: true, bare: true },
  ],
  pavements: [
    { points: [[-335.4, 178.8], [-331.8, 178.8], [-331.8, 253.7], [-335.4, 253.7]], tone: "patio" }, // under the quad walk
    // brick walk on the 24th Ave side: only from the central bay to the SE end (both top-downs; lawn and planting to the NW)
    { points: [[-313.6, WALL_STEPS[0]!], [-308, WALL_STEPS[0]!], [-308, 251], [-313.6, 251]], tone: "redBrick" },
    { points: [[-317, 219.4], [-313.6, 219.4], [-313.6, 251], [-317, 251]], tone: "redBrick" },
  ],
  fences: [
    roofRailPath([
      [MAIN_U[0] + IN, BAYS[0]![0] - 0.2], [MAIN_U[0] + IN, MAIN_W[0] + IN], [MAIN_U[1] - IN, MAIN_W[0] + IN],
      [MAIN_U[1] - IN, NE_BAY_W[0]], [NE_BAY_U[1] - IN, NE_BAY_W[0] + IN], [NE_BAY_U[1] - IN, NE_BAY_W[1] - IN], [MAIN_U[1] - IN, NE_BAY_W[1]],
      [MAIN_U[1] - IN, MAIN_W[1] - IN], [END_U[1] - IN, MAIN_W[1] - IN], [END_U[1] - IN, END_W[1] - IN], [END_U[0] + IN, END_W[1] - IN],
      [END_U[0] + IN, MAIN_W[1] - IN], [MAIN_U[0] + IN, MAIN_W[1] - IN], [MAIN_U[0] + IN, BAYS[1]![1] + 0.2],
    ], RAIL_Y),
    roofRailPath([[MAIN_U[0] + IN, BAYS[0]![1] + 0.2], [MAIN_U[0] + IN, BAYS[1]![0] - 0.2]], RAIL_Y),
  ],
  bayWidth: ROOM,
};
