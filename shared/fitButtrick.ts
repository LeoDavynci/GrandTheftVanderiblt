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
  // Gabled stone-trimmed pavilion on the west face with the oriel (est: peak about 1.6 m over the main ridge).
  { u: [-261, -243], w: [WEST_FACE, 43], eave: 18.6, roof: "gable", ridge: 2.8, ridgeAlong: "w", ...body },
  // East strip.
  { u: [-279, -224], w: [55, EAST_FACE], eave: 17, roof: "hip", ridge: 1.3, ridgeAlong: "u", roofColor: "sage" },
  // Cross bars, south wing and east pavilion.
  { u: [-282, -271], w: [43, 55], eave: 16.6, roof: "gable", ridge: 1.5, ridgeAlong: "w", ...body },
  { u: [-299, -284], w: [43, 49.3], eave: 16.1, roof: "gable", ridge: 1.7, ridgeAlong: "u", ...body },
  { u: [-283, -279], w: [55, 62.4], eave: 15.9, roof: "gable", ridge: 1.2, ridgeAlong: "u", ...body },
  // New north wing (flat, glazed entrance hall on the west face).
  { u: [-232.6, -218], w: [47, 59.6], eave: 16.9, roof: "flat", roofColor: "membrane" },
  { u: [-268, -254], w: [51, 55], eave: 18.5, roof: "flat" },
  { u: [-249, -235], w: [51, 55], eave: 18.4, roof: "flat" },
  // Rooftop penthouse: the elevations show a long glazed box above the ridge.
  { u: [-268, -235], w: [43, 51], eave: 21.6, roof: "flat", roofColor: "membrane" },
  { u: [-254, -249], w: [51, 54], eave: 20.6, roof: "flat" },
  { u: [-235, -232], w: [50, 53], eave: 20, roof: "flat" },
];

// Stone terrace in front of the north wing: the two pointed entrance arches face west onto it.
const slabs: Slab[] = [
  { u: [-236, -217.5], w: [36, 47], h: TERRACE_H, tone: "stone", cap: true },
];
const stairs: Stair[] = [
  { u: -226.5, w: 36, axis: "w", flip: true, width: 5, rise: TERRACE_H, light: true },
];
const doors: FittedDoor[] = [-229.5, -223.5].map((u) => ({ u, w: 47, y: TERRACE_H, width: 2.6, height: 4, axis: "w", flip: true, pointed: true, arch: 1.4 }));

const oriel: FeatureWindow = { u: -252, w: 31, axis: "w", flip: true, y: 1.8, width: 3, height: 3.8, depth: 0.8, columns: 3, profile: "oriel" };
const featureWindows: FeatureWindow[] = [
  oriel,
  ...[-298, -292, -286, -280, -274, -268, -238].map((u) => oculus(u, WEST_FACE, true, OCULUS_Y)),
  ...[-266, -260, -254, -248, -242, -236].map((u) => oculus(u, EAST_FACE, false, OCULUS_Y)),
];

export const BUTTRICK: Massing = { grid: 5.7, baseH: 1.8, baseTone: "stone", volumes, slabs, stairs, doors, featureWindows };
