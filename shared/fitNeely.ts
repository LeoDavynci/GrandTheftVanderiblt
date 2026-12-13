import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

// Alumni Lawn is at negative u. Retain the two different LiDAR tower heights.
const towers: Volume[] = [
  { u: [-82.9, -76.6], w: [55.4, 61.7], eave: 15.3, roof: "flat", roofColor: "membrane", parapet: true },
  { u: [-82.9, -76.6], w: [70, 76.3], eave: 15.5, roof: "flat", roofColor: "membrane", parapet: true },
];
const center = 65.85;
const sill = 0.38;

export const NEELY: Massing = {
  grid: 59, baseH: 0.64, baseTone: "stone", closedEaves: true,
  volumes: [
    ...towers,
    { u: [-82, -76.6], w: [61.7, 70], eave: 11.9, roof: "flat", roofColor: "sage", bands: [] },
    { u: [-76.6, -49.3], w: [55.4, 76.3], eave: 10.1, roof: "gable", ridge: 2.1, ridgeAlong: "u", roofColor: "sage", bands: [] },
    // The aerial shows a transverse ridge before the narrower backstage projection.
    { u: [-49.3, -44.2], w: [55.4, 76.3], eave: 10.1, roof: "gable", ridge: 2.1, ridgeAlong: "w", roofColor: "sage", bands: [] },
    { u: [-44.2, -39.3], w: [60.5, 73.2], eave: 9.7, roof: "gable", ridge: 1, ridgeAlong: "u", roofColor: "sage", bands: [] },
  ],
  doors: [{ u: -82, w: center, flip: true, y: sill, width: 2.36, height: 3.06, arch: 0.54, fanlight: true }],
  featureWindows: [
    ...[-72, -67, -62, -57, -52].flatMap(u => [55.4, 76.3].map((w): FeatureWindow => ({
      u, w, axis: "w", flip: w < center, y: 2.1, width: 2.15, height: 5.95, arch: 1.02, columns: 3, trimTone: "limestone",
    }))),
    ...[58.55, 73.15].flatMap(w => [2.05, 7.15].map((y): FeatureWindow => ({
      u: -82.9, w, flip: true, y, width: 1.6, height: 3.65, arch: 0.8, columns: 2, trimTone: "limestone",
    }))),
    ...[-2.18, 0, 2.18].map((offset): FeatureWindow => ({
      u: -82, w: center + offset, flip: true, y: 5.28, width: 1.64, height: 4.32, arch: 0.82, columns: 2, trimTone: "limestone",
    })),
  ],
  slabs: [
    ...towers.flatMap(({ u, w, eave }) => [eave - 0.44, eave - 3.1].map((y0): Slab => ({
      u: [u[0] - 0.13, u[1] + 0.13], w: [w[0] - 0.13, w[1] + 0.13], y0, h: 0.21, tone: "limestone",
    }))),
    { u: [-82.29, -82], w: [61.7, 70], y0: 4.55, h: 0.25, tone: "limestone" },
  ],
  pavements: [{ points: [[-82, 61.7], [-82, 70], [-85.5, 70], [-85.5, 61.7]], tone: "flagstone" }],
  walks: [{ points: [[-85.4, center], [-98.3, center]], width: 3.2, tone: "sidewalk" }],
};
