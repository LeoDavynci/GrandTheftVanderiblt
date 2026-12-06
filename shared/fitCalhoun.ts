import type { Massing } from "./buildingSpecs";

// Calhoun Hall (way/261715433). Grid 5.2 deg: u runs north-south (43 m main block), w runs east (west face at w 119, wing end at w 149).
// Plan and eaves follow the lidar fit (public/world/lidar-massing.json). Historic photo (Vanderbilt Special Collections on Wikimedia)
// shows a limestone ground-floor base, brick above, stepped gable end pavilions and a low hipped roof.
// ESTIMATED from that photo, not measured: base height 4.6 m, stair rise 0.9 m, door size, pavilion eave 22.5 m and ridge 4.5 m (photo shows the
// end pavilions standing 3 to 4 m over the main eave), crow-step height 0.6 m, basement window size, entry walk size.
// Wall kind brick_rect (set on the landmark entry) gives rectangular grouped windows and mid red-brown brick.
const basementWindows = [-111, -106, -101, -96, -91, -86, -75].map((u) => ({ u: [u - 0.8, u + 0.8] as [number, number], w: [118.85, 119.05] as [number, number], y0: 1.2, h: 1.0, tone: "glass" as const }));
// Three crow steps of 0.6 m on the outer gable face of an end pavilion.
const crowSteps = (u: [number, number]) => [[119.3, 130.7], [121, 129], [123, 127]].map((w, i) => ({ u, w: w as [number, number], y0: 22.5 + i * 0.6, h: 0.6, tone: "stone" as const }));
export const CALHOUN: Massing = {
  grid: 5.2,
  baseH: 4.6,
  baseTone: "stone",
  baseWarm: true,
  volumes: [
    { u: [-114, -71], w: [119, 135], eave: 20, roof: "hip", ridge: 2.3, ridgeAlong: "u" },
    { u: [-104, -85], w: [135, 149], eave: 19.3, roof: "gable", ridge: 2.2, ridgeAlong: "u", smoothRoof: true },
    { u: [-85, -81], w: [139, 149], eave: 21.5, roof: "hip", ridge: 1.7, ridgeAlong: "w" },
    { u: [-71, -68], w: [119, 131], eave: 22.5, roof: "gable", ridge: 4.5, ridgeAlong: "u", smoothRoof: true },
    { u: [-117, -114], w: [119, 131], eave: 22.5, roof: "gable", ridge: 4.5, ridgeAlong: "u", smoothRoof: true },
  ],
  // Arched entrance on the west face, small stoop (position estimated from the historic photo).
  doors: [{ u: -80, w: 119, y: 0.9, width: 2.4, height: 3.4, axis: "w", flip: true, arch: 1.2 }],
  slabs: [...basementWindows, ...crowSteps([-117, -116.6]), ...crowSteps([-68.4, -68])],
  // Entry walk, 2.4 m wide and 8 m long, from the stoop west to the path.
  pavements: [{ points: [[-81.2, 116.5], [-78.8, 116.5], [-78.8, 108.5], [-81.2, 108.5]], tone: "paving" }],
  stairs: [{ u: -80, w: 119, width: 3.4, axis: "w", flip: true, rise: 0.9 }],
};
