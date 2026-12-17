import type { CoveredPassage, FeatureWindow, FittedDoor, Massing, Pavement, Ramp, Slab, Volume, VaultSection } from "./buildingSpecs";
import { gridPoint } from "./grid";

// Align the exterior drawing to the two OSM records. Coordinates below use
// the 75 dpi plot of floors 1 to 4, with West End along the top of the sheet.
const grid = 58.9;
const u = (x: number) => -382.65 + (x - 170) * 0.101;
const w = (y: number) => -115.60 + (y - 25) * 0.103;
type Span = [number, number];
type SheetPoint = [number, number];

const point = ([x, y]: SheetPoint): SheetPoint => [u(x), w(y)];
const walk = (width: number, ...points: SheetPoint[]) => ({ width, points: points.map(point) });
const bounds = (x: Span, y: Span) => ({ u: [u(x[0]), u(x[1])] as Span, w: [w(y[0]), w(y[1])] as Span });
const bands = [4.1, 8.05, 11.85, 15.65];
const westDatum = 0.49;
const tallSills = [1.02, 4.62, 8.58, 12.48, 16.05];
const raisedEastSills = [1.88, 4.62, 8.58, 12.48, 16.05];
const courtSills = [4.35, 8.52, 12.48, 16.05];

const gable = (x: Span, y: Span, eave: number, ridge: number, ridgeAlong: "u" | "w", dormers?: number): Volume =>
  ({ ...bounds(x, y), eave, ridge, ridgeAlong, roof: "gable", smoothRoof: true, brickDiaper: true, bands: bands.filter((band) => band < eave), dormers });

const sash = (axis: "u" | "w", flip: boolean, face: number, stations: readonly number[], sills: readonly number[],
  paired: readonly number[] = []): FeatureWindow[] => stations.flatMap((at) => sills.map((y) => ({
    u: u(axis === "u" ? face : at), w: w(axis === "w" ? face : at), y, axis, flip,
    width: paired.includes(at) ? 2.22 : 1.12, height: y < 4 ? 1.72 : 2.12, columns: paired.includes(at) ? 2 : 1, profile: "sash",
  })));

const feature = (x: number, planY: number, sill: number, width: number, height: number,
  style: Pick<FeatureWindow, "axis" | "flip" | "arch" | "profile" | "depth" | "columns">): FeatureWindow =>
  ({ u: u(x), w: w(planY), y: sill, width, height, ...style });

const door = (x: number, planY: number, y: number, direction: Pick<FittedDoor, "axis" | "flip">): FittedDoor =>
  ({ u: u(x), w: w(planY), y, width: 1.95, height: 3.15, arch: 0.72, pointed: true, glazed: true, ...direction });

const passage = (x: Span, y: Span, floor: Span, top: number, mouth: VaultSection,
  vault: VaultSection, bands: number[], doors: [number, -1 | 1][]): CoveredPassage => ({
  ...bounds(x, y), floor, top, mouth, vault, bands, lanterns: [0.18, 0.5, 0.82],
  recesses: doors.map(([x, side]) => ({ u: u(x), side, depth: 0.64, width: 1.7, height: 2.7, rise: 0.64 })),
});

const westGate = passage([484, 608], [524, 592], [1.51, 1.99], 7.68,
  { width: 4.20, spring: 3.12, height: 4.78 }, { width: 4.88, spring: 3.49, height: 5.38 },
  [4], [[523, -1], [570, 1]]);
const eastGate = passage([834, 942], [525, 591], [3.65, 3.84], 9.70,
  { width: 4.18, spring: 3.18, height: 4.98 }, { width: 4.86, spring: 3.58, height: 5.58 },
  [4.15], [[864, -1], [913, 1]]);

const patio = (x: Span, y: Span, top: number): Slab =>
  ({ ...bounds(x, y), y0: top - 0.14, h: 0.14, tone: "patio", facadeGrade: true });
const paved = (...points: SheetPoint[]): Pavement => ({ points: points.map(point), tone: "patio" });
const ramp = (x: Span, y: Span, grades: Span, axis: "u" | "w"): Ramp =>
  ({ ...bounds(x, y), y: grades, axis, foundation: true });
const coping = (x: Span, y: Span, height: number): Slab =>
  ({ ...bounds(x, y), h: height, onGround: true, cap: true, capTone: "stone", tone: "brick" });

