import type { FeatureWindow, Massing, Slab } from "./buildingSpecs";

// Facing the house from the drive, the projecting gable is to the left.
const deck = 1.46;
const sash = { width: 1.21, height: 2.36, columns: 2, trimTone: "limestone", transomFraction: 0.51 } as const;
const posts = [298.4, 301.2, 304, 306.6];

export const VAUGHN: Massing = {
  grid: 82.3, baseH: 1.45, baseTone: "stone", closedEaves: true,
  volumes: [
    { u: [-67.5, -55.4], w: [297.9, 317.1], roof: "hip", ridgeAlong: "w", eave: 9.8, ridge: 2.6,
      roofColor: "slate", seamedHip: true, bands: [] },
    { u: [-61.5, -54.9], w: [309.2, 315.9], roof: "gable", ridgeAlong: "u", eave: 9.8, ridge: 3.2,
      gableTone: "bensonBrick", gableTrim: 0.22, roofColor: "slate", bands: [] },
    { u: [-75.4, -67.5], w: [300, 309], roof: "hip", ridgeAlong: "w", eave: 7.1, ridge: 1.8, roofColor: "slate" },
    { u: [-54.9, -53.2], w: [310, 315.1], eave: 5.26, roof: "hip", ridgeAlong: "w", ridge: 0.83,
      roofColor: "slate", outline: [[-54.9, 310], [-53.98, 310], [-53.2, 310.78], [-53.2, 314.32], [-53.98, 315.1], [-54.9, 315.1]], bands: [] },
  ],
  doors: [{ u: -55.4, w: 307.9, y: deck, width: 1.32, height: 2.96, fanlight: true }],
  featureWindows: [
    ...[311.31, 312.55, 313.79].map((w): FeatureWindow => ({
      ...sash, u: -53.2, w, width: 0.87, y: 2.09, height: 2.83, arch: 0.21,
    })),
    { ...sash, u: -54.9, w: 312.55, y: 6.22, height: 2.75, width: 2.05, arch: 0.6, lancets: true },
    ...[301.2, 304, 307.9].map((w): FeatureWindow => ({ ...sash, u: -55.4, w, y: 6.13 })),
    ...[301.2, 304].map((w): FeatureWindow => ({ ...sash, u: -55.4, w, y: 2.04 })),
    ...[297.9, 317.1].flatMap(w => [-64.8, -61.5, -58.2].flatMap(u =>
      [2.04, 6.13].map((y): FeatureWindow => ({ ...sash, u, w, y, axis: "w", flip: w < 307 })))),
  ],
  slabs: [
    // White openwork screen under the front rake in the 2023 Facilities photo.
    { u: [-54.88, -54.69], w: [310.24, 314.86], y0: 10.57, h: 0.13, tone: "white" },
    ...Array.from({ length: 11 }, (_, i): Slab => {
      const offset = (i - 5) * 0.38;
      return { u: [-54.87, -54.72], w: [312.49 + offset, 312.61 + offset], y0: 10.7, h: 2.14 - Math.abs(offset) * 0.96, tone: "white" };
    }),
    { u: [-55.4, -52.9], w: [298, 309.2], y0: 0, h: deck, foundation: true, facadeGrade: true, tone: "brick" },
    { u: [-53.4, -53.04], w: [297.9, 309.2], y0: 5.02, h: 0.3, tone: "limestone" },
    ...posts.map((w): Slab => ({ u: [-53.33, -53.11], w: [w - 0.11, w + 0.11], y0: deck, h: 3.56, tone: "limestone" })),
    ...[deck + 0.1, deck + 0.87].map((y0): Slab => ({ u: [-53.29, -53.15], w: [298.4, 306.6], y0, h: 0.1, tone: "limestone" })),
    ...Array.from({ length: 32 }, (_, i): Slab => {
      const w = 298.55 + i * 0.254;
      return { u: [-53.26, -53.18], w: [w, w + 0.09], y0: deck + 0.2, h: 0.67, tone: "limestone" };
    }),
    { u: [-64, -63], w: [300.2, 301.2], y0: 10, h: 3.5, tone: "brick" },
    { u: [-64.12, -62.88], w: [300.08, 301.32], y0: 13.5, h: 0.18, tone: "limestone" },
  ],
  ramps: [
    { u: [-55.4, -52.7], w: [297.9, 309.2], y: [5.96, 5.33], tone: "slate", canopyThickness: 0.19 },
    { u: [-52.9, -50.8], w: [306.9, 308.9], y: [deck, 1.28], tone: "brick", foundation: true },
  ],
  walks: [{ points: [[-51, 307.9], [-45, 307.9], [-41.6, 307.4]], width: 2, tone: "sidewalk" }],
};
