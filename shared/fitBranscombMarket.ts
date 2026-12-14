import type { Massing, Slab } from "./buildingSpecs";
import {
  BRANSCOMB_GRID, LOUVER, PENTHOUSE_ROOF, arcPoints, bigWindow, eaveSlab, glazedDoor, planter, plainBlock, polylineSlabs, railing,
} from "./branscombKit";

// Branscomb Quad Market (way/544597206), the west corner of the quad beside Lupton's SW end, before the 2025 demolition.
// Sources: lidar massing (grid 58.9, read here in the quad grid 59), plans.md for doors, terrace and stairs, Street View
// sv-sw-end-canopy-market and web 004, 005, 019, 030 for appearance. Brick, flat brown roof with a white edge slab, a tan louvred
// plant enclosure on the roof, a raised terrace on the NW (street) side with white-railed stairs.

const EAVE = 9.2; // lidar 8.9 to 9.7 over the main block
const MAIN_U: [number, number] = [-433, -399], MAIN_W: [number, number] = [159, 201];
// Heights are over the massing base, the lowest ground under the footprint (the S corner). The NW street grade is about 2.2 m
// higher (terrain bins), and the main floor and NW terrace sit about 1.8 m over that (SV2 stair rail), so about 4 m over the base;
// lidar eave 8.9 to 9.4 then gives the 5 m tall dining storey seen from the street.
const DECK = 4.0, STREET = 2.3, SE_GRADE = 1.6, ARM_FLOOR = 3.9;
const ARM_U: [number, number] = [-399, -375], ARM_W: [number, number] = [179, 185], ARM_EAVE = 7.6; // lidar arm toward +u
// rooftop plant: lidar core u[-419,-407] w[178,185] at 13.2 with lower louvred parts round it; 004, 019 and 030 show one long tan
// enclosure, so it is drawn about 16 x 11 m at the core height (estimate)
const PLANT_U: [number, number] = [-421, -405], PLANT_W: [number, number] = [175, 186], PLANT_TOP = 13.2;
// lower roof at the middle of the -u side (lidar u[-434,-423] w[174,185] at 8.4, its own white edge in the top-downs), the
// shallow projecting bay of plans.md
const LOW_U: [number, number] = [-434, -422], LOW_W: [number, number] = [174, 185], LOW_EAVE = 8.4;
const mainOutline: [number, number][] = [[MAIN_U[0], MAIN_W[0]], [MAIN_U[1], MAIN_W[0]], [MAIN_U[1], MAIN_W[1]], [MAIN_U[0], MAIN_W[1]],
  [MAIN_U[0], LOW_W[1]], [LOW_U[1], LOW_W[1]], [LOW_U[1], LOW_W[0]], [MAIN_U[0], LOW_W[0]]];
// main eave frame: the -u side is split round the lower roof
const mainEave: Slab[] = eaveSlab(MAIN_U, MAIN_W, EAVE, 0.6).flatMap((sl, i): Slab[] => i !== 2 ? [sl] : [
  { ...sl, w: [sl.w[0], LOW_W[0]] }, { ...sl, w: [LOW_W[1], sl.w[1]] }]);

// NW terrace: straight along the wall, about 4.5 m deep at the +u end, its outer edge curving back to the wall toward -u (plans.md),
// about 15 m along the wall in the top-downs (u -416 to -401).
const terraceEdge: [number, number][] = [...arcPoints([-405, 170.2], 15.7, -44.5, 0, 8).map(([u, w]): [number, number] => [u, Math.min(w, 159)]), [-401, 154.5]];

// Stair at the +u end of the terrace: rises toward -u along the wall (SV2), 1.8 m in 12 risers, 2 m top landing (stair part default).
const STAIR_U = -401, STAIR_W = 156.4, STAIR_HALF = 1.3, STAIR_FOOT = -396;
// Diagonal stair at the -u corner (plans.md), turned 45 degrees off the wall.
const CORNER: [number, number] = [-414.4, 157.4];

// three fans in a row along the enclosure (top-downs)
const fans: Slab[] = [-1, 0, 1].map((i): Slab => {
  const u = (PLANT_U[0] + PLANT_U[1]) / 2 + i * 4.6, w = (PLANT_W[0] + PLANT_W[1]) / 2;
  return { u: [u - 1.4, u + 1.4], w: [w - 1.4, w + 1.4], y0: PLANT_TOP, h: 0.5, tone: "towerConcrete" };
});
// basement exterior stair (plans.md, DN on the -u side): a brick-walled well with a white rail, position estimated (w 162 to 167)
const WELL_U: [number, number] = [-434.7, -433], WELL_W: [number, number] = [162, 167];

