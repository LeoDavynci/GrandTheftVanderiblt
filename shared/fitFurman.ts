import type { Massing, Volume } from "./buildingSpecs";

// Furman Hall. Grid 57.7: +u bearing 57.7, +w bearing 147.7. The front (arched entrance between two
// octagonal turrets) faces +w. Plan and roof heights come from the OSM ring and USGS lidar (lidar-massing.json
// reported 17.5 m wings, 8.1 m rear block, 20.7 to 21 m turret tops). ESTIMATED from photos, not measured: floor
// bands at 1.6 (raised basement), 5.8, 9.9, 13.9 m; entrance arch size; stair rise; rear screen wall height.
const bands = [1.6, 5.8, 9.9, 13.9];
const wing = (u: [number, number], w: [number, number], eave: number, extra: Partial<Volume> = {}): Volume =>
  ({ u, w, eave, roof: "flat", roofColor: "slate", parapet: true, coping: true, quoins: true, bands: bands.filter((b) => b < eave), ...extra });

export const FURMAN: Massing = {
  grid: 57.7,
  baseH: 1.4, baseTone: "stone", // raised basement course with arched windows (SW and NE photos)
  volumes: [
    wing([73.5, 86.5], [80.3, 107.9], 17.8),
    wing([86.5, 107.6], [93.4, 109.2], 18.2),
    wing([107.6, 120.6], [80.2, 108.3], 17.9),
    wing([86.6, 107.6], [73.3, 93.4], 8.5, { roofColor: "membrane", quoins: false }),
    // Two short octagonal turrets with crenellated tops (Furman_Hall.png).
    wing([87.9, 92.5], [106.5, 110.7], 20.9, { chamfer: 1.05, crown: true, bands: [1.6, 5.8, 9.9, 13.9, 17.5] }),
    wing([100.5, 105.7], [106.5, 110.7], 21, { chamfer: 1.1, crown: true, bands: [1.6, 5.8, 9.9, 13.9, 17.5] }),
  ],
  // Deep arched entrance centered between the turrets, reached by a short flight from the front walk.
  archDoors: [{ u: 96.5, w: 109.2, y: 1.4, width: 3.3, height: 4.6, rise: 1.4 }],
  stairs: [{ u: 96.5, w: 109.2, axis: "w", width: 4.2, rise: 1.4, light: true, cheekHeight: 0.3, cheekWidth: 0.35, rails: false }],
  featureWindows: [
    // Tall arched window above the entrance (aerial and front photos).
    { u: 96.5, w: 109.2, axis: "w", y: 6.2, width: 2.6, height: 5.2, arch: 1.2, columns: 3, profile: "tracery" },
  ],
  slabs: [
    // Entrance landing and front walk apron.
    { u: [93.4, 99.6], w: [109.2, 112.4], y0: 0, h: 1.3, tone: "stone", foundation: true, facadeGrade: true },
    // Stone screen wall with a gate gap in front of the low rear section (NW Street View), ESTIMATED 2.4 m tall.
    { u: [70, 100], w: [70.6, 71.4], y0: 0, h: 2.4, tone: "stone", cap: true },
  ],
};
