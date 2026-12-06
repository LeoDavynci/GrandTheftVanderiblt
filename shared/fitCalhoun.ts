import type { Massing } from "./buildingSpecs";

// Calhoun Hall (way/261715433). Grid 5.2 deg: u runs north-south (43 m main block), w runs east (west face at w 119, wing end at w 149).
// Plan and eaves follow the lidar fit (public/world/lidar-massing.json). Historic photo (Vanderbilt Special Collections on Wikimedia)
// shows a limestone ground-floor base, brick above, stepped gable end pavilions and a low hipped roof.
// ESTIMATED from that photo, not measured: base height 4.6 m, stair rise 0.9 m, door size.
export const CALHOUN: Massing = {
  grid: 5.2,
  baseH: 4.6,
  baseTone: "stone",
  volumes: [
    { u: [-114, -71], w: [119, 135], eave: 20, roof: "hip", ridge: 2.3, ridgeAlong: "u" },
    { u: [-104, -85], w: [135, 149], eave: 19.3, roof: "gable", ridge: 2.2, ridgeAlong: "u", smoothRoof: true },
    { u: [-85, -81], w: [139, 149], eave: 21.5, roof: "hip", ridge: 1.7, ridgeAlong: "w" },
    { u: [-71, -68], w: [121, 133], eave: 20, roof: "gable", ridge: 2, ridgeAlong: "u", smoothRoof: true },
    { u: [-117, -114], w: [121, 131], eave: 19.9, roof: "gable", ridge: 1.7, ridgeAlong: "u", smoothRoof: true },
  ],
  // Arched entrance on the west face, small stoop (position estimated from the historic photo).
  doors: [{ u: -80, w: 119, y: 0.9, width: 2.4, height: 3.4, axis: "w", flip: true, arch: 1.2 }],
  stairs: [{ u: -80, w: 119, width: 3.4, axis: "w", flip: true, rise: 0.9 }],
};
