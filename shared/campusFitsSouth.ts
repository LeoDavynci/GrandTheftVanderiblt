import type { Massing } from "./buildingSpecs";

// Grid bearings and wall extents come from the local OSM footprints.
// Roof heights are above the building base, measured in the 0.5 m USGS LiDAR grids.
export const CAMPUS_FITS_SOUTH: Readonly<Partial<Record<string, Massing>>> = {
  // Commons Center
  "way/370608816": {
    grid: 5.3,
    volumes: [
      { u: [-684.1, -633], w: [556, 597.5], eave: 17.7, roof: "flat" },
      { u: [-686.5, -684.1], w: [559, 590.3], eave: 17.8, roof: "flat" },
      // Inset the lower south roof to follow the recess in the OSM outline.
      { u: [-689.3, -686.5], w: [558.85, 590.35], eave: 13.4, roof: "flat" },
      { u: [-691.3, -689.3], w: [558.85, 564.5], eave: 14.3, roof: "flat" },
      { u: [-691.3, -689.3], w: [584.9, 590.35], eave: 14.3, roof: "flat" },
      // The west wing and the three pitched corner roofs have distinct slopes.
      { u: [-671.3, -642.9], w: [541.15, 556], eave: 13.6, roof: "gable", ridge: 1.8, ridgeAlong: "u", smoothRoof: true },
      { u: [-685.45, -675.1], w: [546.65, 557.45], eave: 19.5, roof: "gable", ridge: 2, ridgeAlong: "u", smoothRoof: true },
      { u: [-675.1, -671.3], w: [548.2, 556], eave: 17.7, roof: "flat" },
      { u: [-642.9, -640.7], w: [548, 556], eave: 17.7, roof: "flat" },
      { u: [-640.7, -628.75], w: [548, 557.3], eave: 19.5, roof: "hip", ridge: 2, ridgeAlong: "u" },
      { u: [-685.25, -675.25], w: [592.1, 602.2], eave: 19.6, roof: "gable", ridge: 1.9, ridgeAlong: "u", smoothRoof: true },
      { u: [-638.4, -628.6], w: [591.55, 602.5], eave: 20.5, roof: "flat" },
      // The east wing steps down. Leave the gap in the roof returns at the low transition.
      { u: [-675.25, -672.6], w: [597.5, 602.5], eave: 17.8, roof: "flat" },
      { u: [-675.25, -672.6], w: [602.5, 610.35], eave: 9, roof: "flat" },
      { u: [-672.6, -649.15], w: [597.5, 610.5], eave: 9, roof: "flat" },
      { u: [-649.15, -638.4], w: [597.5, 602.4], eave: 17.8, roof: "flat" },
      { u: [-649.15, -644.5], w: [606, 609.65], eave: 9, roof: "flat" },
      { u: [-644.5, -638.4], w: [602.4, 609.6], eave: 13.3, roof: "flat" },
      // Broad, nearly level returns support two raised sections on the main roof.
      { u: [-649.1, -635.3], w: [577.9, 598.2], y0: 17.7, eave: 22.7, roof: "flat" },
      { u: [-664.8, -652.3], w: [567.5, 583], y0: 17.7, eave: 21.5, roof: "flat", chamfer: 3 },
    ],
  },

  // Peabody Library
  "way/544597178": {
    grid: 4.8,
    volumes: [
      { u: [-621.8, -583.9], w: [365.7, 386.4], eave: 13.3, roof: "flat" },
      { u: [-610.3, -595.8], w: [386.4, 388.75], eave: 14.5, roof: "flat" },
      // The slope rises across u and continues west of the OSM projection onto the main roof.
      { u: [-609.9, -599.6], w: [375, 388.75], y0: 13.3, eave: 14.9, roof: "gable", ridge: 1.4, ridgeAlong: "w", smoothRoof: true },
    ],
  },

  // Wyatt Center
  "way/234871501": {
    grid: 6.4,
    volumes: [
      { u: [-890, -867.3], w: [414, 472.1], eave: 16.5, roof: "flat" },
      { u: [-867.3, -857.58], w: [428.85, 455.35], eave: 19.7, roof: "flat" },
      { u: [-857.58, -839], w: [420, 464.2], eave: 19.7, roof: "flat" },
      { u: [-878.5, -874.6], w: [425.9, 459.1], y0: 16.5, eave: 18.2, roof: "flat" },
      { u: [-874.6, -870], w: [426.6, 458.2], y0: 16.5, eave: 18.9, roof: "flat" },
      { u: [-878.3, -872.6], w: [459.1, 463.6], y0: 16.5, eave: 18.8, roof: "flat" },
      // The three raised south roof sections are separated by returns near 16.5 m.
      { u: [-888.9, -877.8], w: [423.5, 437.6], y0: 16.5, eave: 20.9, roof: "flat" },
      { u: [-888.9, -877.5], w: [447.6, 461.6], y0: 16.5, eave: 20.9, roof: "flat" },
      { u: [-887.8, -880.9], w: [438.4, 446.3], y0: 16.5, eave: 20.9, roof: "flat" },
      { u: [-857.58, -850.8], w: [429.9, 458.1], y0: 19.7, eave: 21.3, roof: "flat" },
      // The hip approximates the central sloping roof and caps it at the measured 28.9 m peak.
      { u: [-873.6, -850.8], w: [429.6, 455.1], y0: 16.5, eave: 21.4, roof: "hip", ridge: 7.5, ridgeAlong: "w" },
    ],
  },
};
