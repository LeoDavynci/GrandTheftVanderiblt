import type { FeatureWindow, FittedDoor, Massing, Slab, Stair, Volume } from "./buildingSpecs";

// Buttrick Hall (way/180245096). Grid 5.7 deg: u runs north, w runs east. Plan registered to the OSM ring.
// Heights start from the lidar fit (eaves 16 to 18.5 m, penthouse 21.6 m). Estimates are marked "est".
// References: Anecdote renovation photos and elevations, historic photos (see data/reference/buttrick/README.md).
// IMG_5572 confirms the fenced west areaway, paired sashes and projecting stair tower.
const body = { smoothRoof: true, roofColor: "sage" } as const; // pitched metal roofs read green-gray in the elevations
const oculus = (u: number, w: number, flip: boolean, y: number): FeatureWindow =>
  ({ u, w, axis: "w", flip, y, width: 1.5, height: 1.5, round: true, profile: "sash" });
const WEST_FACE = 32.6;
const EAST_FACE = 62.3;
const OCULUS_Y = 15.6; // est: oculi sit just under the eave in the long elevation
const TERRACE_H = 1.1; // est: terrace is about 4 stone courses above the lawn

const volumes: Volume[] = [
  // West body, ridge along the long axis.
  { u: [-302.7, -235.8], w: [WEST_FACE, 43], eave: 17.8, roof: "gable", ridge: 1.6, ridgeAlong: "u", smoothRoof: true, roofColor: "garlandSlate", bands: [] },
  // Gabled stone-trimmed pavilion on the west face with the oriel (est: peak about 1.0 m over the main ridge).
  { u: [-261, -243], w: [WEST_FACE, 43], eave: 18.6, roof: "gable", ridge: 2.2, ridgeAlong: "w", ...body },
  // East strip.
  { u: [-279, -224], w: [55, EAST_FACE], eave: 17, roof: "hip", ridge: 1.3, ridgeAlong: "u", roofColor: "sage" },
  // Cross bars, south wing and east pavilion.
  { u: [-282, -271], w: [43, 55], eave: 16.6, roof: "gable", ridge: 1.5, ridgeAlong: "w", ...body },
  { u: [-299, -284], w: [43, 49.3], eave: 16.1, roof: "gable", ridge: 1.7, ridgeAlong: "u", ...body },
  { u: [-283, -279], w: [55, 62.4], eave: 15.9, roof: "gable", ridge: 1.2, ridgeAlong: "u", ...body },
  // New north wing (flat, glazed entrance hall on the west face).
  { u: [-232.6, -218], w: [47, 59.6], eave: 16.9, roof: "flat", roofColor: "slate", parapet: true },
  { u: [-268, -254], w: [51, 55], eave: 18.5, roof: "flat", roofColor: "slate", parapet: true },
  { u: [-249, -235], w: [51, 55], eave: 18.4, roof: "flat", roofColor: "slate", parapet: true },
  // Rooftop penthouse: the elevations show a long glazed box above the ridge.
  { u: [-268, -235], w: [43, 51], eave: 21.6, roof: "flat", roofColor: "slate", parapet: true },
  { u: [-254, -249], w: [51, 54], eave: 20.6, roof: "flat", roofColor: "slate", parapet: true },
  { u: [-235, -232], w: [50, 53], eave: 20, roof: "flat", roofColor: "slate", parapet: true },
];

// Stone terrace west of the pavilion and the new block north of it (ext03: oriel beside the two pointed entrance arches).
// Side follows the project page (entrance courtyard at the pavilion end); extents est.
const TERRACE_U: [number, number] = [-262, -235];
const TERRACE_W0 = 24.6;
const slabs: Slab[] = [
  { u: TERRACE_U, w: [TERRACE_W0, WEST_FACE], h: TERRACE_H, tone: "limestone", cap: true },
];
// est: 1.1 m limestone wall rim (ext03) on the west and south edges, open at the stair (u -246 to -241).
const rim = (u: [number, number], w: [number, number]): Slab => ({ u, w, y0: TERRACE_H, h: 1.1, tone: "limestone", cap: false });
slabs.push(rim([-262, -246], [TERRACE_W0, TERRACE_W0 + 0.4]), rim([-241, -235], [TERRACE_W0, TERRACE_W0 + 0.4]),
  rim([-262, -261.6], [TERRACE_W0, WEST_FACE - 5]));
