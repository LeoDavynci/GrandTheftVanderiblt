import type { FeatureWindow, FittedDoor, Massing, Override, Slab, Volume } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// References: data/reference/pancake-belcourt (Street View Jan 2025, Google Earth 3D Oct 2025). Heights from lidar-massing.json.

// Pancake Pantry, way/544397685. Grid 7: +u is north along 21st Avenue South, +w is east along Belcourt Avenue.
// One storey brick box, flat brown membrane roof behind a brick parapet with a pale coping, chamfered SW corner
// with the corner entry and a raised parapet over it. Brick piers with stone blocks split the walls into bays.
const PP_W = 342.5; // west front on 21st Avenue
const PP_S = -1213.9; // south side on Belcourt Avenue
const PP_TOP = 6.9; // lidar parapet top (front strip reads 7.4 where the corner parapet rises)
const ppChamfer = (t: number): [number, number] => [PP_S + 5.3 * t, 347.7 - 5.2 * t]; // t 0 at the south end, 1 at the west end

// Brick pier with a stone impost block and a stone base block, proud of the wall by 0.15 m.
function ppPier(face: "w" | "u", at: number): Slab[] {
  const out = (a: number, b: number): Pick<Slab, "u" | "w"> => face === "w"
    ? { u: [at - 0.32, at + 0.32], w: [PP_W - a, PP_W + b] }
    : { u: [PP_S - a, PP_S + b], w: [at - 0.32, at + 0.32] };
  return [
    { ...out(0.15, 0.05), y0: 0, h: PP_TOP, tone: "brick" },
    { ...out(0.22, 0.05), y0: 3.3, h: 0.55, tone: "limestone" }, // estimate from Street View
    { ...out(0.22, 0.05), y0: 0, h: 0.45, tone: "limestone" },
  ];
}

const ppWindow = (extra: Partial<FeatureWindow> & Pick<FeatureWindow, "u" | "w">): FeatureWindow =>
  ({ y: 0.85, width: 3.3, height: 2.0, columns: 3, profile: "sash", ...extra }); // white multi-pane windows, two units per group

const [chamferDoorU, chamferDoorW] = ppChamfer(0.4);
const [chamferWinU, chamferWinW] = ppChamfer(0.78);

const PANCAKE: Massing = {
  grid: 7,
  baseH: 0,
  volumes: [
    { u: [PP_S, -1196.6], w: [PP_W, 365.5], outline: [[-1208.6, PP_W], [-1196.6, PP_W], [-1196.6, 365.5], [PP_S, 365.5], [PP_S, 347.7]],
      eave: PP_TOP, roof: "flat", roofColor: "gravel", solidWall: "brick", coping: true },
    // Raised parapet over the corner entry (lidar 7.4 m), a thin strip along the chamfer.
    { u: [PP_S, -1207.9], w: [PP_W, 348.4], outline: [[-1208.6, PP_W], [-1207.9, 343.2], [-1213.2, 348.4], [PP_S, 347.7]],
      eave: 7.6, roof: "flat", roofColor: "gravel", solidWall: "brick", coping: true },
  ],
  featureWindows: [
    ppWindow({ u: -1202.6, w: PP_W, axis: "w", flip: true }),
    ppWindow({ u: -1206.4, w: PP_W, axis: "w", flip: true }),
    ppWindow({ u: chamferWinU, w: chamferWinW, axis: "w", flip: true, turn: -45, width: 2.0, columns: 2 }),
    // Recessed corner entry: dark glazed doorway on the chamfer (doors cannot turn, so it is a full-height dark opening).
    { u: chamferDoorU, w: chamferDoorW, axis: "w", flip: true, turn: -45, y: 0.05, width: 1.9, height: 2.7, columns: 2, depth: 0.6 },
    ppWindow({ u: PP_S, w: 356.7, flip: true }),
  ],
  doors: [
    { u: -1198.6, w: PP_W, axis: "w", flip: true, y: 0, width: 1.6, height: 2.6, glazed: true }, // recessed north entry on 21st
    { u: PP_S, w: 351.1, flip: true, y: 0, width: 1.6, height: 2.6, glazed: true }, // recessed side entry on Belcourt Avenue
  ],
  slabs: [
    ...[-1196.95, -1200.4, -1204.5, -1208.3].flatMap((u) => ppPier("w", u)),
    ...[349.3, 353.2, 359.0, 362.3, 365.2].flatMap((w) => ppPier("u", w)),
    // Projecting brick course under the herringbone parapet panels.
    { u: [-1208.6, -1196.6], w: [PP_W - 0.1, PP_W + 0.05], y0: 4.0, h: 0.18, tone: "brick" },
    { u: [PP_S - 0.1, PP_S + 0.05], w: [347.7, 365.5], y0: 4.0, h: 0.18, tone: "brick" },
  ],
};

// Belcourt Theatre, way/544397696. Grid 6.1: +u is north, the -u face is the front on Belcourt Avenue, +w is east.
// From the Google Earth oblique: the west third is the 2016 addition (brick corner block with big glass and a plain white
// panel, then a white section with four tall windows over a glass lobby under a canopy); a vertical blade marks the join
// with the historic white front (raised centre bay, three windows over three arched entries with awnings, arched poster
// cases either side). The auditorium block behind has a dark membrane roof; a brick strip and stair tower line the west side.
const BC_S = -1247.8; // front face
const BC_FRONT = 8.3; // front parapet, lidar 8.1 to 8.5 along the front
const brickBox = (u: [number, number], w: [number, number], eave: number): Volume => ({ u, w, eave, roof: "flat", roofColor: "slateBlue", solidWall: "brick" });
const whiteBox = (u: [number, number], w: [number, number], eave: number): Volume => ({ u, w, eave, roof: "flat", roofColor: "slateBlue", solidWall: "white" });
const bcFront = (w: number, extra: Partial<FeatureWindow>): FeatureWindow => ({ u: BC_S, w, flip: true, y: 0, width: 1, height: 1, ...extra });
const bcDoors: FittedDoor[] = [
  { u: BC_S, w: 267.4, flip: true, y: 0, width: 2.0, height: 2.9, arch: 0.9, glazed: true }, // centre arched entry
  { u: BC_S, w: 252.85, flip: true, y: 0, width: 1.8, height: 2.8, glazed: true, storefront: true }, // lobby doors
];

