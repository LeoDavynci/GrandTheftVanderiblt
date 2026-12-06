import type { FeatureWindow, FittedDoor, Massing, Slab, Stair, Volume } from "./buildingSpecs";

// Buttrick Hall (way/180245096). Grid 5.7 deg: u runs north, w runs east. Plan registered to the OSM ring.
// Heights start from the lidar fit (eaves 16 to 18.5 m, penthouse 21.6 m). Estimates are marked "est".
// References: Anecdote renovation photos and elevations, historic photos (see data/reference/buttrick/README.md).
// Not placed (no usable photo of the side): sunken areaway fence, north end, east and west site paths.
const body = { smoothRoof: true, roofColor: "sage" } as const; // pitched metal roofs read green-gray in the elevations
const oculus = (u: number, w: number, flip: boolean, y: number): FeatureWindow =>
  ({ u, w, axis: "w", flip, y, width: 1.5, height: 1.5, round: true, profile: "sash" });
const WEST_FACE = 32.6;
const EAST_FACE = 62.3;
const OCULUS_Y = 15.6; // est: oculi sit just under the eave in the long elevation
const TERRACE_H = 1.1; // est: terrace is about 4 stone courses above the lawn

const volumes: Volume[] = [
  // West body, ridge along the long axis.
  { u: [-302.7, -235.8], w: [WEST_FACE, 43], eave: 17.8, roof: "gable", ridge: 1.6, ridgeAlong: "u", ...body },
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

// est: 1.2 m iron fence on the sunken areaway (gallery7); side not photo-confirmed, placed west of the south wing.
const groundRails: [number, number][][] = [[[-298, 30.5], [-286, 30.5]]];
const oriel: FeatureWindow = { u: -252, w: 31, axis: "w", flip: true, y: 1.8, width: 3, height: 3.8, depth: 0.8, columns: 3, profile: "oriel" };
const featureWindows: FeatureWindow[] = [
  oriel,
  // est: 6 x 6 m stone arch hood on the pavilion gable face (ext03)
  { u: -252, w: WEST_FACE, axis: "w", flip: true, y: 11.5, width: 6, height: 6, arch: 1, columns: 3, depth: 0.3, profile: "tracery" },
  ...[-298, -292, -286, -280, -274, -268, -238].map((u) => oculus(u, WEST_FACE, true, OCULUS_Y)),
  ...[-266, -260, -254, -248, -242, -236].map((u) => oculus(u, EAST_FACE, false, OCULUS_Y)),
];

export const BUTTRICK: Massing = { grid: 5.7, baseH: 1.8, baseTone: "stone", volumes, slabs, groundRails, stairs, doors, featureWindows };