// Crow-stepped pavilion shoulders (ext03): two limestone steps each side of the gable.
for (const [u0, u1] of [[-261, -259.4], [-244.6, -243]] as [number, number][])
  slabs.push({ u: [u0, u1], w: [WEST_FACE, WEST_FACE + 0.5], y0: 18.6, h: 0.9, tone: "limestone" });
slabs.push({ u: [-259.4, -257.8], w: [WEST_FACE, WEST_FACE + 0.5], y0: 19.5, h: 0.8, tone: "limestone" },
  { u: [-246.2, -244.6], w: [WEST_FACE, WEST_FACE + 0.5], y0: 19.5, h: 0.8, tone: "limestone" },
  // est: 0.6 m copper-green cap on the oriel
  { u: [-253.6, -250.4], w: [30.2, 32.6], y0: 5.6, h: 0.6, tone: "copperGreen" });
const stairs: Stair[] = [
  { u: -243.5, w: TERRACE_W0, axis: "w", flip: true, width: 5, rise: TERRACE_H, light: true },
];
// Two pointed arched entrances on the new block just north of the pavilion.
const doors: FittedDoor[] = [-240.6, -237.2].map((u) => ({ u, w: WEST_FACE, y: TERRACE_H, width: 2.2, height: 4, axis: "w", flip: true, pointed: true, arch: 1.4 }));

// Return the areaway rail to the wall at either end. Keep the approach to the north terrace clear.
const groundRails: [number, number][][] = [[[-284, 32.35], [-284, 30.92], [-272, 30.92], [-272, 32.35]]];
const oriel: FeatureWindow = { u: -252, w: 31, axis: "w", flip: true, y: 1.8, width: 3, height: 3.8, depth: 0.8, columns: 3, profile: "oriel" };
const featureWindows: FeatureWindow[] = [
  oriel,
  // est: 6 x 6 m stone arch hood on the pavilion gable face (ext03)
  { u: -252, w: WEST_FACE, axis: "w", flip: true, y: 11.5, width: 6, height: 6, arch: 1, columns: 3, depth: 0.3, profile: "tracery" },
  ...[-238].map((u) => oculus(u, WEST_FACE, true, OCULUS_Y)),
  ...[-266, -260, -254, -248, -242, -236].map((u) => oculus(u, EAST_FACE, false, OCULUS_Y)),
];

// IMG_5572, viewed from the road west of the south wing. Three pairs north of the stair,
// four to its south (last pair estimated). A brick skin hides stock glazing on this face only.
const faceW = 32.43;
const stairU = -278;
const brick = "brick_divinity_plain";
slabs.push({ u: [-302.7, -261.03], w: [faceW, WEST_FACE + 0.02], y0: -0.2, h: 17.99, facade: brick });
const strip = (u: number, w: number, width: number, depth: number, y0: number, h: number, tone: Slab["tone"], turn = 0): void => {
  slabs.push({ u: [u - width / 2, u + width / 2], w: [w - depth / 2, w + depth / 2], y0, h, tone, turn });
};
const bays = [-299.5, -294.2, -288.9, -283.6, -272.7, -268, -263.4];
for (const u of bays) {
  for (const y of [2.95, 8.05, 13.12]) {
    const height = y < 3 ? 3.28 : 3.02;
    for (const side of [-1, 1]) {
      const center = u + side * 0.78;
      featureWindows.push({ u: center, w: faceW, axis: "w", flip: true, y, width: 1.28, height,
        depth: 0.045, columns: 1, transomFraction: 0.15, trimTone: "iron", glassTone: y > 8 ? "towerGlass" : "glass" });
      strip(center, faceW - 0.06, 1.39, 0.17, y - 0.12, 0.12, "limestone");
    }
    strip(u, faceW - 0.055, 3, 0.15, y + height, 0.105, "bensonDark");
    if (y < 3) {
      strip(u, faceW - 0.1, 3.03, 0.26, y - 0.32, 0.2, "limestone");
      strip(u, faceW - 0.15, 3.13, 0.34, y - 0.4, 0.08, "calhounStone");
    }
  }
  // Round attic lights are set back into the dark roof, with their lower halves behind the cornice.
  featureWindows.push({ u, w: 32.59, axis: "w", flip: true, y: 16.53, width: 2.65,
    height: 2.65, round: true, trimTone: "bensonDark", glassTone: "towerGlass" });
  strip(u, 32.41, 0.065, 0.04, 17.82, 1.17, "iron");
  // Narrow pale recesses between the ground-level bays.
  if (u < -285 || u > -276) {
    const pier = u < -285 ? u + 2.65 : u - 1.85;
    strip(pier, 32.35, 0.51, 0.2, 0.31, 1.72, "limestone");
    strip(pier, 32.24, 0.34, 0.04, 0.39, 1.12, "stone");
  }
  if (u > -276) slabs.push({ u: [u + 1.68, u + 2.02], w: [32.21, 32.51], y0: -0.14, h: 17.45, facade: brick });
}
for (const [a, b] of [[-302.7, -280.6], [-275.4, -261.03]] as const) {
  slabs.push({ u: [a, b], w: [32.37, 32.53], y0: 16.36, h: 1.04, facade: brick });
  strip((a + b) / 2, 32.36, b - a, 0.51, 17.39, 0.34, "limestone");
  strip((a + b) / 2, 32.39, b - a, 0.45, 17.73, 0.13, "bensonDark");
}

