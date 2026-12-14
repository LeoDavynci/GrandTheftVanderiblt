import type { Massing, Slab } from "./buildingSpecs";
import {
  BRANSCOMB_GRID, PENTHOUSE_ROOF, PLAIN, arcPoints, bigWindow, blackFence, breezeScreen, canopy, chordTurn, dormBlock, eaveSlab,
  glassStrip, glazedDoor, latticePost, planter, plainBlock, polylineSlabs, railing, roofRail, roomWindow, walkway,
} from "./branscombKit";
import type { FeatureWindow } from "./buildingSpecs";

// Lupton House (relation/14043732), the NW side of Branscomb Quad, as it stood before the 2025 demolition.
// Sources: pre-demolition lidar massing (public/world/lidar-massing.json) for volumes and heights, plans.md for layout,
// Street View Jan 2025 (sv-lupton-nw-vanderbilt-pl, sv-sw-end-canopy-market) and web photos 001 to 092 for appearance.
// Grid 59: +u NE along the slab, +w SE toward the quad. NW face is w = 163, quad face w = 175.

const EAVE = 21.4; // lidar main roof
const TOP = 24.6; // lidar stair tower and penthouse roofs
const SLAB_U: [number, number] = [-389, -317], SLAB_W: [number, number] = [163, 175];
// Storeys: a tall floor 1 (lidar 5 m for the screens, bay roof and canopy; SV1, 001, 005, 084 show the screen top and bay balustrade
// at about a quarter of the eave with six window rows above), floors 2 to 7 share the rest of the 21.4 m eave.
const F1 = 5.0, UPPER = 6, STOREY = (21.4 - F1) / UPPER;
// Dorm window as the kit tile draws it at this storey (CONFIG facadeStyles.window.branscomb: sill 1.12, height 2.23 of a 4 m cell).
const SILL = STOREY * 1.12 / 4, WIN_H = STOREY * 2.23 / 4;
// Heights are over the massing base, the lowest ground (the NW face). The quad side grade is about 0.9 m higher (terrain bins).
const QUAD = 0.95;
const SCREEN = F1; // breeze screens cover the tall ground storey up to under the floor 2 sills (SV1, lidar 5 m)
const TOWERS: [number, number][] = [[-375, -362], [-344, -330]]; // lidar, projecting 4 m to w 159 and rising one storey over the roof
const TOWER_W: [number, number] = [159, 168];

// Bowed lounge bay on the NW face between the towers (plans: u -361 to -345, segmented, to w 158 to 159). Chord 16 m, sagitta 4 m.
const BAY_CENTER: [number, number] = [-353, 169], BAY_R = 10, BAY_HALF = 53.13, BAY_EAVE = F1; // balustrade at the floor 2 sills (SV1, 084, lidar 5 m)
const bayPoints = arcPoints(BAY_CENTER, BAY_R, -BAY_HALF, BAY_HALF, 5);
const terracePoints = arcPoints(BAY_CENTER, BAY_R + 2.6, -BAY_HALF - 4, BAY_HALF + 4, 10); // low curved terrace wall, about 2.6 m out (estimate)

const bayFacets = bayPoints.slice(1).map((b, i) => {
  const a = bayPoints[i]!;
  return { u: (a[0] + b[0]) / 2, w: (a[1] + b[1]) / 2, turn: chordTurn(a, b) };
});

/** Room windows on the blank upper storeys of the end segments, one per column per floor (the tile stretches at these spacings). */
const upperWindows = (cols: number[], at: number, axis: "u" | "w", flip: boolean): FeatureWindow[] =>
  cols.flatMap(c => Array.from({ length: UPPER }, (_, i) => roomWindow(axis === "w" ? c : at, axis === "w" ? at : c, axis, flip, F1 + i * STOREY + SILL, WIN_H)));

const lounge: Slab[] = [
  // white fascia band under the balustrade (084, 044)
  ...polylineSlabs(bayPoints, 0.4, 0.35, { y0: BAY_EAVE - 0.35, tone: "white" }),
  // lattice pilasters at every facet joint, about 0.45 m wide
  ...bayPoints.map(([u, w], i): Slab => latticePost(u, w - 0.1, BAY_EAVE - 0.35, [0.5, 0.3], chordTurn(bayPoints[Math.max(0, i - 1)]!, bayPoints[Math.min(bayPoints.length - 1, i + 1)]!))),
  // low curved brick terrace wall with a white cap (plans.md). Kept low: 023, 044 and 084 show the lawn nearly flush with it.
  ...polylineSlabs(terracePoints, 0.3, 0.3, { onGround: true, tone: "brick", cap: true, capTone: "white" }),
  // low grey louvre vent under each facet window (023, 044, 084)
  ...bayFacets.map((f): Slab => {
    const d = Math.hypot(f.u - BAY_CENTER[0], f.w - BAY_CENTER[1]), [nu, nw] = [(f.u - BAY_CENTER[0]) / d, (f.w - BAY_CENTER[1]) / d];
    const [u, w] = [f.u + nu * 0.04, f.w + nw * 0.04];
    return { u: [u - 0.75, u + 0.75], w: [w - 0.03, w + 0.03], y0: 0.45, h: 0.45, tone: "towerConcrete", turn: f.turn };
  }),
];

