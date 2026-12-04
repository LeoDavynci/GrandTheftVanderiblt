import type { Massing, Slab, Volume } from "./buildingSpecs";

const flat = (u: Volume["u"], w: Volume["w"], eave: number, y0?: number): Volume =>
  ({ u, w, eave, roof: "flat", ...(y0 === undefined ? {} : { y0 }) });

// Plan bounds come from local OSM rings in the shared grid. Roof heights come from the 0.5 m USGS
// building-return grids, adjusted to the runtime terrain base. The DSM and DTM help identify open areas.
export const CAMPUS_FITS_CORE: Readonly<Partial<Record<string, Massing>>> = {
  "way/1465205768": { // Rand Hall
    grid: 58.8,
    volumes: [
      { ...flat([-135.9, -111.7], [116.7, 128.8], 12.2), roofColor: "slate" },
      flat([-111.7, -101], [116.7, 128.8], 12.2),
      { ...flat([-141.1, -135.9], [128.8, 134.2], 13.7), roofColor: "slate" },
      { ...flat([-141.1, -135.9], [134.2, 140], 11.2), roofColor: "slate" },
      { ...flat([-135.9, -118.7], [128.8, 133], 12.9), roofColor: "slate" },
      { u: [-135.9, -111.7], w: [122.6, 139.4], eave: 9.9, roof: "gable", ridge: 4.5, ridgeAlong: "u", roofColor: "membrane", smoothRoof: true, y0: 9.4 },
      flat([-135.9, -118.7], [133, 139.4], 9.9),
      { ...flat([-140.3, -118.7], [139.4, 146], 8), roofColor: "slate" },
      flat([-139.7, -135.9], [146, 154], 8.3),
      flat([-139.2, -135.9], [154, 162], 8.3),
      flat([-138.7, -135.9], [162, 168], 8.3),
      flat([-135.9, -124], [146, 168], 12.5),
      flat([-124, -118.7], [146, 154], 8.3),
      flat([-124, -118.7], [154, 168], 12.5),
      flat([-138.7, -118.7], [168, 169.7], 12.6),
      flat([-135.9, -118.7], [169.7, 181.9], 12.6),
      flat([-141.5, -108], [181.9, 196.8], 12.6),
      flat([-118.7, -101.7], [128.8, 149], 12.1),
      flat([-118.7, -105.6], [149, 181.9], 12.5),
      flat([-105.6, -102.5], [149, 171.5], 8.4),
      flat([-105.6, -102.5], [171.5, 174], 12.5),
      flat([-105.6, -99.6], [174, 181.9], 12.6),
      flat([-108, -99.6], [181.9, 190.3], 12.6),
      flat([-117.7, -114.2], [128.6, 133.1], 17.1, 12.1),
      { u: [-119, -117], w: [185.4, 187.4], y0: 12.6, eave: 12.75, roof: "hip", ridge: 0.65, roofColor: "slate", smoothRoof: true },
      { u: [-115, -113], w: [185.4, 187.4], y0: 12.6, eave: 12.75, roof: "hip", ridge: 0.65, roofColor: "slate", smoothRoof: true },
    ],
    // The long ramp sits between staggered masonry walls. The broad lower apron turns toward Fleming Yard.
    slabs: [
      // North plaza and the later Fleming Yard deck, with a planting break around the existing tree.
      { u: [-125.5, -102.2], w: [110.5, 116.8], y0: 3.05, h: 1.2, tone: "cobble2", facadeGrade: true },
      { u: [-125.5, -102.2], w: [104.8, 110.5], y0: 3.05, h: 1.2, tone: "deck", facadeGrade: true },
      { u: [-125.5, -115.1], w: [100.7, 104.8], y0: 3.05, h: 1.2, tone: "deck" },
      { u: [-110.3, -105.5], w: [101.2, 104.8], y0: 3.05, h: 1.2, tone: "deck" },
      { u: [-115.1, -110.3], w: [104.5, 104.82], y0: 3.3, h: 1.24, tone: "brick" },
      { u: [-115.1, -114.76], w: [100.7, 104.5], y0: 3.3, h: 1.24, tone: "brick" },
      { u: [-110.64, -110.3], w: [100.7, 104.5], y0: 3.3, h: 1.24, tone: "brick" },
      { u: [-115.1, -110.3], w: [100.7, 101.02], y0: 3.3, h: 1.24, tone: "brick" },
      { u: [-101.72, -97.55], w: [117.8, 128.8], y0: 2.75, h: 1.5, tone: "cobble2", facadeGrade: true },
      { u: [-101.72, -97.55], w: [128.8, 140], y0: 2.75, h: 1.5, tone: "cobble2", facadeGrade: true },
      { u: [-101.12, -100.82], w: [117.2, 128.8], y0: 7.72, h: 0.72, tone: "stone" },
      { u: [-101.82, -101.51], w: [128.8, 142], y0: 7.72, h: 0.72, tone: "stone" },
      { u: [-97.55, -95.4], w: [117.8, 119.1], y0: 2.95, h: 1.3, tone: "cobble2" },
      { u: [-97.7, -97.38], w: [119.95, 133.4], y0: 3, h: 1.25, tone: "brick" },
      { u: [-97.7, -96.6], w: [133.12, 133.4], y0: 3.05, h: 1.2, tone: "brick" },
      { u: [-95.45, -95.12], w: [119.2, 131.9], y0: 2.95, h: 1.52, tone: "brick" },
      { u: [-96.12, -95.12], w: [119.2, 119.48], y0: 3.08, h: 1.41, tone: "brick" },
    ],
    ramps: [
      { u: [-105.5, -98.5], w: [102.7, 105], y: [4.25, 3.03], tone: "deck" },
      { u: [-97.38, -95.44], w: [118.1, 132.25], axis: "w", y: [4.25, 3.38], tone: "cobble2" },
    ],
    pavements: [
      // June 2019 Street View shows a flush service drive with a lighter pad against the walls.
      { points: [[-162.4, 164.55], [-162.4, 161.5], [-144.35, 161.5], [-144.35, 156.8],
        [-139, 156.8], [-138.65, 168],
        [-135.75, 169.5], [-135.65, 180.65], [-141.4, 182.1], [-141.2, 196.45], [-147.2, 196.75],
        [-155.4, 192.15], [-146.3, 192.7], [-143.1, 191.1], [-142.9, 181.2], [-138.6, 180.4],
        [-138.5, 173], [-140.85, 171.75], [-140.9, 164.55]], tone: "patio" },
      { points: [[-177, 169.6], [-162.4, 169.6], [-162.4, 164.55], [-140.9, 164.55], [-140.85, 171.75],
        [-138.5, 173], [-138.6, 180.4], [-142.9, 181.2], [-143.1, 191.1], [-146.3, 192.7],
        [-155.4, 192.15], [-167.5, 185.75], [-176.3, 183]], tone: "cobble2" },
      // Connect the wall-side concrete to the campus sidewalk and wrap the dining wing.
      { points: [[-101.7, 142.7], [-96.4, 143.2], [-96.25, 173.6], [-95.4, 191.9], [-91.75, 194.5],
        [-122.8, 206.51], [-126.43, 204.14], [-147.2, 196.75], [-141.2, 196.45], [-107.8, 196.5],
        [-107.55, 189.95], [-99.75, 189.9], [-99.85, 174.2], [-102.75, 173.45], [-102.8, 148.8], [-102, 148.8]], tone: "patio" },
      { points: [[-105, 116.85], [-104.5, 114.9], [-102.4, 112.4], [-96, 112.4], [-94.2, 117], [-93.3, 119.2], [-92.9, 126],
        [-90.6, 128.05], [-87.8, 127.85], [-86.35, 129.05], [-85.85, 131.9], [-87.55, 132.65], [-88.2, 131.1],
        [-89.91, 131.1], [-90.15, 132.15], [-92.45, 132.4], [-92.7, 137.2],
        [-93.4, 139.8], [-96.4, 143.2], [-101.7, 142.7], [-101.95, 116.85]], tone: "cobble2" },
    ],
    stairs: [
      { u: -102.2, w: 111.7, width: 3.7, y0: 3.1, rise: 1.15, tone: "brick", brickCheeks: true, cheekHeight: 0.16, cheekWidth: 0.24, tread: 0.33, rails: true },
      { u: -99.6, w: 117.8, axis: "w", flip: true, width: 4.1, y0: 3.18, rise: 1.07, tone: "cobble2", brickCheeks: true, cheekHeight: 0.16, cheekWidth: 0.17, tread: 0.34 },
      { u: -99.6, w: 140, axis: "w", width: 4.1, y0: 3.78, rise: 0.47, tone: "cobble2", brickCheeks: true, cheekHeight: 0.12, cheekWidth: 0.17, tread: 0.33 },
      { u: -97.55, w: 136.6, width: 5.8, y0: 3.47, rise: 0.78, tone: "cobble2", brickCheeks: true, cheekHeight: 0.14, cheekWidth: 0.23, tread: 0.33, rails: true },
      { u: -90.35, w: 129.6, width: 2.7, y0: 2.5, rise: 0.54, tone: "patio", cheekHeight: 0.24, cheekWidth: 0.17, tread: 0.31 },
    ],
    patioTables: [
      { u: -121.8, w: 102.7, y: 4.25, tone: "paving" },
      { u: -120, w: 107.1, y: 4.25, tone: "sky" },
      { u: -114.1, w: 108.4, y: 4.25, tone: "brick" },
      { u: -107.9, w: 103.1, y: 4.25, tone: "sky" },
    ],
    featureWindows: [
      { u: -101, w: 122.8, y: 8.5, width: 10.6, height: 2.3, columns: 8, depth: 0.06 },
      { u: -101.7, w: 138.6, y: 8.5, width: 18.2, height: 2.3, columns: 13, depth: 0.06 },
      { u: -101, w: 118.5, y: 4.55, width: 1.8, height: 3.6, columns: 2, depth: 0.06 },
      { u: -101.7, w: 130.7, y: 4.5, width: 3.2, height: 3.1, columns: 2, depth: 0.06 },
    ],
    doors: [
      { u: -101.7, w: 138.5, y: 4.25, width: 2.5, height: 2.65, glazed: true },
    ],
  },

  "way/1465205624": { // Sarratt Student Center
    grid: 58.8,
    volumes: [
      flat([-206.2, -187], [135, 152.9], 10.6),
      flat([-187, -181], [135, 154.4], 12.8),
      flat([-181, -175], [126, 155], 12.8),
      flat([-175, -172], [122.6, 155], 12.8),
      flat([-176.7, -171.8], [101.5, 111.2], 14.3),
      flat([-173.1, -160.9], [87.5, 92.3], 14.3),
      flat([-172.5, -161], [92.3, 101.5], 14.3),
      flat([-171.8, -152], [92.3, 111.5], 14.3),
      flat([-171.8, -152], [111.5, 125.1], 15.7),
      flat([-172, -162], [101.5, 110.9], 18.6, 14.3),
      flat([-152, -137.1], [110.9, 124.9], 14.7),
      flat([-152, -136.5], [124.9, 128.8], 14),
      flat([-172, -144.1], [125.1, 136.8], 13.8),
      // The surface raster drops to 2–5 m in the inner recess and on the Rand-facing setback.
      flat([-172, -167.3], [136.8, 154.3], 13),
      flat([-167.3, -162.7], [141.1, 154.3], 13.2),
      flat([-162.7, -144.1], [136.8, 146.5], 13.8),
      flat([-162.2, -144.1], [146.5, 161.8], 18.4),
      flat([-144.1, -141.45], [128.9, 143], 13.4),
      flat([-144.1, -141.05], [143, 160], 9.8),
    ],
  },

  "way/544413710": { // Jean & Alexander Heard Library
    grid: 5.6,
    volumes: [
      flat([-279.5, -270.1], [222.8, 266.5], 17.6),
      flat([-270.1, -233], [229.2, 266.5], 17.6),
      flat([-233, -223.3], [223.2, 267.8], 17.6),
      flat([-269.3, -233.8], [262.6, 290.8], 22),
      flat([-279.5, -270.1], [237.6, 250.4], 20.7, 17.6),
      flat([-270.1, -233], [233.9, 264.7], 20.1, 17.6),
      flat([-233, -223.3], [237.6, 250.4], 20.7, 17.6),
      flat([-272.3, -265.9], [230.2, 237.6], 24.1, 17.6),
      flat([-272.3, -265.9], [251.1, 258.2], 24.1, 17.6),
      flat([-242, -235.3], [230.2, 237.6], 24.1, 17.6),
      flat([-242, -235.3], [251.1, 258.2], 24.1, 17.6),
      flat([-262.5, -242.2], [265.9, 275.4], 25.2, 22),
      flat([-251.2, -247.1], [242.3, 248.3], 24.9, 20.1),
    ],
  },

  "way/1050096510": { // Kissam Center
    grid: 58.7,
    volumes: [
      { u: [121, 142.5], w: [-82.2, -69.1], eave: 14, roof: "gable", ridge: 3.3, ridgeAlong: "u", smoothRoof: true },
      { u: [152, 173], w: [-69, -55.6], eave: 14, roof: "gable", ridge: 3.3, ridgeAlong: "u", smoothRoof: true },
      flat([123.9, 141], [-69.1, -52.5], 6.9),
      flat([128.2, 141], [-69.1, -55.7], 11.8, 6.9),
      flat([141, 149.5], [-69.1, -57.4], 14.1),
      flat([142.5, 149.5], [-75.1, -69.1], 14.3),
      flat([149.5, 152], [-75.1, -55.3], 13.7),
      flat([139.9, 168.8], [-91.5, -82.2], 7.3),
      flat([142.5, 152], [-82.2, -75.1], 11.8),
      flat([152, 168.9], [-82.2, -69], 11.8),
      flat([149, 161], [-55.6, -52.1], 18.3),
      flat([148, 162.1], [-86.3, -81.6], 18.4, 7.3),
      { u: [148.3, 162.1], w: [-91.5, -86.3], eave: 22.5, roof: "gable", ridge: 5.9, ridgeAlong: "w", smoothRoof: true, y0: 7.3 },
    ],
  },

  "way/1050096509": { // Moore College, adjoining Kissam Center
    grid: 58.7,
    volumes: [
      { u: [75.9, 88.1], w: [-106.6, -31.9], eave: 21.6, roof: "gable", ridge: 5, ridgeAlong: "w", smoothRoof: true },
      { u: [70.8, 88.1], w: [-106.6, -94.5], eave: 21.6, roof: "gable", ridge: 5, ridgeAlong: "u", smoothRoof: true },
      { u: [73.4, 88.1], w: [-66.1, -55.9], eave: 21.6, roof: "gable", ridge: 5, ridgeAlong: "u", smoothRoof: true },
      { u: [70.8, 99.8], w: [-43.1, -32.6], eave: 21.6, roof: "gable", ridge: 5, ridgeAlong: "u", smoothRoof: true },
      { u: [88.1, 149], w: [-106.5, -92.7], eave: 26.3, roof: "gable", ridge: 6.7, ridgeAlong: "u", smoothRoof: true },
      flat([88.2, 149], [-92.7, -91.8], 8.5),
      { u: [113.2, 123.7], w: [-109.2, -90.3], eave: 27.4, roof: "gable", ridge: 5.5, ridgeAlong: "w", smoothRoof: true },
      flat([87.3, 94.2], [-105.8, -94], 34.1, 21.6),
      flat([142.5, 150], [-105.8, -93.6], 34.1, 26.3),
      { u: [149, 160.7], w: [-108.5, -91.9], eave: 25.4, roof: "gable", ridge: 4.5, ridgeAlong: "w", smoothRoof: true },
      { u: [160.7, 172.1], w: [-105.6, -93], eave: 23.4, roof: "gable", ridge: 5.6, ridgeAlong: "u", smoothRoof: true },
      flat([160.7, 174.8], [-93, -91.9], 8.5),
      flat([172.1, 174.8], [-105.6, -93], 22.5),
    ],
  },

  "way/782304968": { // Warren College, adjoining Kissam Center
    grid: 58.7,
    volumes: [
      { u: [139.8, 222.3], w: [-43.6, -31.8], eave: 25.5, roof: "gable", ridge: 5.7, ridgeAlong: "u", smoothRoof: true },
      { u: [149.4, 161], w: [-51.6, -30.1], eave: 25.5, roof: "gable", ridge: 5.7, ridgeAlong: "w", smoothRoof: true },
      { u: [180.3, 190.7], w: [-46, -31.8], eave: 28.8, roof: "gable", ridge: 2.5, ridgeAlong: "u", smoothRoof: true },
      { u: [205.1, 216.9], w: [-106.5, -43.6], eave: 25.6, roof: "gable", ridge: 5.6, ridgeAlong: "w", smoothRoof: true },
      { u: [202.4, 216.9], w: [-84.7, -74.5], eave: 25.6, roof: "gable", ridge: 5.6, ridgeAlong: "u", smoothRoof: true },
      { u: [205.1, 219.6], w: [-63.9, -54], eave: 25.6, roof: "gable", ridge: 5.6, ridgeAlong: "u", smoothRoof: true },
      { u: [192.8, 222.4], w: [-105.7, -92.7], eave: 25.2, roof: "gable", ridge: 6.3, ridgeAlong: "u", smoothRoof: true },
      flat([174.9, 176.4], [-105.7, -93.1], 25.3),
      flat([174.9, 176.4], [-93.1, -92], 10.7),
      flat([176.4, 186.8], [-99.4, -92], 10.7),
      flat([186.8, 192.8], [-102.2, -93], 24.7),
      flat([186.8, 205], [-92.7, -91.9], 10.8),
      flat([204.2, 218.8], [-43.1, -31.8], 35.9, 25.4),
    ],
  },

  "way/261715434": { // Furman Hall
    grid: 57.7,
    volumes: [
      // The oblique shows a level U-shaped roof around a lower back section.
      flat([73.5, 86.5], [80.3, 107.9], 17.8),
      flat([86.5, 107.6], [93.4, 109.2], 18.2),
      flat([107.6, 120.6], [80.2, 108.3], 17.9),
      flat([86.6, 107.6], [73.3, 93.4], 8.5),
      // The two short octagonal turrets project past the front roof.
      { ...flat([87.9, 92.5], [106.5, 110.7], 20.9), chamfer: 1.05, parapet: true },
      { ...flat([100.5, 105.7], [106.5, 110.7], 21), chamfer: 1.1, parapet: true },
    ],
  },

  "way/285022929": { // Owen Graduate School of Management
    grid: 96.5,
    // The OSM shell follows the open curved court. Higher street-side wings sit on the lower roof.
    shellHeight: 14.5,
    volumes: [
      { ...flat([221.1, 263.4], [103.8, 115.4], 19.1, 14.5), roofColor: "membrane" },
      { ...flat([276.9, 288.6], [65.5, 114.8], 19.2, 14.5), roofColor: "membrane" },
      { ...flat([279.5, 288.4], [68, 83.1], 27.9, 19.2), roofColor: "membrane", solidWall: "stone" },
      { ...flat([282, 288.6], [83.1, 114.8], 24.2, 19.2), roofColor: "membrane", solidWall: "stone" },
      flat([230, 239], [104, 109.1], 22.1, 19.1),
    ],
    slabs: [
      // Glazing on the pale street corner. The upper panels share the structural bay grid.
      { u: [288.55, 288.78], w: [101.1, 113], y0: 15, h: 8, tone: "glass" },
      ...[101.1, 105.05, 109.02, 112.8].map((w): Slab => ({
        u: [288.73, 288.89], w: [w, w + 0.16], y0: 15, h: 8, tone: "stone",
      })),
    ],
  },
};