// Two angled faces share a narrow brick corner. Estimates keep the lowest projection inside
// the fenced well. The upper lantern has a dark metal skin, pale sill and stepped lid.
const half = 2.6, projection = 1.22;
const tower = (y0: number, eave: number, out: number, wall: Partial<Volume>): Volume => {
  const w = faceW - projection - out;
  return { u: [stairU - half - out, stairU + half + out], w: [w, 35.6], y0, eave, roof: "flat", roofColor: "bronze",
    outline: [[stairU - half - out, 35.6], [stairU + half + out, 35.6], [stairU + half + out, faceW],
      [stairU, w], [stairU - half - out, faceW]], bands: [], ...wall };
};
volumes.push(tower(-0.17, 17.7, 0, { facade: brick }), tower(17.7, 21.34, 0, { solidWall: "stadiumCharcoal" }),
  tower(21.34, 21.54, 0.16, { solidWall: "stadiumCharcoal" }), tower(21.54, 21.65, 0.21, { solidWall: "garlandMetal" }));
for (const sign of [-1, 1]) {
  const u = stairU + sign * half / 2, w = faceW - projection / 2;
  const angle = sign * Math.atan2(projection, half), turn = angle * 180 / Math.PI;
  const ledge = (y: number, h: number, width: number, tone: Slab["tone"], out: number) =>
    strip(u + out * Math.sin(angle), w - out * Math.cos(angle), width, 0.13, y, h, tone, turn);
  for (const [y, height] of [[2.95, 8.28], [12.54, 3.74], [17.74, 3.06]] as const) {
    featureWindows.push({ u, w, axis: "w", flip: true, turn, y, height, width: 1.97, columns: 3,
      transomFraction: 0.15, trimTone: "iron", depth: 0.055, glassTone: y < 10 ? "glass" : "towerGlass" });
    ledge(y - 0.14, 0.14, y > 17 ? 2.89 : 2.06, "limestone", 0.06);
    if (y < 17) ledge(y + height - 0.62, 0.085, 1.86, "iron", 0.105);
  }
  for (const y of [6.38, 6.88]) ledge(y, 0.085, 1.86, "iron", 0.105);
  ledge(2.6, 0.21, 2.16, "limestone", 0.11);
  ledge(2.5, 0.1, 2.2, "calhounStone", 0.15);
}
strip(stairU, 30.92, 12, 0.28, -0.2, 0.4, "alumniBrick");
strip(stairU, 30.92, 12.06, 0.32, 0.2, 0.065, "limestone");

export const BUTTRICK: Massing = { grid: 5.7, baseH: 1.8, baseTone: "stone", volumes, slabs, groundRails, stairs, doors, featureWindows };
