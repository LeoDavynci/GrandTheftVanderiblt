import { PHI_PSI } from "./phi-psi";
import type { Override, Slab, Volume } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row on 24th Ave S by the St Augustine's lot (data/reference/greek-vandy). Each house keeps the lidar grid of its
// own footprint: +u runs about ENE, +w about SSE. Tri Delt and Theta face 24th Ave S on their west (-u) side,
// KA and KD face it on their east (+u) side. Heights are from the raw lidar grid (0.5 m cells, above the building base), not the
// fitted seeds. The ground climbs toward 24th Ave, so front doors and porches sit on the sampled grade (G_ values, game terrain).
// Lettering, crests and lawn letters are left off (plain entablatures and panels).

const house = (wall: string, massing: Override["massing"], extra: Partial<Override> = {}): Override => ({
  family: "F9", recipe: "greek-vandy", levels: 2, floorHeight: 3.4, wall, trim: "white_column", roof: "gable", parapet: false,
  parts: [], confidence: "medium", needsPhoto: false, massing, ...extra,
});

const two = (v: Volume): Volume => ({ floors: 2, ...v });
const painted = (v: Volume): Volume => two({ gableTone: "white", ...v }); // painted gable ends on the light houses

// Tri Delt: two storey red brick, side gabled roof (lidar ridge 10.7 along w, eaves 8.3, gable ends north and south),
// a full height white portico of four columns on the 24th Ave front, round attic windows near each end.
// The house sits on a bank behind a stone retaining wall with centre steps. Rear flat wing at 5.5 m is in lidar but not
// in the Dec 2007 rear shot, so it is probably newer.
const TD_FRONT = -279.8;
const TD_DOOR = -16.5;
const TD_STEP = -21;
const TD_G = 1.6; // grade at the front wall above base // bank steps sit north of the door axis (2026 front pano)
const TD_WALL = -291.2; // retaining wall line, estimate from the 2026 front pano
const TRI_DELT: Override = house("brick_college", {
  grid: 59, baseH: 0.5,
  volumes: [
    two({ u: [TD_FRONT, -265.3], w: [-26.4, -4.7], eave: 8.3, roof: "gable", ridge: 2.4, ridgeAlong: "w", roofColor: "bronze" }),
    { u: [-265.3, -259.3], w: [-20.2, -13.4], eave: 5.5, roof: "flat", floors: 1, roofColor: "membrane" },
  ],
  porticos: [{ u: TD_FRONT, w: TD_DOOR, flip: true, width: 13, depth: 2.6, base: TD_G, eave: 7.9, ridge: 0, columns: 4, cornice: true }],
  featureWindows: [-25.3, -5.8].map((w) => ({ u: TD_FRONT, w, y: 7.0, width: 0.9, height: 0.9, flip: true, round: true })),
  doors: [{ u: TD_FRONT, w: TD_DOOR, y: TD_G, width: 1.3, height: 2.5, flip: true }],
  slabs: [
    ...([[-34, TD_STEP - 1.1], [TD_STEP + 1.1, -1]] as [number, number][]).map((w): Slab => ({ u: [TD_WALL, TD_WALL + 0.5], w, h: 0.9, tone: "stone", cap: true })),
  ],
  stairs: [{ u: TD_WALL + 0.5, w: TD_STEP, width: 2.0, flip: true, rise: 0.9, light: true }],
});

// Kappa Alpha Theta: two storey buff brick, hip roof (lidar eaves 7.3, top 10.1 over a flat deck about 8 m square, drawn as a
// dark box on the hip), a one storey white portico with a balustrade balcony on the 24th Ave front, a lower east wing.
const TH_FRONT = -279.7;
const TH_DOOR = 39.8;
const TH_PORCH = TH_FRONT - 2.2;
const THETA: Override = house("limestone", {
  grid: 58.8, baseH: 0.5,
  volumes: [
    two({ u: [TH_FRONT, -258.1], w: [29.6, 49.9], eave: 7.3, roof: "hip", ridge: 2.8, ridgeAlong: "u", roofColor: "bronze" }),
    two({ u: [-258.1, -254.3], w: [30, 37], eave: 7.0, roof: "flat", roofColor: "membrane" }),
  ],
  porticos: [{ u: TH_FRONT, w: TH_DOOR, flip: true, width: 6.5, depth: 2.2, base: 0, eave: 4.4, ridge: 0, columns: 2, cornice: true }],
  slabs: [
    { u: [-272, -264], w: [36.5, 45], y0: 9.0, h: 1.1, tone: "slate" }, // flat roof deck (satellite and lidar)
    { u: [TH_PORCH, TH_PORCH + 0.15], w: [TH_DOOR - 3.25, TH_DOOR + 3.25], y0: 4.4, h: 0.9, tone: "white" }, // balustrade
    ...[-3.25, 3.1].map((d): Slab => ({ u: [TH_PORCH, TH_FRONT], w: [TH_DOOR + d, TH_DOOR + d + 0.15], y0: 4.4, h: 0.9, tone: "white" })),
  ],
  doors: [
    { u: TH_FRONT, w: TH_DOOR, y: 0, width: 1.5, height: 2.5, flip: true },
    { u: TH_FRONT, w: TH_DOOR, y: 4.45, width: 1.2, height: 2.2, flip: true, glazed: true }, // balcony door
  ],
});

