import type { FeatureWindow, FittedDoor, Massing, Override, Slab, Volume } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// References: data/reference/pancake-belcourt (Street View Jan 2025, Google Earth 3D Oct 2025). Heights from lidar-massing.json.
// Round 2 fixes from docs/fit-reports/pancake-belcourt.md. All new sizes are photo estimates from blurry or oblique shots.

// Pancake Pantry, way/544397685. Grid 7: +u is north along 21st Avenue South, +w is east along Belcourt Avenue.
// One storey brick box, flat brown membrane roof behind a brick parapet with a pale coping, chamfered SW corner
// with the corner entry and a raised parapet over it. Brick piers with stone blocks split the walls into bays,
// framed herringbone panels fill the parapet band between them.
const PP_W = 342.5; // west front on 21st Avenue
const PP_S = -1213.9; // south side on Belcourt Avenue
const PP_TOP = 6.9; // lidar parapet top (front strip reads 7.4 where the corner parapet rises)
const PP_RECESS = 1.2; // entry recess depth
const PP_DOOR_TOP = 3.2; // recess head, brick above
const PP_NORTH: [number, number] = [-1199.7, -1197.5]; // north entry recess on 21st, u span
const PP_SIDE: [number, number] = [350.1, 352.3]; // side entry recess on Belcourt Avenue, w span
const PP_WEST_PIERS = [-1196.95, -1200.4, -1204.5, -1208.3];
const PP_SOUTH_PIERS = [349.3, 353.2, 359.0, 362.3, 365.2];
const ppChamfer = (t: number): [number, number] => [PP_S + 5.3 * t, 347.7 - 5.2 * t]; // t 0 at the south end, 1 at the west end

// Brick pier with a stone impost block and a stone base block, proud of the wall.
function ppPier(face: "w" | "u", at: number): Slab[] {
  const out = (a: number, b: number): Pick<Slab, "u" | "w"> => face === "w"
    ? { u: [at - 0.32, at + 0.32], w: [PP_W - a, PP_W + b] }
    : { u: [PP_S - a, PP_S + b], w: [at - 0.32, at + 0.32] };
  return [
    { ...out(0.15, 0.05), y0: 0, h: PP_TOP, tone: "brick" },
    { ...out(0.22, 0.05), y0: 3.3, h: 0.55, tone: "limestone" },
    { ...out(0.22, 0.05), y0: -0.3, h: face === "u" ? 1.5 : 0.9, tone: "limestone" }, // starts below grade; taller on the south where Belcourt Avenue falls
  ];
}

// Framed herringbone panel between two piers, y 4.5 to 6.3: a darker brick field inside a proud brick frame.
function ppPanel(face: "w" | "u", a: number, b: number): Slab[] {
  const at = (lo: number, hi: number, out: number): Pick<Slab, "u" | "w"> => face === "w"
    ? { u: [lo, hi], w: [PP_W - out, PP_W + 0.05] }
    : { u: [PP_S - out, PP_S + 0.05], w: [lo, hi] };
  return [
    { ...at(a + 0.32, b - 0.32, 0.08), y0: 4.4, h: 2.0, tone: "brick" },
    { ...at(a + 0.5, b - 0.5, 0.1), y0: 4.55, h: 1.7, tone: "terracotta" },
  ];
}
const pairs = (xs: number[]): [number, number][] => { const s = [...xs].sort((p, q) => p - q); return s.slice(1).map((x, i) => [s[i]!, x]); };

const ppWindow = (extra: Partial<FeatureWindow> & Pick<FeatureWindow, "u" | "w">): FeatureWindow =>
  ({ y: 0.85, width: 3.3, height: 2.0, columns: 3, profile: "sash", ...extra }); // white-framed groups, three lights per unit

// Corner entry recess: a 2.2 m notch 1.2 m deep into the chamfer, brick above the 3.2 m head.
const PP_IN: [number, number] = [PP_RECESS / Math.SQRT2, PP_RECESS / Math.SQRT2]; // inward normal of the chamfer
const inward = ([u, w]: [number, number]): [number, number] => [u + PP_IN[0], w + PP_IN[1]];
const cornerNotch: [number, number][] = [ppChamfer(0.25), inward(ppChamfer(0.25)), inward(ppChamfer(0.55)), ppChamfer(0.55)];
const [chamferDoorU, chamferDoorW] = inward(ppChamfer(0.4));
const [chamferWinU, chamferWinW] = ppChamfer(0.8);
const hvac = (u: number, w: number, y0: number, size: number): Slab => ({ u: [u - size / 2, u + size / 2], w: [w - size / 2, w + size / 2], y0, h: 1, tone: "towerConcrete" });