export const BRANSCOMB_MARKET: Massing = {
  grid: BRANSCOMB_GRID, baseH: 0, closedEaves: true,
  volumes: [
    plainBlock(MAIN_U, MAIN_W, EAVE, { floors: 2, outline: mainOutline }),
    plainBlock(LOW_U, LOW_W, LOW_EAVE, { floors: 2 }),
    // dining arm toward +u beside Lupton's SW end
    plainBlock(ARM_U, ARM_W, ARM_EAVE, { floors: 1 }),
    // rooftop plant enclosure, tan louvres (004, top-downs show fans inside)
    plainBlock(PLANT_U, PLANT_W, PLANT_TOP, { facade: LOUVER, roofColor: PENTHOUSE_ROOF, y0: EAVE }),
  ],
  featureWindows: [
    // NW street face: big white-framed dining windows over the basement, about 4.2 x 3 m with brick piers about 1.8 m (SV2)
    ...[-410.5, -416.5, -422.5, -428.5].map(u => bigWindow(u, MAIN_W[0], "w", true, DECK + 0.4, 4.2, 3.0, 3)),
    // SE window wall across the dining room (plans.md)
    ...Array.from({ length: 10 }, (_, i) => bigWindow(-431 + i * 3.3, MAIN_W[1], "w", false, DECK + 0.4, 2.9, 3.6, 2)), // basement below it is mostly blank (plans.md)
    ...Array.from({ length: 5 }, (_, i) => bigWindow(-428 + i * 6.6, MAIN_W[1], "w", false, SE_GRADE + 0.6, 2.0, 1.2, 2)),
    // arm: tall openings between brick piers on its NW side (030), glazed end wall (plans.md)
    ...[-396, -392, -388, -384, -380].map(u => bigWindow(u, ARM_W[0], "w", true, ARM_FLOOR, 2.9, 3.4, 2)),
    bigWindow(ARM_U[1], (ARM_W[0] + ARM_W[1]) / 2, "u", false, ARM_FLOOR, 4.8, 3.4, 4),
  ],
  doors: [
    // large white-framed glazed entrance at the stair head (SV2)
    glazedDoor("terrace", -403, MAIN_W[0], "w", true, DECK, 3.5, 3.8),
    // two pairs of entrance doors near the +w corner of the -u face (plans.md)
    glazedDoor("sw-a", MAIN_U[0], 193.5, "u", true, 1.4, 2.0, 2.5),
    glazedDoor("sw-b", MAIN_U[0], 197, "u", true, 1.7, 2.0, 2.5), // grade rises toward the +w corner
    // arm double doors on its +w side, clear of the Vaughn bow (u -388.2 to -379.8), under the 3.6 m link canopy
    glazedDoor("arm", -377.5, ARM_W[1], "w", false, ARM_FLOOR - 0.4, 2.0, 2.4),
  ],
  slabs: [
    ...mainEave,
    ...eaveSlab(ARM_U, ARM_W, ARM_EAVE, 0.5),
    ...eaveSlab(LOW_U, LOW_W, LOW_EAVE, 0.4),
    ...eaveSlab(PLANT_U, PLANT_W, PLANT_TOP, 0.15, 0.15),
    ...fans,
    planter([-431, -401], [201.3, 202.3]),
    // brick face on the terrace base (the pavement foundation walls are stone grey)
    ...polylineSlabs(terraceEdge, 0.14, DECK - 0.02, { y0: 0, tone: "brick" }),
    // basement stair well: low brick walls on its open sides, dark floor (it cannot be dug into the terrain)
    { u: [WELL_U[0] - 0.25, WELL_U[0]], w: WELL_W, h: 0.45, onGround: true, tone: "brick", cap: true, capTone: "white" },
    { u: [WELL_U[0] - 0.25, WELL_U[1]], w: [WELL_W[1], WELL_W[1] + 0.25], h: 0.45, onGround: true, tone: "brick", cap: true, capTone: "white" },
    { u: [WELL_U[0], WELL_U[1]], w: [WELL_W[0], WELL_W[1]], h: 0.04, onGround: true, tone: "deck" },
  ],
  pavements: [
    // brick terrace and base (photos show brick under the white rails)
    { points: [...terraceEdge, [-401, 159]], y: DECK, tone: "plaza", foundation: true },
  ],
  stairs: [
    { u: STAIR_U, w: STAIR_W, width: 2 * STAIR_HALF, rise: DECK - STREET, y0: STREET, tone: "brick" },
    { u: CORNER[0], w: CORNER[1], width: 2.6, rise: DECK - 2.0, y0: 2.0, tone: "brick", flip: true, turn: -35 }, // grade there about 2 over the base
  ],
  fences: [
    // no roof railing on the Market: 019, 030 and SV2 show a clean edge slab (the railings there are Lupton's)
    // basement well rail
    { points: [[WELL_U[1], WELL_W[0]], [WELL_U[0] - 0.1, WELL_W[0]], [WELL_U[0] - 0.1, WELL_W[1]]], height: 1.0, pitch: 0.16, tone: "white" },
    // white stair rails (SV2), sloped: foot of the flight at about 2.9 m out, landing at the terrace
    ...[-1, 1].map(side => railing([[STAIR_U + 0.3, STAIR_W + side * STAIR_HALF], [STAIR_U + 1.9, STAIR_W + side * STAIR_HALF],
      [STAIR_FOOT, STAIR_W + side * STAIR_HALF]], [DECK, DECK, STREET + 0.1], 0.95)),
    // terrace edge railing along the curve
    railing([...terraceEdge.slice(2, -1), [-402.2, 154.5]], DECK, 1.0),
    railing([[-401, 157.2], [-401, 159]], DECK, 1.0),
  ],
  bayWidth: 3.6,
};
