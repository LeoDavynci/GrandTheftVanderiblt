import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

// Blair grid, but the hall's lowest terrain vertex is 1.01 m below Blair's.
// Re-bin the roof returns in this frame rather than copying the 6.3 degree draft.
const shell = (u: Volume["u"], w: Volume["w"], eave: number, slopeU: number): Volume => ({
  u, w, eave, slopeU, roof: "flat", roofColor: "membrane", smoothRoof: false, bands: [],
});

export const INGRAM_CENTER: Massing = {
  grid: 7.3, baseH: 0.5,
  volumes: [
    // The three metal roof sections rise away from Children's Way to the fly tower.
    shell([-1070, -1063], [-122, -96.6], 17.4, -3.3),
    shell([-1079, -1070], [-122.6, -96], 19.9, -2.8),
    shell([-1089, -1079], [-123.2, -95.4], 21.6, -2),
    { u: [-1101.2, -1089], w: [-126.3, -92], eave: 25.4, roof: "flat", roofColor: "gravel", parapet: true, bands: [] },
    ...[-121.5, -115.2, -99.5].map((w): Volume => ({
      u: [-1098.7, -1093.8], w: [w, w + 3.8], y0: 25.4, eave: 27.1, roof: "flat",
      solidWall: "towerConcrete", roofColor: "membrane",
    })),
    { u: [-1101.2, -1089], w: [-134.9, -126.3], eave: 11.3, roof: "flat", roofColor: "gravel" },
    { u: [-1101.2, -1082.2], w: [-92, -84.3], eave: 10.1, roof: "flat", roofColor: "gravel" },
    { u: [-1089, -1082.2], w: [-95.4, -92], eave: 15.3, roof: "flat" },
    { u: [-1082.2, -1063], w: [-96.6, -91.7], eave: 10.7, roof: "flat", roofColor: "gravel",
      outline: [[-1082.2, -95.4], [-1079, -95.4], [-1079, -96], [-1070, -96], [-1070, -96.6], [-1063, -96.6], [-1063, -91.7], [-1082.2, -91.7]] },
    { u: [-1089, -1079], w: [-134.9, -123.2], eave: 15.3, roof: "flat", roofColor: "gravel" },
    { u: [-1079, -1063], w: [-136, -122], eave: 10.7, roof: "flat", roofColor: "gravel", bands: [],
      outline: [[-1079, -136], [-1063, -136], [-1063, -122], [-1070, -122], [-1070, -122.6], [-1079, -122.6]] },
  ],
  doors: [{ u: -1071, w: -136, axis: "w", flip: true, width: 3, height: 3, y: 1.3, glazed: true, storefront: true }],
  featureWindows: [
    ...[-1077, -1073, -1069, -1065].map((u): FeatureWindow => ({
      u, w: -136, axis: "w", flip: true, width: 3.55, y: 5.1, height: 4.65, columns: 3, transomFraction: 0.6,
    })),
    ...[-133.7, -129.1, -124.5].map((w): FeatureWindow => ({
      u: -1063, w, y: 1.6, width: 4.05, height: 8, columns: 3, transomFraction: 0.46,
    })),
  ],
  slabs: [
    { u: [-1077, -1065], w: [-138.3, -135.9], y0: 4.53, h: 0.28, tone: "limestone" },
    ...[-1076.5, -1065.5].map((u): Slab => ({ u: [u, u + 0.32], w: [-138, -137.68], h: 4.54, y0: 0, tone: "limestone" })),
  ],
  pavements: [{ points: [[-1078, -136], [-1078, -140], [-1063, -140], [-1063, -136]], tone: "flagstone" }],
};