const westWing: Massing = {
  grid, closedEaves: true, baseH: 0.45, baseTone: "stone",
  volumes: [
    gable([217, 324], [157, 486], 19.0, 4.9, "w", 5),
    gable([323, 509], [345, 451], 18.45, 4.45, "u", 3),
    { ...gable([215, 324], [399, 486], 19, 4.9, "w"), y0: 15.85, quoins: true, brickDiaper: false },
  ],
  featureWindows: [
    ...sash("u", true, 217, [182, 214, 247, 280, 312, 345, 375, 407, 446], tallSills, [214, 375]),
    ...sash("u", false, 324, [181, 213, 247, 274, 305, 331], courtSills, [247]),
    ...sash("w", true, 345, [352, 387, 427, 467, 491], courtSills, [387, 467]),
    ...sash("w", false, 451, [349, 376, 439, 474], tallSills, [349, 439]),
    ...sash("w", false, 486, [234, 260, 292, 309], [1.3, 4.9, 9, 13], [260]),
    feature(268, 486, 16.5, 3.06, 2.55, { axis: "w", arch: 0.45, profile: "sash", columns: 3 }),
  ],
  doors: [door(406, 451, 0.6, { axis: "w" })],
  slabs: [{ ...patio([390, 422], [451, 472], 0.6), foundation: true }],
  pavements: [paved([388, 471], [424, 471], [424, 538], [443, 552], [430, 571], [389, 549])],
  ramps: [ramp([390, 422], [472, 499], [0.6, 0.56], "w")],
};

const eave = 18.4;
const gateEave = 23.5;
const gateY = [519, 592];
const westGateCenter = (westGate.w[0] + westGate.w[1]) / 2;
const westVaultClearance = westGate.vault.width / 2 + 0.08;
const towers: Volume[] = [487, 608].flatMap((x) => gateY.flatMap((y, i): Volume[] => {
  const shaft = { ...bounds([x - 17, x + 17], [y - 17, y + 17]), chamfer: 0.79, roof: "flat" as const };
  const lowerWidth: Span = i === 0
    ? [shaft.w[0], Math.min(shaft.w[1], westGateCenter - westVaultClearance)]
    : [Math.max(shaft.w[0], westGateCenter + westVaultClearance), shaft.w[1]];
  const openCrown = i === 0 && x === 608;
  return [
    { ...shaft, w: lowerWidth, eave: westGate.top, bands: [4], brickDiaper: true },
    { ...shaft, y0: westGate.top, eave: gateEave + 1.65,
      roofColor: "membrane", bands: [8.02, 20.9, 23.4], brickDiaper: true },
    { ...shaft, y0: gateEave + 1.65, eave: gateEave + (openCrown ? 4.25 : 3.0), crown: true, openCrown },
  ];
}));

