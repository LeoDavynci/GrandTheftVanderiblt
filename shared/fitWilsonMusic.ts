import type { FeatureWindow, Massing, Slab } from "./buildingSpecs";

// Belmont campus, not David K. Wilson Hall. The north return projects
// towards +u, and the mapped pedestrian spur ends at +w.
const base = 2.27;
const entry = -1403.1;
const curtain = {
  y: 3.04, height: 8.84, columns: 2, trimTone: "white", glassTone: "towerGlass", transomFraction: 0.5,
} as const;

export const WILSON_MUSIC: Massing = {
  grid: 6.1, baseH: 0.32, baseTone: "stone",
  volumes: [
    { u: [-1405.6, -1380.3], w: [820, 854.1], eave: 12.4, roof: "flat", roofColor: "gravel", bands: [] },
    { u: [-1380.3, -1376.1], w: [824.6, 849.5], eave: 12.4, roof: "flat", roofColor: "gravel", bands: [] },
    { u: [-1428.9, -1405.6], w: [850.1, 854.1], eave: 12.5, roof: "flat", roofColor: "gravel", bands: [] },
    { u: [-1393, -1390], w: [835, 841], y0: 12.4, eave: 14.9, roof: "flat", solidWall: "towerConcrete", roofColor: "membrane" },
  ],
  featureWindows: [
    ...[-1382.65, -1387.35, -1392.05].map((u): FeatureWindow => ({
      ...curtain, u, w: 820, axis: "w", flip: true, width: 4.12,
    })),
    ...[826.68, 830.83, 834.98, 839.13, 843.28, 847.43].map((w): FeatureWindow => ({
      ...curtain, u: -1376.1, w, width: 3.56,
    })),
    ...[-1383, -1388, -1393, -1398].map((u): FeatureWindow => ({
      ...curtain, u, w: 854.1, axis: "w", width: 4.25,
    })),
    { ...curtain, u: entry, w: 854.1, axis: "w", y: 5.68, height: 6.2, width: 3.8 },
  ],
  slabs: [
    ...[-1394.4, -1389.7, -1385, -1380.3].map((u): Slab => ({
      u: [u - 0.23, u + 0.23], w: [819.72, 820.08], y0: 2.56, h: 9.92, tone: "white",
    })),
    ...Array.from({ length: 7 }, (_, i): Slab => {
      const w = 824.6 + 4.15 * i;
      return { u: [-1376.12, -1375.8], w: [w - 0.23, w + 0.23], y0: 2.56, h: 9.92, tone: "white" };
    }),
    ...[2.56, 11.98].flatMap((y0): Slab[] => [
      { u: [-1394.6, -1380.08], w: [819.68, 820.08], y0, h: 0.5, tone: "white" },
      { u: [-1376.2, -1375.77], w: [824.37, 849.73], y0, h: 0.5, tone: "white" },
    ]),
    { u: [entry - 2.4, entry + 2.4], w: [854, 855.7], y0: 5.16, h: 0.29, tone: "white" },
  ],
  doors: [{ u: entry, w: 854.1, axis: "w", y: base, width: 2.48, height: 2.7, glazed: true, storefront: true }],
  pavements: [{ points: [[-1405.5, 854.1], [-1400.7, 854.1], [-1400.7, 856.4], [-1405.5, 856.4]], tone: "paving" }],
};
