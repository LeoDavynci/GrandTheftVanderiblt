import type { FeatureWindow, FittedDoor, Massing, Slab } from "./buildingSpecs";
import {
  BRANSCOMB_GRID, PENTHOUSE_ROOF, WALL_BRICK, along, bigWindow, bollard, dormBlock, eaveSlab, gardenWall, glazedDoor, houseRows, pier,
  plainBlock, roofRailPath, roomWindow, walkway,
} from "./branscombKit";

// Stapleton House (way/1052134886), the SE side of Branscomb Quad, as it stood before the 2025 demolition (restored to the map in
// tools/build/demolished.ts). Sources: pre-demolition lidar massing (grid 58.8, read here in the quad grid 59) for volumes and
// heights, plans.md for layout, top-2017feb and top-2022sep for the roof plan, Street View Jan 2025 (sv-stapleton-ne-24th-ave:
// the SE face and NE stair bay from the 24th Ave end of the walk along it; sv-south-kirkland-pl: distant, from the south) and the
// Lupton web photos 009 and 036 for the quad walk.
// Grid 59: +u NE, +w SE; quad face w 257.4, SE face w 271.2. Heights are over the massing base (lowest ground, about 1.68 m, at the
// SW end); the ground rises about 1.7 m toward the NE end.

const EAVE = 10.1; // lidar main roof
const BAY_TOP = 13.3; // lidar stair bays
const MAIN_U: [number, number] = [-388.5, -316.7], MAIN_W: [number, number] = [257.4, 271.2]; // OSM footprint in grid 59
const BAYS: [number, number][] = [[-375, -361.4], [-343.7, -330.3]]; // stair bays on the SE face, 3.5 m out (OSM)
const BAY_W: [number, number] = [268.3, 274.7]; // lidar raised box reaches 3 m in over the main roof
const WING_U: [number, number] = [-385.2, -376], WING_W: [number, number] = [248.5, 257.4], WING_EAVE = 4.1; // lidar entrance wing
const SW_BAY_W: [number, number] = [261.8, 266.8], SW_BAY_OUT = -389.2; // shallow projecting window bay on the SW end (estimate)
const ROWS = houseRows(EAVE);
const ROOM = 5.1; // plans.md: about 14 rooms along the 71.8 m quad face

// Ground over the base (terrain bins): NE end about 1.6, the SE walk at the NE stair bay about 2.0.
const NE_GROUND = 1.6, SE_YARD = 1.6;

// Walk along the SE face (sidewalk at w 279) from 24th Ave: brick garden wall with stone coping and piers on its building side, dark
// bollards along the wall (sv-stapleton-ne-24th-ave). Wall line w 276.3, about 1.1 m (estimates).
const WALL_W = 276.3, STAIR_U = -328.6;

const rowsAt = (u: number, w: number, axis: "u" | "w", flip: boolean, width: number): FeatureWindow[] =>
  ROWS.y.map(y => roomWindow(u, w, axis, flip, y, ROWS.height, width));
const plainDoor = (name: string, u: number, w: number, axis: "u" | "w", flip: boolean, y: number): FittedDoor =>
  ({ name, u, w, axis, flip, y, width: 1.0, height: 2.2 });

const IN = 0.25, RAIL_Y = EAVE + 0.22;
// NE stair bay, its +u return face (sv-stapleton-ne-24th-ave): a column of narrow stair windows near the outer corner, level with the
// room rows, and a solid light grey service door at its foot (the photo shows separate lights, not one continuous strip).
const STAIR_WIN_W = 273.9, SERVICE_W = 272.2;
// Bollards: one line across the mouth of the walk, parallel to 24th Ave, in front of the wall end; yellow band at the top (SV).
const bollardBanded = ([u, w]: [number, number]): Slab[] => [
  bollard(u, w),
  { u: [u - 0.085, u + 0.085], w: [w - 0.085, w + 0.085], y0: 0.72, h: 0.12, onGround: true, tone: "pergolaYellow" },
];
// Quad walk roof: level with Vaughn's and Lupton's (4.53 over the ground datum) on the low part, then up to Scales' 6.0 past the
// grade step across the quad (u -346 to -340, about 1 m, terrain bins).
const WALK_LOW = 2.85, WALK_HIGH = 4.32, STEP_U = -341;

