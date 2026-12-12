import type { FeatureWindow, Massing, TurretRoof, Volume } from "./buildingSpecs";

// Facility 42, OSM way/544413718. The long walls align with the Old Gym site grid.
// Roof heights are above the lowest baked footprint vertex (world y about -6.29 m).
const GRID = 58.5;
const NORTHEAST = -153.43;
const SOUTHWEST = -192.22;
const NORTHWEST = -108.57;
const SOUTHEAST = -96.48;
const CAMPUS_WING_NE = -175.84;
const CAMPUS_WING_END = -89.47;
const PORTAL = -152.72;
const PORTAL_W = -102.18;
// Old Gym's plaza is 1.78 m above its own datum, which is 1.495 m higher.
const PLAZA = 3.275;

const southeastBay: [number, number][] = [
  [-157.48, -95.50], [-154.73, -92.71], [-150.54, -96.83], [-153.21, -99.54],
];
const northwestBay: [number, number][] = [
  [-157.44, -109.46], [-154.64, -112.26], [-150.32, -107.98], [-153.43, -104.85],
];
const bayRoof: TurretRoof = [
  [0.13, 1.09, "bensonTrim"], [0.24, 1.13, "bensonTrim"], [0.73, 0.72, "bensonSpire"],
  [1.39, 0.14, "bensonSpire"], [1.58, 0.11, "slate"], [1.66, 0, "slate"],
];
const campusEnd: [number, number][] = [
  [-185.21, -96.52], [CAMPUS_WING_NE, -96.52], [CAMPUS_WING_NE, -90.73],
  [-177.10, CAMPUS_WING_END], [-179.69, CAMPUS_WING_END], [-179.69, -90.25],
  [-181.40, -90.25], [-181.40, CAMPUS_WING_END], [-183.94, CAMPUS_WING_END], [-185.21, -90.73],
];

const brick = "brick_benson_plain";
const volumes: Volume[] = [
  { u: [SOUTHWEST, NORTHEAST], w: [NORTHWEST, SOUTHEAST], eave: 12.0, roof: "hip", ridge: 3.46, ridgeAlong: "u", roofColor: "slate", bands: [11.83] },
  { u: [-184.46, -173.27], w: [-117.16, NORTHWEST + 0.08], eave: 11.95, roof: "gable", ridge: 2.66, ridgeAlong: "w", roofColor: "slate", gableTone: "bensonBrick", smoothRoof: true },
  { u: [-186.11, -171.48], w: [-121.45, -114.54], eave: 11.90, roof: "hip", ridge: 2.76, ridgeAlong: "u", roofColor: "slate" },
  { u: [-183.43, -174.45], w: [-122.15, -117.25], eave: 11.82, roof: "gable", ridge: 2.84, ridgeAlong: "w", roofColor: "slate", gableTone: "bensonBrick", gableTrim: 0.11, smoothRoof: true },
  { u: [-185.21, CAMPUS_WING_NE], w: [SOUTHEAST, CAMPUS_WING_END], outline: campusEnd,
    eave: 11.15, roof: "gable", ridge: 3.21, ridgeAlong: "w", roofColor: "slate", gableTone: "bensonBrick", gableTrim: 0.11, smoothRoof: true },
  { u: [-194.89, SOUTHWEST + 0.04], w: [-106.96, -98.51], eave: 11.94, roof: "gable", ridge: 2.32, ridgeAlong: "u", roofColor: "slate", gableTone: "bensonBrick", smoothRoof: true },
  { u: [NORTHEAST - 0.17, PORTAL], w: [-104.79, -99.60], eave: 11.10, roof: "flat", roofColor: "slate", bands: [10.91] },
  { u: [-157.48, -150.54], w: [-99.54, -92.71], outline: southeastBay, eave: 10.85, roof: "flat", turretRoof: bayRoof },
  { u: [-157.44, -150.32], w: [-112.26, -104.85], outline: northwestBay, eave: 10.85, roof: "flat", turretRoof: bayRoof },
];

const sash = { width: 0.99, height: 1.99, depth: 0.055, columns: 1, trimTone: "bensonTrim", glassTone: "towerGlass" } as const;
const floorRows = [4.02, 7.96];
const westBays = [-190.10, -187.30, -171.35, -168.47, -165.56, -162.70, -159.72];
const lawnBays = [-190.10, -187.45, -174.03, -171.18, -168.37, -165.60, -160.55, -158.20];
const wallWindows = ([u, w]: [number, number], facing: Pick<FeatureWindow, "axis" | "flip" | "turn">, rows = floorRows): FeatureWindow[] =>
  rows.map((y) => ({ ...sash, u, w, y, ...facing }));

function bayWindows(cornerA: [number, number], cornerB: [number, number], turn: number): FeatureWindow[] {
  const [ua, wa] = cornerA, [ub, wb] = cornerB;
  return wallWindows([(ua + ub) / 2, (wa + wb) / 2], { turn });
}