// Kappa Alpha: two storey light painted walls (2019; grey in 2013), gable roof along u (lidar ridge 10.4, eaves 7.3) with a gable
// end west and a hipped east end, a cross gable at mid length (ridge 11.2 along w) with a chimney on its south end,
// a raised one storey porch on the 24th Ave front with a small pediment over the steps.
const KA_FRONT = -315.8;
const KA_STEP = 19;
const KA_G = 2.7; // grade along the porch front above base (2.8 to 3.1)
const KA_DECK = KA_G + 0.9; // porch floor about 0.9 m over the walk, estimate
const KA: Override = house("greek_vandy_paint", {
  grid: 59.4, baseH: 0.5,
  volumes: [
    painted({ u: [-347, -321], w: [14.3, 29.5], eave: 7.3, roof: "gable", ridge: 3.1, ridgeAlong: "u", roofColor: "slate" }),
    painted({ u: [-325, KA_FRONT], w: [14.3, 29.5], eave: 7.3, roof: "hip", ridge: 3.1, ridgeAlong: "u", roofColor: "slate" }),
    painted({ u: [-328, -320.5], w: [13.1, 31], eave: 7.3, roof: "gable", ridge: 3.9, ridgeAlong: "w", roofColor: "slate" }),
    painted({ u: [-346.5, -339.7], w: [10.9, 14.3], eave: 6.8, roof: "gable", ridge: 1.0, ridgeAlong: "w", roofColor: "slate" }),
  ],
  porticos: [
    { u: KA_FRONT, w: 22, width: 13.5, depth: 2.6, base: KA_DECK, eave: KA_DECK + 3.2, ridge: 0, columns: 6, cornice: true },
    { u: KA_FRONT, w: KA_STEP, width: 4.6, depth: 2.9, base: KA_DECK, eave: KA_DECK + 3.2, ridge: 1.2, columns: 2, cornice: true, roofColor: "slate", gableTone: "white" },
  ],
  slabs: [
    { u: [KA_FRONT, KA_FRONT + 2.6], w: [15.25, 28.75], y0: KA_G, h: KA_DECK - KA_G, tone: "white", foundation: true }, // porch on a light plinth wall
    { u: [-324.6, -323.4], w: [29.4, 30.6], y0: 0, h: 12.3, tone: "brick" }, // chimney (lidar spike 12.2)
  ],
  stairs: [{ u: KA_FRONT + 2.6, w: KA_STEP, width: 2.2, y0: KA_G, rise: KA_DECK - KA_G, light: true }],
  doors: [{ u: KA_FRONT, w: KA_STEP, y: KA_DECK, width: 1.4, height: 2.4, glazed: true }],
});

// Kappa Delta: light painted walls, two low gables along u (lidar ridges 6.9 near w 42.5 and 54.5, valley 5.8 near w 48).
// Eaves 5.8 and ridges 1.4 (tops 0.3 m over lidar) so the fanlight fits; the street front grade is about 3 m above base.
// East front: small fanlight gable on the south block (2019 pano bearing), glazed entry in the valley. South face: two storey porch (blurry old shot).
const KD_FRONT = -326.2;
const KD_SOUTH = -328.3; // east face of the south block
const KD_G = 2.5; // grade at the south block east door above base
const KD_GV = 3.05; // grade at the valley door
const KD_GS = 1.1; // grade at the south porch
const KD: Override = house("greek_vandy_paint", {
  grid: 58.9, baseH: 0.5,
  volumes: [
    painted({ u: [-344.9, KD_FRONT], w: [37.8, 47.6], eave: 5.8, roof: "gable", ridge: 1.4, ridgeAlong: "u", roofColor: "slate" }),
    painted({ u: [-340.6, KD_SOUTH], w: [47.6, 57.9], eave: 5.8, roof: "gable", ridge: 1.4, ridgeAlong: "u", roofColor: "slate" }),
    painted({ u: [-345, -340.6], w: [53.4, 56.4], eave: 5.8, roof: "flat", roofColor: "membrane" }),
    painted({ u: [-336.8, -331.4], w: [35.4, 37.8], eave: 5.8, roof: "flat", roofColor: "membrane" }),
  ],
  porticos: [{ u: -334.5, w: 57.9, axis: "w", width: 7, depth: 2.2, base: KD_GS, eave: 5.8, ridge: 0, columns: 4, cornice: true }],
  featureWindows: [{ u: KD_SOUTH, w: 53.5, y: 5.95, width: 1.0, height: 0.5, arch: 0.5 }],
  doors: [
    { u: KD_SOUTH, w: 53.5, y: KD_G, width: 1.1, height: 2.3 },
    { u: KD_FRONT, w: 47.6, y: KD_GV, width: 1.6, height: 2.3, glazed: true },
  ],
});

export const GREEK_VANDY: Record<string, Override> = {
  "way/544597229": PHI_PSI,
  "way/544597197": TRI_DELT,
  "way/544597199": THETA,
  "way/544597231": KA,
  "way/856050859": KD,
};