const BELCOURT: Massing = {
  grid: 6.1,
  baseH: 0,
  volumes: [
    brickBox([BC_S, -1241], [239.3, 248], 9.7), // addition corner block (lidar 9.7)
    whiteBox([BC_S, -1241], [248, 258], BC_FRONT), // addition lobby
    whiteBox([BC_S, -1241], [258, 277.3], BC_FRONT), // historic front
    brickBox([-1241, -1221], [239.3, 247], 8.5), // west strip on the parking lot (lidar 8.5)
    brickBox([-1221, -1216.3], [239.3, 247], 9.9), // stair tower at the NW corner (lidar 9.9)
    whiteBox([-1241, -1212.7], [247, 277.3], 8.1), // auditorium block (lidar 8.1)
  ],
  featureWindows: [
    // Corner block: big glass on the south and west faces, storefront glass below.
    bcFront(243.6, { y: 4.0, width: 6.5, height: 2.8, columns: 3, clearGlass: true }),
    bcFront(243.6, { y: 0.15, width: 7.0, height: 3.0, columns: 4, clearGlass: true }),
    { u: -1244.4, w: 239.3, axis: "w", flip: true, y: 4.0, width: 5.0, height: 2.8, columns: 3, clearGlass: true },
    // Lobby: four tall windows over glass either side of the doors.
    ...[249.4, 251.8, 254.2, 256.6].map((w) => bcFront(w, { y: 4.3, width: 2.0, height: 2.4, columns: 1, clearGlass: true })),
    bcFront(250.1, { y: 0.15, width: 3.4, height: 3.0, columns: 2, clearGlass: true }),
    bcFront(255.6, { y: 0.15, width: 3.2, height: 3.0, columns: 2, clearGlass: true }),
    // Historic front: three upper windows, the two outer arched entries, and arched poster cases.
    ...[264.8, 267.4, 270.0].map((w) => bcFront(w, { y: 4.7, width: 1.3, height: 2.0, columns: 2 })),
    ...[265.0, 269.8].map((w) => bcFront(w, { y: 0.05, width: 2.0, height: 2.9, arch: 0.9, columns: 2, clearGlass: true })),
    ...[259.6, 261.0, 262.4, 272.6, 274.0, 275.4].map((w) => bcFront(w, { y: 0.6, width: 0.95, height: 1.9, arch: 0.45, columns: 1 })),
  ],
  doors: bcDoors,
  slabs: [
    // Plain white panel high on the corner block, south and west faces (the real one carries a letter, left blank here).
    { u: [BC_S - 0.15, BC_S + 0.05], w: [240, 247.4], y0: 7.0, h: 2.4, tone: "white" },
    { u: [-1247.3, -1241.6], w: [239.1, 239.4], y0: 7.0, h: 2.4, tone: "white" },
    // Canopy over the addition's ground floor.
    { u: [BC_S - 1.8, BC_S], w: [239.3, 257.6], y0: 3.5, h: 0.3, tone: "white" },
    // Vertical blade at the join of addition and historic front, plain with no lettering.
    { u: [BC_S - 1.0, BC_S], w: [257.7, 257.95], y0: 3.0, h: 6.8, tone: "terracotta" },
    // Raised centre bay: flanking pilasters and a stepped parapet standing in for the round-topped gable.
    { u: [BC_S - 0.25, BC_S], w: [265.3, 265.8], y0: 0, h: 9.5, tone: "white" },
    { u: [BC_S - 0.25, BC_S], w: [269.0, 269.5], y0: 0, h: 9.5, tone: "white" },
    { u: [BC_S - 0.1, BC_S + 0.5], w: [265.3, 269.5], y0: BC_FRONT, h: 1.0, tone: "white" },
    { u: [BC_S - 0.1, BC_S + 0.5], w: [266.0, 268.8], y0: BC_FRONT + 1.0, h: 0.5, tone: "white" },
    // Brown fabric awnings over the three arched entries.
    ...[265.0, 267.4, 269.8].map((w): Slab => ({ u: [BC_S - 0.8, BC_S], w: [w - 0.95, w + 0.95], y0: 2.65, h: 0.45, tone: "door" })),
    // Cornice line along the white front.
    { u: [BC_S - 0.2, BC_S], w: [248, 277.3], y0: BC_FRONT - 0.35, h: 0.25, tone: "white" },
  ],
};

export const PANCAKE_BELCOURT: Record<string, Override> = {
  "way/544397685": { family: "F9", recipe: "pancake-pantry", levels: 1, floorHeight: 4.0, wall: "brick_red", trim: "white_column", roof: "flat", parapet: true, parts: [], confidence: "medium", needsPhoto: false, massing: PANCAKE },
  "way/544397696": { family: "F8", recipe: "belcourt-theatre", levels: 2, floorHeight: 4.0, wall: "concrete", trim: "concrete", roof: "flat", parapet: false, parts: [], confidence: "medium", needsPhoto: false, massing: BELCOURT },
};