export const FINANCIAL_AID: Massing = {
  grid: GRID,
  baseH: 2.92,
  baseTone: "stone",
  baseWarm: true,
  closedEaves: true,
  volumes: volumes.map((volume) => ({ ...volume, facade: brick, bands: volume.bands ?? [],
    roofSoffit: volume.roof === "flat" ? undefined : true })),
  featureWindows: [
    ...westBays.flatMap((u) => wallWindows([u, NORTHWEST], { axis: "w", flip: true })),
    ...lawnBays.flatMap((u) => wallWindows([u, SOUTHEAST], { axis: "w" })),
    ...[-182.04, -178.97, -175.88].flatMap((u) => wallWindows([u, -122.15], { axis: "w", flip: true }, [3.78, 7.63])),
    { ...sash, u: -178.94, w: -122.52, axis: "w", flip: true, y: 12.26, width: 0.96, height: 1.30 },
    ...[-184.25, -173.15].flatMap((u) => wallWindows([u, -121.45], { axis: "w", flip: true }, [3.78, 7.63])),
    ...[-119.73, -117.72, -115.68].flatMap((w) => [
      ...wallWindows([-186.11, w], { flip: true }), ...wallWindows([-171.48, w], {}),
    ]),
    ...[-182.68, -178.32].flatMap((u) => wallWindows([u, CAMPUS_WING_END], { axis: "w" })),
    ...[-93.37, -91.52].flatMap((w) => wallWindows([-185.21, w], { flip: true })),
    ...wallWindows([CAMPUS_WING_NE, -91.96], {}, [7.96]),
    ...wallWindows([-194.89, -102.72], { flip: true }, [3.86, 7.99, 11.02]),
    ...bayWindows(southeastBay[1]!, southeastBay[2]!, 45),
    ...bayWindows(southeastBay[2]!, southeastBay[3]!, -45),
    ...bayWindows(northwestBay[1]!, northwestBay[2]!, -45),
    ...bayWindows(northwestBay[2]!, northwestBay[3]!, 45),
    { u: PORTAL, w: PORTAL_W, y: 7.04, width: 3.25, height: 3.25, round: true, wheel: true, doubleRing: true,
      trimTone: "bensonTrim", glassTone: "glass", depth: 0.10 },
  ],
  doors: [
    { u: PORTAL, w: PORTAL_W, y: PLAZA, width: 2.44, height: 3.05, storefront: "green" },
    { u: -163.24, w: SOUTHEAST, axis: "w", y: PLAZA, width: 1.72, height: 2.54, arch: 0.07, glazed: true, paint: "green" },
    { u: CAMPUS_WING_NE, w: -94.41, y: PLAZA, width: 1.39, height: 2.47, arch: 0.07, glazed: true, paint: "green" },
  ],
  slabs: [
    { u: [-197.45, -153.60], w: [-127.58, -127.05], h: 0.74, onGround: true, ashlar: true, tone: "stone", cap: true, capTone: "limestone" },
    { u: [CAMPUS_WING_NE - 0.05, -157.26], w: [SOUTHEAST - 0.04, -93.50], h: PLAZA, y0: 0, tone: "patio", foundation: true, facadeGrade: true },
    { u: [-165.98, -157.26], w: [-93.51, -91.36], h: PLAZA, y0: 0, tone: "patio", foundation: true, facadeGrade: true },
    { u: [-151.26, -149.64], w: [-104.70, -104.41], h: 0.42, y0: PLAZA, tone: "bensonBrick", foundation: true },
    { u: [-151.31, -149.59], w: [-104.75, -104.36], h: 0.10, y0: PLAZA + 0.42, tone: "limestone" },
  ],
  pavements: [
    { points: [[PORTAL - 0.04, -104.73], [-151.48, -104.73], [-148.72, -103.48], [-149.03, -102.19], [-148.72, -100.90],
      [-151.57, -99.65], [PORTAL - 0.04, -99.65]],
      y: PLAZA, tone: "patio", foundation: true },
    // Wrap the terrace route outside the angled tower before joining the existing circular plaza.
    { points: [[-158.75, -93.63], [-157.00, -93.43], [-154.85, -90.66], [-148.78, -96.69],
      [-148.55, -99.48], [-148.72, -100.90], [-150.66, -100.90], [-151.02, -97.64],
      [-154.86, -93.77], [-157.00, -95.95], [-158.75, -95.95]], y: PLAZA, tone: "patio", foundation: true },
    { points: [[-186.23, -87.94], [-172.98, -87.94], [-172.98, -84.09], [-181.0, -83.76], [-186.32, -85.46]], tone: "patio" },
  ],
  ramps: [
    { u: [-149.44, -147.25], w: [-100.07, -96.49], axis: "w", y: [PLAZA, 3.1], tone: "patio", foundation: true },
    { u: [-163.94, -161.76], w: [-91.38, -84.08], axis: "w", y: [PLAZA, 2.98], tone: "patio", foundation: true },
  ],
};