const PANCAKE: Massing = {
  grid: 7,
  baseH: 0,
  volumes: [
    { u: [PP_S, -1196.6], w: [PP_W, 365.5], outline: [
      [-1208.6, PP_W], [PP_NORTH[0], PP_W], [PP_NORTH[0], PP_W + PP_RECESS], [PP_NORTH[1], PP_W + PP_RECESS], [PP_NORTH[1], PP_W],
      [-1196.6, PP_W], [-1196.6, 365.5], [PP_S, 365.5],
      [PP_S, PP_SIDE[1]], [PP_S + PP_RECESS, PP_SIDE[1]], [PP_S + PP_RECESS, PP_SIDE[0]], [PP_S, PP_SIDE[0]], [PP_S, 347.7], ...cornerNotch],
      eave: PP_TOP, roof: "flat", roofColor: "gravel", solidWall: "brick", coping: true },
    // Raised parapet over the corner entry (lidar 7.4 m), a thin strip along the chamfer.
    { u: [PP_S, -1207.9], w: [PP_W, 348.4], outline: [[-1208.6, PP_W], [-1207.9, 343.2], [-1213.2, 348.4], [PP_S, 347.7]],
      y0: PP_DOOR_TOP, eave: 7.6, roof: "flat", roofColor: "gravel", solidWall: "brick", coping: true },
    // Brick head over the corner recess.
    { u: [cornerNotch[0]![0], cornerNotch[2]![0]], w: [cornerNotch[3]![1], cornerNotch[1]![1]], outline: [cornerNotch[0]!, cornerNotch[3]!, cornerNotch[2]!, cornerNotch[1]!],
      y0: PP_DOOR_TOP, eave: PP_TOP, roof: "flat", roofColor: "gravel", solidWall: "brick" },
  ],
  featureWindows: [
    ppWindow({ u: -1202.45, w: PP_W, axis: "w", flip: true }),
    ppWindow({ u: -1206.4, w: PP_W, axis: "w", flip: true }),
    ppWindow({ u: chamferWinU, w: chamferWinW, axis: "w", flip: true, turn: -45, width: 2.0 }),
    // Corner entry: dark opening at the back of the recess (doors cannot turn).
    { u: chamferDoorU, w: chamferDoorW, axis: "w", flip: true, turn: -45, y: 0.05, width: 1.8, height: 2.7, columns: 2 },
    ppWindow({ u: PP_S, w: 356.1, flip: true, y: 0.7, width: 4.5, height: 2.4 }),
  ],
  doors: [
    { u: (PP_NORTH[0] + PP_NORTH[1]) / 2, w: PP_W + PP_RECESS, axis: "w", flip: true, y: 0.3, width: 1.6, height: 2.6, glazed: true }, // north entry, two steps up
    { u: PP_S + PP_RECESS, w: (PP_SIDE[0] + PP_SIDE[1]) / 2, flip: true, y: 0, width: 1.6, height: 2.6, glazed: true }, // side entry on Belcourt Avenue
  ],
  stairs: [{ u: (PP_NORTH[0] + PP_NORTH[1]) / 2, w: PP_W + PP_RECESS, axis: "w", flip: true, width: 2.0, y0: 0, rise: 0.3, tone: "brick", rails: true, bare: true }], // no cheek blocks, kept inside the recess
  pavements: [
    // Red brick paver apron along 21st Avenue and round the corner (Street View shows brick pavers to the curb).
    { tone: "redBrick", points: [[-1217.5, 335.5], [-1196.6, 335.5], [-1196.6, PP_W], [-1208.6, PP_W], [PP_S, 347.7], [PP_S, 354], [-1217.5, 354]] },
    { tone: "patio", points: [[-1217.5, 354], [PP_S, 354], [PP_S, 377.5], [-1217.5, 377.5]] }, // grey concrete sidewalk east of the brick
    // Recess floors.
    { tone: "redBrick", points: cornerNotch },
    { tone: "redBrick", points: [[PP_S, PP_SIDE[0]], [PP_S + PP_RECESS, PP_SIDE[0]], [PP_S + PP_RECESS, PP_SIDE[1]], [PP_S, PP_SIDE[1]]] },
  ],
  slabs: [
    ...PP_WEST_PIERS.flatMap((u) => ppPier("w", u)),
    ...PP_SOUTH_PIERS.flatMap((w) => ppPier("u", w)),
    ...pairs(PP_WEST_PIERS).flatMap(([a, b]) => ppPanel("w", a, b)),
    ...pairs(PP_SOUTH_PIERS).flatMap(([a, b]) => ppPanel("u", a, b)),
    // Continuous projecting brick course under the parapet panels.
    { u: [-1208.6, -1196.6], w: [PP_W - 0.2, PP_W + 0.05], y0: 4.0, h: 0.18, tone: "terracotta" },
    { u: [PP_S - 0.2, PP_S + 0.05], w: [347.7, 365.5], y0: 4.0, h: 0.18, tone: "terracotta" },
    // Brick over the two recessed entries.
    { u: [PP_NORTH[0], PP_NORTH[1]], w: [PP_W, PP_W + PP_RECESS], y0: PP_DOOR_TOP, h: PP_TOP - PP_DOOR_TOP, tone: "brick" },
    { u: [PP_S, PP_S + PP_RECESS], w: [PP_SIDE[0], PP_SIDE[1]], y0: PP_DOOR_TOP, h: PP_TOP - PP_DOOR_TOP, tone: "brick" },
    // Rooftop units from the Google Earth oblique.
    hvac(-1205.5, 352.5, PP_TOP, 2.2),
    hvac(-1201, 358, PP_TOP, 1.8),
    // Brick yard wall east of the building along Belcourt Avenue, with a pale cap.
    { u: [PP_S - 0.15, PP_S + 0.2], w: [365.5, 377.5], y0: 0, h: 2.0, tone: "brick", cap: true, capTone: "limestone" },
    ...[369.5, 373.5, 377.25].map((w): Slab => ({ u: [PP_S - 0.3, PP_S + 0.25], w: [w - 0.25, w + 0.25], y0: 0, h: 2.3, tone: "brick", cap: true, capTone: "limestone" })),
  ],
};