const mainWing: Massing = {
  grid, closedEaves: true, baseH: 0.58, baseTone: "stone",
  volumes: [
    // West End Avenue. Three cross-gabled bays interrupt the slate spine.
    gable([171, 291], [31, 158], 19.4, 5.2, "w"),
    gable([289, 511], [52, 158], eave, 4.7, "u", 4),
    gable([508, 617], [29, 158], 19.45, 5.2, "w"),
    gable([615, 811], [37, 143], 19.05, 5.05, "u", 4),
    gable([809, 978], [31, 143], eave, 4.8, "u", 3),
    { ...gable([191, 273], [27, 118], 19.45, 5.4, "w"), quoins: true },
    { ...gable([390, 451], [46, 104], 19.35, 3.1, "w"), y0: 15.4 },
    { ...gable([838, 914], [24, 105], 20, 4.75, "w"), quoins: true },
    { ...bounds([541, 615], [25, 80]), eave: 25.5, roof: "flat", roofColor: "membrane", parapet: true,
      bands: [4.1, 8.05, 12.0, 16.1, 21.2, 24.9], brickDiaper: true },
    // Two northern courts and the site-facing cross wing between them and the public court.
    gable([509, 617], [157, 435], 18.5, 4.75, "w", 5),
    gable([849, 957], [141, 409], 18.95, 5.0, "w", 4),
    { ...gable([813, 985], [324, 433], 19.1, 4.4, "u", 2), roof: "hip" },
    gable([618, 852], [324, 434], 17.7, 4.15, "u", 4),
    { ...bounds([618, 654], [204, 324]), eave: 9.05, roof: "flat", roofColor: "membrane", bands: [8.55] },
    { ...bounds([653, 818], [293, 324]), eave: 9.05, roof: "flat", roofColor: "membrane", bands: [8.55] },
    // The dining wing has a two-storey hall with four large lights and four dormers.
    gable([603, 838], [594, 701], 13.55, 5.0, "u", 4),
    gable([489, 605], [593, 740], 15.0, 4.75, "w", 2),
    gable([834, 976], [605, 701], 17.3, 4.15, "w"),
    { ...bounds([834, 942], [433, 525]), eave: eastGate.top, roof: "flat", bands: [4.15] },
    { ...bounds([834, 942], [591, 605]), eave: eastGate.top, roof: "flat", bands: [4.15] },
    // The single 24th Avenue ridge runs across the raised passage.
    { ...gable([834, 942], [433, 605], 18.0, 4.45, "w", 3), y0: eastGate.top },
    gable([491, 598], [433, 529], 17.55, 4.45, "w", 1),
    { ...bounds([484, 608], [524, 592]), y0: westGate.top, eave: gateEave, roof: "flat", roofColor: "membrane", parapet: true,
      bands: [8.0, 12.2, 16.3, 22.7], brickDiaper: true },
    ...towers,
    { ...bounds([520, 591], [109, 152]), y0: 20.2, eave: 23.55, roof: "flat", roofColor: "membrane", bands: [23.22] },
    { ...bounds([815, 856], [320, 364]), y0: 20.2, eave: 23.8, roof: "flat", roofColor: "membrane", bands: [23.43] },
    { ...bounds([425, 479], [346, 384]), y0: 20.0, eave: 23.4, roof: "flat", roofColor: "membrane", bands: [23.06] },
    ...([[305, 100], [796, 86], [682, 356], [889, 300], [267, 130]] satisfies SheetPoint[]).map(([x, y]): Volume =>
      ({ ...bounds([x - 9, x + 9], [y - 11, y + 11]), y0: 20.15, eave: 25.05,
        roof: "flat", roofColor: "membrane", bands: [24.5] })),
  ],
  passages: [westGate, eastGate],
  // Low hedges on the north and east returns of the public court.
  shrubs: [
    ...Array.from({ length: 19 }, (_, i) => ({ u: u(629 + 9 * i), w: w(442), size: [0.98, 0.58 + (i % 3) * 0.04, 0.82] as [number, number, number] })),
    ...[493, 501, 509, 517].map((y) => ({ u: u(827), w: w(y), size: [0.78, 0.56, 0.88] as [number, number, number] })),
  ],
  featureWindows: [
    ...sash("w", true, 31, [182, 280, 823], tallSills, [280]),
    ...sash("w", true, 31, [929, 961], raisedEastSills),
    ...sash("w", true, 52, [309, 333, 363, 476, 498], tallSills, [363, 476]),
    ...sash("w", true, 37, [638, 663, 691, 726, 753, 780, 798], tallSills, [663, 726, 780]),
    ...sash("w", true, 25, [578], [4.6, 13.05, 18.1], []),
    ...sash("w", true, 27, [207, 257], [1.05, 4.62, 8.58, 12.48]),
    ...sash("w", true, 24, [852, 892], [1.63]),
    ...[4.55, 8.50, 12.46].map((y) => feature(421, 46, y, 2.5, 2.52,
      { axis: "w", flip: true, columns: 2, depth: 0.62, profile: "oriel" })),
    feature(232, 27, 7.8, 3.45, 7.4, { axis: "w", flip: true, columns: 3, depth: 0.72, profile: "oriel" }),
    ...[4.55, 8.5, 12.45].map((y) => feature(871, 24, y, 3.45, 2.7,
      { axis: "w", flip: true, columns: 4, profile: "sash" })),
    ...([[232, 27], [421, 46], [871, 24]] satisfies SheetPoint[]).map(([x, y]) =>
      feature(x, y, 16.15, 2.35, 2.94, { axis: "w", flip: true, columns: 2, arch: 0.52, profile: "sash" })),
    ...sash("u", true, 171, [53, 78, 104, 136], tallSills, [78, 104]),
    ...sash("w", false, 158, [342, 367, 401, 437, 469, 492], courtSills, [367, 437, 492]),
    ...sash("w", false, 143, [639, 667, 695, 722, 751, 779, 808, 831], courtSills, [667, 722, 779]),
    ...sash("u", true, 509, [178, 201, 228, 260, 292, 325], courtSills, [201, 260]),
    ...sash("u", false, 617, [171, 196, 229, 260, 289, 315], courtSills, [196, 260]),
    ...sash("u", true, 849, [160, 185, 214, 245, 274, 304], courtSills, [185, 245, 304]),
    ...sash("u", false, 957, [158, 185, 215, 246, 275, 303], [4.28, 8.6, 12.49, 16.1], [185, 246, 303]),
    ...sash("u", false, 985, [346, 374, 405], [4.5, 8.68, 12.75, 16.55], [346, 405]),
    ...sash("w", true, 324, [662, 696, 728, 761, 798], [9.62, 13.05, 15.45], [696, 761]),
    ...sash("w", false, 434, [639, 668, 698, 725, 751, 778, 811, 835], [8.63, 12.6, 15.3], [698, 778]),
    ...[652, 717, 781].map((x) => feature(x, 434, 2.85 + (x - 652) * 0.009, 4.1, 5.65,
      { axis: "w", columns: 3, arch: 1.35, depth: 0.26, profile: "tracery" })),
    ...[687, 743].map((x) => feature(x, 594, 2.66 + (x - 631) * 0.006, 4.2, 6.25,
      { axis: "w", flip: true, columns: 3, arch: 1.45, depth: 0.26, profile: "tracery" })),
    feature(631, 594, 5.77, 3.6, 3.14, { axis: "w", flip: true, columns: 3, arch: 1.1, profile: "sash" }),
    feature(800, 594, 6.98, 3.6, 2.94, { axis: "w", flip: true, columns: 3, arch: 1.1, profile: "sash" }),
    ...sash("w", false, 701, [628, 660, 695, 729, 769, 810, 862, 892], [4.12, 8.35, 10.3], [660, 729, 810, 892]),
    ...sash("w", false, 701, [931, 956], [4.75, 8.35, 12.3], [931]),
    ...sash("u", false, 942, [451, 478, 505, 598], [4.68, 8.85, 12.8, 15.7], [478, 505]),
    ...sash("u", true, 834, [453, 482, 508], [4.55, 8.85, 12.8, 15.7], [482]),
    ...sash("u", false, 976, [624, 654, 681], [5.05, 9.05, 13], [654]),
    ...sash("u", true, 489, [621, 655, 685, 717], [3.32, 7.38, 11.55], [655, 717]),
    ...sash("w", false, 740, [513, 543, 576], [3.5, 7.65, 11.9], [543]),
    ...[484, 608].flatMap((x) => [
      ...[7.6, 11.7, 15.6].map((y) => feature(x, 558, Math.max(y, westGate.top + 0.21), 3.02, y < westGate.top ? 2.40 : 2.66,
        { flip: x === 484, columns: 4, profile: "oriel" })),
      feature(x, 558, 19.46, 2.62, 2.72, { flip: x === 484, columns: 2, arch: 0.73, profile: "sash" }),
    ]),
    ...[470, 625].flatMap((x) => gateY.flatMap((y) => [4.1, 9.8, 15.55].map((sill) =>
      feature(x, y, sill, 0.82, 2.51, { flip: x === 470, columns: 1, arch: 0.53, profile: "sash" })))),
  ],
  doors: [
    door(834, 474, 3.37, { flip: true }),
    door(631, 594, 2.33, { axis: "w", flip: true }),
    door(800, 594, 3.55, { axis: "w", flip: true }),
  ],
  walks: [
    walk(1.75, [353, 332], [398, 286], [479, 309]),
    walk(1.8, [673, 285], [708, 249], [781, 186], [824, 266]),
  ],
  pavements: [
    paved([313, 574], [364, 555], [424, 541], [484, 541], [484, 575], [423, 574], [359, 590], [318, 605]),
    // Walk around the lawn, meeting the landing below the Great Room arch.
    paved([609, 449], [812, 449], [812, 465], [627, 465], [627, 500], [609, 500]),
    paved([625, 465], [638, 465], [659, 541], [641, 541]),
    paved([765, 465], [781, 465], [722, 545], [700, 545]),
    { tone: "mulch", points: [point([622, 435]), point([799, 435]), point([799, 448]), point([622, 448])] },
    { tone: "mulch", points: [point([821, 489]), point([834, 489]), point([834, 523]), point([821, 523])] },
    paved([608, 542], [650, 541], [726, 546], [801, 542], [834, 543], [834, 571], [800, 571], [730, 568], [650, 570], [608, 573]),
    paved([616, 579], [809, 579], [809, 594], [616, 594]),
    paved([620, 560], [638, 556], [662, 582], [635, 588], [620, 570]),
    paved([788, 555], [808, 558], [810, 579], [793, 585], [783, 579]),
    paved([805, 544], [804, 507], [814, 466], [834, 460], [834, 486], [825, 513], [834, 550]),
    paved([942, 542], [1012, 540], [1012, 574], [942, 573]),
    // West End garden walk and the narrow sidewalk down 24th Avenue.
    paved([177, -22], [986, -22], [986, -3], [177, -3]),
    paved([235, -88], [255, -88], [255, -9], [235, -9]),
    paved([891, -100], [910, -100], [910, -9], [891, -9]),
    paved([986, -22], [997, -22], [997, 587], [986, 587]),
  ],
  ramps: [
    // The two vault floors use the same grades as their side-door thresholds.
    ...[westGate, eastGate].map((gate): Ramp => ({
      u: gate.u, w: gate.w, y: gate.floor, axis: "u", tone: "patio",
    })),
    ramp([618, 647], [566, 579], [2.15, 2.33], "w"),
    ramp([785, 814], [566, 579], [3.47, 3.55], "w"),
    ramp([771, 812], [461, 487], [2.62, 3.37], "u"),
  ],
  slabs: [
    patio([618, 647], [579, 594], 2.33),
    patio([785, 814], [579, 594], 3.55),
    patio([812, 834], [461, 487], 3.37),
    coping([418, 478], [533, 538.5], 0.37),
    coping([632, 766], [534, 540], 0.38),
    coping([749, 775], [537, 542.5], 0.34),
    coping([181, 301], [12, 17.5], 0.27),
    coping([317, 461], [23, 27.5], 0.24),
    coping([481, 624], [9, 14], 0.35),
    coping([664, 790], [13, 19.5], 0.32),
    coping([814, 882], [8, 13.5], 0.28),
    coping([915, 971], [8, 13.5], 0.30),
    // Pale vertical bars and brick panels connect the three gate window tiers.
    ...([[482, 485], [607, 610]] satisfies Span[]).flatMap((x): Slab[] => [
      ...([[10.26, 11.7], [14.36, 15.6]] satisfies Span[]).flatMap(([bottom, top]) =>
        [543.4, 550.7, 558, 565.3, 572.6].map((y): Slab =>
          ({ ...bounds(x, [y - 0.72, y + 0.72]), y0: bottom, h: top - bottom, tone: "stone" }))),
      ...[10.49, 14.54].flatMap((y0) => [547, 554, 562, 569].flatMap((y, col): Slab[] =>
        [0, 1, 2].map((row) => ({ ...bounds(x, [y - 2.2, y + 2.2]), y0: y0 + row * 0.3,
          h: 0.18, tone: (col + row) % 2 ? "cobble" : "brick" })))),
    ]),
    { ...bounds([404, 438], [46, 52]), y0: 4.17, h: 12.1, tone: "brick" },
  ],

};

// OSM splits the west return from the rest of the college. The west record
// has a lower terrain datum, so raise its roof lines and window rows to meet.
for (const v of westWing.volumes) {
  v.eave += westDatum;
  if (v.y0 !== undefined) v.y0 += westDatum;
  v.bands = v.bands?.map((band) => band + westDatum);
}
for (const window of westWing.featureWindows ?? []) window.y += westDatum;

export const ROTHSCHILD_FITS: Readonly<Record<string, Massing>> = {
  "relation/14057334#0": westWing,
  "relation/14057334#1": mainWing,
};

// Public-court lampposts from the March 2026 panorama and photographer views.
export const ROTHSCHILD_COURT_LAMPS = ([[639, 529], [733, 529], [777, 576]] satisfies SheetPoint[]).map((at) => {
  const [x, z] = gridPoint(grid, ...point(at));
  return { x, z };
});