// SW entrance porch in front of the end wall (plans.md: porch about u -399 to -384, piers, two flights DN): a raised deck under
// the canopies with brick piers at its outer corners (estimate).
const PORCH: [number, number] = [-392.5, -389], PORCH_TOP = 1.3;
const QUAD_CANOPY = 4.6;
const porchPiers: Slab[] = ([[164.2, F1], [173.8, QUAD_CANOPY]] as const).map(([w, h]): Slab => ({ u: [PORCH[0], PORCH[0] + 0.6], w: [w - 0.3, w + 0.3], y0: 0, h, tone: "brick" }));
// floor 1 quad windows, one per room, clear of the lounge doors and the NE connector (plans.md, 009)
const QUAD_DOORS = [-362, -354, -346];
const quadGround = Array.from({ length: 18 }, (_, i) => -386.5 + i * 4).filter(u => QUAD_DOORS.every(d => Math.abs(u - d) > 2.3) && (u < -331 || u > -321));

export const BRANSCOMB_LUPTON: Massing = {
  grid: BRANSCOMB_GRID, baseH: 0, closedEaves: true,
  volumes: [
    // tall floor 1 (blank brick, fitted windows), then floors 2 to 7: dorm tile between the towers, fitted room windows on the ends
    plainBlock(SLAB_U, SLAB_W, F1, { floors: 1 }),
    plainBlock([SLAB_U[0], TOWERS[0]![0]], SLAB_W, EAVE, { y0: F1, floors: UPPER }),
    dormBlock([TOWERS[0]![0], TOWERS[1]![1]], SLAB_W, EAVE, { y0: F1, floors: UPPER }),
    plainBlock([TOWERS[1]![1], SLAB_U[1]], SLAB_W, EAVE, { y0: F1, floors: UPPER }),
    ...TOWERS.map(u => plainBlock(u, TOWER_W, TOP, { roofColor: PENTHOUSE_ROOF })),
    // bowed lounge bay, blank brick between big windows and lattice pilasters
    plainBlock([-361, -345], [159, 165], BAY_EAVE, { outline: [...bayPoints, [-345, 165], [-361, 165]], floors: 1 }),
    // +u connector toward Scales: one storey, lidar u[-331,-321] w[178,185] at 5.3 with its slab
    dormBlock([-330, -322], [175, 186.5], 5.0, { floors: 1, bayWidth: 3.2 }),
    // ground floor entrance room at the NE end behind the screen (lidar 5 m strip at w 159 to 162)
    plainBlock([-329.5, -317.5], [161, 163], F1, { floors: 1 }),
  ],
  featureWindows: [
    // stair glass strips on both side faces of the towers (002, 005, 019, 030 outer; 023 and the far tower in 002 inner), floors 1 to 8
    ...glassStrip(TOWERS[0]![0], 160.3, "u", true, 0.4, 8),
    ...glassStrip(TOWERS[0]![1], 160.3, "u", false, 0.4, 8),
    ...glassStrip(TOWERS[1]![0], 160.3, "u", true, 0.4, 8),
    ...glassStrip(TOWERS[1]![1], 160.3, "u", false, 0.4, 8),
    // lounge bay: one tall multi-light window per facet (084: about 2.3 x 2.7 m, 1.3 m up, louvres below)
    ...bayFacets.map(f => bigWindow(f.u, f.w, "w", true, 1.3, 2.3, 2.7, 3, f.turn)),
    // end segments, floors 2 to 7: two columns on the NW face (SV1, SV2), rooms about 4.4 m on the quad face,
    // three columns on the SW end (002, 019, 030), two on the NE end
    ...upperWindows([-385.5, -378.5, -326.75, -320.25], SLAB_W[0], "w", true),
    ...upperWindows([-386.5, -382, -377.5, -327.5, -323.5, -319.5], SLAB_W[1], "w", false),
    ...upperWindows([165, 169, 173], SLAB_U[0], "u", true),
    ...upperWindows([166, 172], SLAB_U[1], "u", false),
    // floor 1 quad windows, about 1.2 x 1.8 m
    ...quadGround.map(u => roomWindow(u, SLAB_W[1], "w", false, QUAD + 1.15, 1.8)),
  ],
  doors: [
    // three double glazed door sets into the big lounge on the quad face (plans.md)
    glazedDoor("quad-lounge-a", -362, SLAB_W[1], "w", false, QUAD),
    glazedDoor("quad-lounge-b", -354, SLAB_W[1], "w", false, QUAD),
    glazedDoor("quad-lounge-c", -346, SLAB_W[1], "w", false, QUAD),
    // glazed doors at the back of the SW porch
    glazedDoor("porch", SLAB_U[0], 169, "u", true, PORCH_TOP, 2.6, 2.5),
  ],
  slabs: [
    ...eaveSlab(SLAB_U, SLAB_W, EAVE, 0.7),
    ...TOWERS.flatMap(u => eaveSlab(u, TOWER_W, TOP, 1.0, 0.3)),
    ...eaveSlab([-330, -322], [175, 186.5], 5.0, 0.4),
    ...lounge,
    ...porchPiers,
    // quad-side covered walk along the ground floor (009, 036), roof about 3.3 m (estimate)
    ...walkway([[-389, 177], [-331, 177]], 3.6, QUAD + 3.0),
    // SW porch deck, two flights down toward the canopy court (plans.md, DN)
    { u: [PORCH[0], PORCH[1]], w: [164, 174], y0: 0, h: PORCH_TOP, foundation: true, facadeGrade: true, tone: "brick" },
    // low brick planter between the two flights (SV2, 005)
    planter([-395, -392.6], [167.6, 170.4], 0.6),
    // breeze block screens on the NW face ground floor: SW of the SW tower (SV1, SV2, 002, 005) and at the NE end (SV1, 092)
    ...breezeScreen([-389, -375.2], [160.3, 160.7], SCREEN),
    { u: [-389, -375.2], w: [160.5, 163], y0: SCREEN, h: 0.2, tone: "white" },
    ...breezeScreen([-329.8, -317.2], [160.3, 160.7], SCREEN),
    { u: [-329.8, -317.2], w: [160.5, 161], y0: SCREEN, h: 0.2, tone: "white" },
    // porte-cochere canopy at the SW end, street side, on lattice posts (SV2, 005, 019), level with the screen top (lidar 5)
    ...canopy([-399.5, -389], [159.5, 165.5], F1, [[-398.8, 160.1], [-395.3, 160.1], [-391.8, 160.1], [-398.8, 165]]),
    // quad-side canopy over the porch steps to the walkway (lidar u[-398,-389] w[175,179] at 5.3)
    ...canopy([-399.5, -389], [173.5, 179.2], QUAD_CANOPY, [[-398.8, 178.6], [-394, 178.6], [-389, 178.6]]),
  ],
  stairs: [
    // brick steps (SV2, 005)
    { u: -392.5, w: 166.2, width: 2.2, flip: true, rise: PORCH_TOP - 0.5, y0: 0.5, tone: "brick", tread: 0.32 },
    { u: -392.5, w: 171.8, width: 2.2, flip: true, rise: PORCH_TOP - 0.5, y0: 0.5, tone: "brick", tread: 0.32 },
  ],
  pavements: [
    // terrace inside the curved wall
    { points: [...terracePoints.map(([u, w]): [number, number] => [u, w + 0.2]), [-341, 165], [-365, 165]], tone: "patio" },
    // paving under the quad walk
    { points: [[-389, 175], [-331, 175], [-331, 179], [-389, 179]], tone: "patio" },
    // canopy court between Lupton and the Market (umbrella patio in the top-downs)
    { points: [[-399.5, 159.5], [-392.5, 159.5], [-392.5, 179], [-399.5, 179]], tone: "patio" },
  ],
  umbrellas: [{ u: -396.5, w: 168 }, { u: -396.5, w: 172 }],
  fences: [
    roofRail(SLAB_U, SLAB_W, EAVE + 0.22),
    // lounge balustrade on the bay roof (084, 044), panels close together
    railing(bayPoints.map(([u, w]): [number, number] => [u, w + 0.25]), BAY_EAVE, 0.95, 1.4),
    // black picket fence on the lawn side of the drive loop (SV2, 002, 005), about 3 m inside the drive centreline
    // (public/world/paths.json) so it never crosses either leg of the loop
    blackFence([[-415, 139.3], [-411.4, 142.1], [-407.4, 144.6], [-404, 146.4], [-400.4, 147.7], [-396.3, 148.3], [-392, 148],
      [-387.9, 147.1], [-384.2, 145.7], [-381.3, 144], [-378.4, 142.1]]),
  ],
  bayWidth: 3.6,
};

export const LUPTON_FACADE_ZONES = { dorm: "brick_branscomb", blank: PLAIN } as const;