// Belcourt Theatre, way/544397696. Grid 6.1: +u is north, the -u face is the front on Belcourt Avenue, +w is east.
// From the Google Earth oblique: the west third is the 2016 addition (brick corner block with big glass and a plain white
// panel, then a white section with four tall windows over a glass lobby under a canopy); a vertical blade marks the join
// with the historic white front (round-topped centre gable, three windows over three arched entries with awnings, arched
// poster cases either side). The auditorium block behind has a dark membrane roof; a brick strip and stair tower line the west side.
const BC_S = -1247.8; // front face
const BC_FRONT = 8.3; // front parapet, lidar 8.1 to 8.5 along the front
const BC_GABLE = { w: 267.4, half: 2.1, rise: 1.5 }; // round-topped centre gable, 4.2 m wide
const brickBox = (u: [number, number], w: [number, number], eave: number): Volume => ({ u, w, eave, roof: "flat", roofColor: "slateBlue", solidWall: "brick" });
const whiteBox = (u: [number, number], w: [number, number], eave: number): Volume => ({ u, w, eave, roof: "flat", roofColor: "slateBlue", solidWall: "white" });
const bcFront = (w: number, extra: Partial<FeatureWindow>): FeatureWindow => ({ u: BC_S, w, flip: true, y: 0, width: 1, height: 1, ...extra });
const bcDoors: FittedDoor[] = [
  { u: BC_S, w: 267.4, flip: true, y: 0, width: 2.0, height: 2.9, glazed: true, storefront: true }, // centre entry, dark glass
  { u: BC_S, w: 252.85, flip: true, y: 0, width: 1.8, height: 2.8, glazed: true, storefront: true }, // lobby doors
];
// The round gable top as stacked white courses, each as wide as an ellipse at its height.
const gable: Slab[] = Array.from({ length: 6 }, (_, i) => {
  const y = (i + 1) / 6, half = BC_GABLE.half * Math.sqrt(1 - y * y * 0.96);
  return { u: [BC_S - 0.1, BC_S + 0.5], w: [BC_GABLE.w - half, BC_GABLE.w + half], y0: BC_FRONT + i * BC_GABLE.rise / 6, h: BC_GABLE.rise / 6, tone: "white" };
});
// Rounded fabric awning over one arched entry: three brown courses stepping back.
const awning = (w: number): Slab[] => [[0.85, 0.85], [0.7, 0.6], [0.45, 0.35]].map(([half, out], i): Slab =>
  ({ u: [BC_S - out!, BC_S], w: [w - half!, w + half!], y0: 2.65 + i * 0.2, h: 0.2, tone: "paving" })); // tan fabric