export const BRANSCOMB_STAPLETON: Massing = {
  grid: BRANSCOMB_GRID, baseH: 0, closedEaves: true,
  volumes: [
    dormBlock(MAIN_U, MAIN_W, EAVE, { floors: 3, bayWidth: ROOM }),
    // stair bays: blank brick (SV), rising one storey part over the roof
    ...BAYS.map(u => plainBlock(u, BAY_W, BAY_TOP, { floors: 4, roofColor: PENTHOUSE_ROOF })),
    // one storey entrance wing toward the quad; its roof is Vaughn House's terrace (shared/fitBranscombVaughn.ts)
    plainBlock(WING_U, WING_W, WING_EAVE, { floors: 1 }),
    plainBlock([SW_BAY_OUT, MAIN_U[0]], SW_BAY_W, EAVE - 0.4, { floors: 3 }),
  ],
  featureWindows: [
    // entrance wing glazed wall on its quad (+u) side (plans.md)
    // (clear of the door's surround, or the overlap filter drops it)
    bigWindow(WING_U[1], 254.4, "u", false, 0.5, 5.0, 2.6, 4),
    // NE stair bay return: narrow stair windows
    ...ROWS.y.map(y => roomWindow(BAYS[1]![1], STAIR_WIN_W, "u", false, y + SE_YARD * 0.5, ROWS.height, 0.7)).map(f => ({ ...f, columns: 1 })),
    // SW end window bay: wide windows per storey (plans.md: wider end rooms)
    ...rowsAt(SW_BAY_OUT, (SW_BAY_W[0] + SW_BAY_W[1]) / 2, "u", true, 3.2),
  ],
  doors: [
    // entrance wing doors at its far (quad) end (plans.md), steps inside up to floor 1
    glazedDoor("wing", WING_U[1], 250.3, "u", false, 0.05, 1.9, 2.4),
    // small door near the NE corner on the quad face (plans.md)
    plainDoor("ne", -318.4, MAIN_W[0], "w", true, NE_GROUND),
    // service door at the foot of the NE stair bay, SE side (SV: solid light grey door at the base of the bay), drawn as a slab
    { ...plainDoor("service", BAYS[1]![1], SERVICE_W, "u", false, SE_YARD), visual: false },
  ],
  slabs: [
    ...eaveSlab(MAIN_U, MAIN_W, EAVE, 0.6),
    // stair bay roofs: dark grey with only a thin white rim (top-downs)
    ...BAYS.flatMap(u => eaveSlab(u, BAY_W, BAY_TOP, 0.25, 0.22, 0.15)),
    // the service door leaf, solid light grey
    { u: [BAYS[1]![1], BAYS[1]![1] + 0.06], w: [SERVICE_W - 0.5, SERVICE_W + 0.5], y0: SE_YARD, h: 2.2, tone: "towerConcrete" },
    ...eaveSlab(WING_U, WING_W, WING_EAVE, 0.35),
    ...eaveSlab([SW_BAY_OUT, MAIN_U[0]], SW_BAY_W, EAVE - 0.4, 0.3, 0.18),
    // quad walk: the link from Vaughn's walk past the entrance wing, then along the quad face to Scales' walk
    // flush ends: the runs meet Vaughn's walk at w 248.5, each other at u -346 and Scales' walk edge at u -331.8 without overlapping
    ...walkway([[-373.2, 248.5], [-373.2, 255.5], [-346, 255.5]], 3.6, WALK_LOW, -1, 2.6, { flush: true }),
    ...walkway([[-346, 255.5], [-331.8, 255.5]], 3.6, WALK_HIGH, -1, 2.6, { flush: true }),
    // SE walk garden wall, with a gap for the exterior stair at the NE stair bay
    ...gardenWall([[-305.5, WALL_W], [-312, WALL_W], [-319, WALL_W], [-327.4, WALL_W]], 1.1, 0.4, WALL_BRICK),
    ...[-305.5, -312, -319, -327.4, -329.8].map(u => pier(u, WALL_W, 1.4, 0.6, WALL_BRICK)),
    ...gardenWall([[-329.8, WALL_W], [-336, WALL_W]], 1.1, 0.4, WALL_BRICK),
    ...along([-304.5, 275.6], [-304.5, 284.6], 1.8).flatMap(bollardBanded),
  ],
  stairs: [
    // exterior stair beside the NE stair bay (plans.md UP): from the yard at the service door up to the SE walk (estimate)
    { u: STAIR_U, w: WALL_W + 0.4, axis: "w", flip: true, width: 1.6, rise: 0.8, y0: SE_YARD, light: true, rails: true },
    // steps where the quad walk climbs the grade step
    { u: STEP_U, w: 255.5, width: 2.6, flip: true, rise: 0.85, y0: 0.45, light: true },
  ],
  pavements: [
    { points: [[-375, 248.5], [-371.4, 248.5], [-371.4, 253.7], [-333.6, 253.7], [-333.6, 257.3], [-375, 257.3]], tone: "patio" },
  ],
  fences: [
    roofRailPath([[BAYS[0]![1] + 0.2, MAIN_W[1] - IN], [BAYS[1]![0] - 0.2, MAIN_W[1] - IN]], RAIL_Y),
    roofRailPath([
      [BAYS[1]![1] + 0.2, MAIN_W[1] - IN], [MAIN_U[1] - IN, MAIN_W[1] - IN], [MAIN_U[1] - IN, MAIN_W[0] + IN],
      [MAIN_U[0] + IN, MAIN_W[0] + IN], [MAIN_U[0] + IN, MAIN_W[1] - IN], [BAYS[0]![0] - 0.2, MAIN_W[1] - IN],
    ], RAIL_Y),
  ],
  bayWidth: ROOM,
};
