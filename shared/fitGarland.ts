import type { Massing, Volume } from "./buildingSpecs";

// Garland Hall, grid 6.6 deg. u runs north-ish, w runs east-ish. Plan from the OSM ring.
// Historic brick wings use USGS lidar eaves and rises. The east addition (glass and rust panel, opened 2025)
// postdates the lidar, so its heights are estimates read from the Skanska and Hustler photos.
const flat = (u: Volume["u"], w: Volume["w"], eave: number, extra: Partial<Volume> = {}): Volume =>
  ({ u, w, eave, roof: "flat", ...extra });

// Addition plan with a 4 m chamfer at the south-east corner (low u, high w). Estimate from the Skanska hero photo.
const ADDITION: [number, number][] = [[-196, 141], [-150, 141], [-150, 160], [-192, 160], [-196, 156]];

export const GARLAND: Massing = {
  grid: 6.6,
  baseH: 3.2, // estimate: limestone basement course, matches the 3.2 m visible on the south and east faces
  baseTone: "stone",
  volumes: [
    // Main block with hipped roof between the two gabled end pavilions (lidar eave 17.1, rise 3.1).
    { u: [-190.4, -152.6], w: [124.8, 141], eave: 17.1, roof: "hip", ridge: 3.1, ridgeAlong: "u", bands: [4.2] },
    // End pavilions, ridge across the building (lidar 17.6 and 18.2 eave).
    { u: [-152.6, -141], w: [119.6, 141], eave: 17.6, roof: "gable", ridge: 2.6, ridgeAlong: "w", bands: [4.2] },
    { u: [-200, -190.4], w: [120.5, 142.6], eave: 18.2, roof: "gable", ridge: 2.2, ridgeAlong: "w", bands: [4.2] },
    // Full-height stone entrance bay, 7 m wide, 1.6 m proud of the west wall, to about 20 m (estimate, taller than the 17.1 m eave).
    flat([-175, -168], [123.2, 124.8], 20, { solidWall: "stone", parapet: true }),
    // East addition ground floor, concrete under the glass storefront (4.4 m, estimate).
    flat([-196, -150], [141, 160], 4.4, { outline: ADDITION, solidWall: "towerConcrete" }),
    // Rust copper panel floors above 4.4 m. Estimated top 20 m (hero photo: about 1.1x the brick eave), with 0.6 m parapet.
    flat([-196, -150], [141, 160], 20, { y0: 4.4, outline: ADDITION, solidWall: "brick", parapet: true }),
  ],
  doors: [
    // Arched entrance 2.5 m wide, 3.5 m high, on the top landing of the stair (9 risers x 0.19 m = 1.71 m).
    { u: -171.5, w: 123.2, y: 1.71, width: 2.5, height: 3.5, axis: "w", flip: true, arch: 1, pointed: true },
  ],
  stairs: [
    { u: -171.5, w: 123.2, width: 5, axis: "w", flip: true, rise: 1.71, trim: true, light: true, rails: true },
  ],
  ramps: [
    // Railed accessible ramp east of the stair, falling toward the south end.
    { u: [-168, -153], w: [121.8, 124.6], y: [1.71, 0], axis: "u", rails: true, tone: "stone" },
  ],
  slabs: [
    // Curved forecourt planter and retaining wall west of the entrance, approximated straight.
    { u: [-190.4, -174.5], w: [121.2, 123.4], h: 1.2, tone: "stone", cap: true },
    // Glass storefront on the south and east faces and the chamfer, 4.4 m (estimate).
    { u: [-196.35, -196], w: [141, 156], y0: 0, h: 4.4, tone: "glass" },
    { u: [-192, -150], w: [160, 160.35], y0: 0, h: 4.4, tone: "glass" },
    { u: [-194.2, -193.8], w: [155.2, 160.8], y0: 0, h: 20, tone: "glass", turn: -45 },
    // Set-back glass top floor to 22 m (estimate).
    { u: [-194, -178], w: [143, 158], y0: 20, h: 2, tone: "glass" },
  ],
  pavements: [
    // Brick paver walk east of the addition.
    { points: [[-196, 160], [-150, 160], [-150, 166], [-196, 166]], tone: "paving" },
  ],
  groundRails: [[[-194, 167.5], [-152, 167.5]]],
};