const BELCOURT: Massing = {
  grid: 6.1,
  baseH: 0,
  volumes: [
    brickBox([BC_S, -1241], [239.3, 248], 9.7), // addition corner block (lidar 9.7)
    whiteBox([BC_S, -1241], [248, 258], BC_FRONT), // addition lobby
    whiteBox([BC_S, -1241], [258, 277.3], BC_FRONT), // historic front
    brickBox([-1241, -1221], [239.3, 247], 8.5), // west strip on the parking lot (lidar 8.5)
    brickBox([-1221, -1216.3], [239.3, 247], 9.9), // stair tower at the NW corner (lidar 9.9)
    { ...whiteBox([-1241, -1212.7], [247, 277.3], 8.1), solidWall: "towerConcrete" }, // auditorium block (lidar 8.1), grey flank
    { ...whiteBox([-1236, -1233], [273, 276], 9.8), solidWall: "towerConcrete" }, // lidar block on the east side, top 9.8
  ],
  featureWindows: [
    // Corner block: glass on the west part of the south face with a 3 m brick pier east of it, glass on the west face.
    bcFront(242.2, { y: 4.0, width: 5.0, height: 2.8, columns: 3, clearGlass: true }),
    bcFront(242.2, { y: 0.15, width: 5.2, height: 3.0, columns: 3, clearGlass: true }),
    bcFront(246.3, { y: 0.6, width: 1.2, height: 1.8, columns: 1 }), // poster window in the pier
    { u: -1244.4, w: 239.3, axis: "w", flip: true, y: 4.0, width: 5.0, height: 2.8, columns: 3, clearGlass: true },
    // Lobby: four tall windows over glass either side of the doors (clear of the door and its sidelights).
    ...[249.4, 251.8, 254.2, 256.6].map((w) => bcFront(w, { y: 4.2, width: 2.2, height: 3.0, columns: 1, clearGlass: true })),
    bcFront(249.65, { y: 0.15, width: 2.9, height: 3.0, columns: 2, clearGlass: true }),
    bcFront(256.05, { y: 0.15, width: 2.9, height: 3.0, columns: 2, clearGlass: true }),
    // Historic front: three upper windows (centre one taller), two outer arched entries, arched poster cases.
    ...[263.9, 267.4, 270.9].map((w) => bcFront(w, { y: 4.4, width: 2.0, height: w === 267.4 ? 3.2 : 2.8, columns: 3 })),
    ...[264.1, 270.7].map((w) => bcFront(w, { y: 0.05, width: 2.0, height: 2.9, arch: 0.9, columns: 2, clearGlass: true })),
    ...[259.6, 261.0, 262.4, 272.4, 273.6, 274.8, 276.0].map((w) => bcFront(w, { y: 0.6, width: 0.95, height: 1.9, arch: 0.45, columns: 1 })),
  ],
  doors: bcDoors,
  pavements: [
    { tone: "patio", points: [[-1251.5, 239.3], [BC_S, 239.3], [BC_S, 277.3], [-1251.5, 277.3]] }, // sidewalk paved to the curb
  ],
  slabs: [
    // Plain white panel high on the corner block, south and west faces (the real one carries a letter, left blank here).
    { u: [BC_S - 0.15, BC_S + 0.05], w: [240, 247.4], y0: 7.0, h: 2.4, tone: "white" },
    { u: [-1247.3, -1241.6], w: [239.1, 239.4], y0: 7.0, h: 2.4, tone: "white" },
    // Canopy over the addition's ground floor, with white columns between the lobby bays.
    { u: [BC_S - 1.8, BC_S], w: [239.3, 257.6], y0: 3.5, h: 0.3, tone: "white" },
    ...[248.0, 251.1, 254.6, 257.5].map((w): Slab => ({ u: [BC_S - 0.25, BC_S], w: [w - 0.2, w + 0.2], y0: 0, h: 3.5, tone: "white" })),
    // Vertical blade at the join of addition and historic front, plain with no lettering.
    { u: [BC_S - 1.0, BC_S], w: [257.7, 257.95], y0: 3.0, h: 6.8, tone: "terracotta" },
    ...gable,
    ...[264.1, 267.4, 270.7].flatMap(awning),
    // Pilasters framing the centre bay up to the round gable.
    { u: [BC_S - 0.25, BC_S], w: [265.3, 265.55], y0: 0, h: BC_FRONT, tone: "white" },
    { u: [BC_S - 0.25, BC_S], w: [269.25, 269.5], y0: 0, h: BC_FRONT, tone: "white" },
    // Cornice line along the white front.
    { u: [BC_S - 0.2, BC_S], w: [248, 277.3], y0: BC_FRONT - 0.35, h: 0.25, tone: "white" },
    // Rooftop units on the dark membrane (Google Earth oblique).
    ...[[-1236, 252], [-1230, 258], [-1236, 264], [-1226, 266], [-1232, 270], [-1222, 260]].map(([u, w]) => hvac(u!, w!, 8.1, 1.5)),
  ],
};

export const PANCAKE_BELCOURT: Record<string, Override> = {
  "way/544397685": { family: "F9", recipe: "pancake-pantry", levels: 1, floorHeight: 4.0, wall: "brick_red", trim: "white_column", roof: "flat", parapet: true, parts: [], confidence: "medium", needsPhoto: false, massing: PANCAKE },
  "way/544397696": { family: "F8", recipe: "belcourt-theatre", levels: 2, floorHeight: 4.0, wall: "concrete", trim: "concrete", roof: "flat", parapet: false, parts: [], confidence: "medium", needsPhoto: false, massing: BELCOURT },
};
