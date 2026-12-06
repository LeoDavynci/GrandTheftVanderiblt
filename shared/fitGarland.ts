import type { Massing, Volume } from "./buildingSpecs";

// Garland Hall, grid 6.6 deg. u runs north-ish, w runs east-ish. Plan from the OSM ring.
// Historic brick wings use USGS lidar eaves and rises. The east addition (glass and rust panel, opened 2025)
// postdates the lidar, so its heights are estimates read from the Skanska and Hustler photos.
const flat = (u: Volume["u"], w: Volume["w"], eave: number, extra: Partial<Volume> = {}): Volume =>
  ({ u, w, eave, roof: "flat", ...extra });

export const GARLAND: Massing = {
  grid: 6.6,
  baseH: 2.4, // estimate: limestone basement course is about one low floor high
  baseTone: "stone",
  volumes: [
    // Main block with hipped roof between the two gabled end pavilions (lidar eave 17.1, rise 3.1).
    { u: [-190.4, -152.6], w: [124.8, 141], eave: 17.1, roof: "hip", ridge: 3.1, ridgeAlong: "u", bands: [4.2] },
    // End pavilions, ridge across the building (lidar 17.6 and 18.2 eave).
    { u: [-152.6, -141], w: [119.6, 141], eave: 17.6, roof: "gable", ridge: 2.6, ridgeAlong: "w", bands: [4.2] },
    { u: [-200, -190.4], w: [120.5, 142.6], eave: 18.2, roof: "gable", ridge: 2.2, ridgeAlong: "w", bands: [4.2] },
    // Projecting stone entrance bay on the west face, below the roof line.
    flat([-175, -168], [123.4, 124.8], 16, { solidWall: "stone" }),
    // East addition: rust panel box, estimated 18.4 m (about 4 floors of 4.4 m plus parapet).
    flat([-196, -150], [141, 160], 18.4, { roofColor: "membrane", bands: [4.4, 8.8, 13.2] }),
    // Set-back glass top floor, estimated to 20.2 m.
    flat([-194, -178], [143, 158], 20.2, { y0: 18.4, roofColor: "membrane" }),
  ],
  stairs: [
    // Entrance flight faces west, about nine risers, rise estimated 1.7 m.
    { u: -171.5, w: 124.8, width: 5, axis: "w", flip: true, rise: 1.7, trim: true, light: true, rails: true },
  ],
  ramps: [
    // Railed accessible ramp east of the stair, falling toward the south end.
    { u: [-168, -153], w: [121.8, 124.6], y: [1.7, 0], axis: "u", rails: true, tone: "stone" },
  ],
  slabs: [
    // Curved forecourt planter and retaining wall west of the entrance, approximated straight.
    { u: [-190.4, -174.5], w: [121.2, 123.4], h: 1.2, tone: "stone", cap: true },
    // Glass south end of the addition.
    { u: [-196.4, -196], w: [141, 160], y0: 0, h: 19.2, tone: "towerGlass" },
  ],
  pavements: [
    // Brick paver walk east of the addition.
    { points: [[-196, 160], [-150, 160], [-150, 166], [-196, 166]], tone: "paving" },
  ],
  groundRails: [[[-194, 167.5], [-152, 167.5]]],
};
