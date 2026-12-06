import type { Massing } from "./buildingSpecs";

// Calhoun Hall (way/261715433). Grid 5.2 deg: u runs north-south (43 m main block), w runs east (west face at w 119, wing end at w 149).
// Plan and eaves follow the lidar fit (public/world/lidar-massing.json). Historic photo (Vanderbilt Special Collections on Wikimedia)
// shows a limestone ground-floor base, brick above, stepped gable end pavilions and a low hipped roof.
// ESTIMATED from that photo, not measured: base height 4.6 m, stair rise 0.9 m, door size, pavilion eave 22.5 m and ridge 3 m (photo shows the
// end pavilions standing 3 to 4 m over the main eave with a flat stepped top), crow-step height 0.6 m, basement window size, entry walk size.
// Wall kind brick_calhoun (set on the landmark entry) gives tall windows grouped in threes, mid red-brown brick, buff frames.
// bands: [] drops the cream floor bands (the photos show none).
const basementWindows = [-111, -106, -101, -96, -91, -86, -75].map((u) => ({ u: [u - 0.9, u + 0.9] as [number, number], w: [118.85, 119.05] as [number, number], y0: 1.0, h: 1.2, tone: "glass" as const }));
// Three crow steps, 0.8 m high and 0.6 m deep, on the outer gable face of an end pavilion.
const crowSteps = (u: [number, number]) => [[118.5, 130.7], [120.4, 128.8], [122.4, 126.8]].map((w, i) => ({ u, w: w as [number, number], y0: 22.5 + i * 0.8, h: 0.8, tone: "stone" as const }));
export const CALHOUN: Massing = {
  grid: 5.2,
  baseH: 4.6,
  baseTone: "stone",
  baseWarm: true,
  volumes: [
    { u: [-114, -71], w: [119, 135], eave: 20, roof: "hip", ridge: 2.3, ridgeAlong: "u", bands: [] },
    { u: [-104, -85], w: [135, 149], eave: 19.3, roof: "gable", ridge: 2.2, ridgeAlong: "u", bands: [], smoothRoof: true },
    { u: [-85, -81], w: [139, 149], eave: 21.5, roof: "hip", ridge: 1.7, ridgeAlong: "w", bands: [] },
    { u: [-71, -68], w: [118.2, 131], eave: 22.5, roof: "gable", ridge: 3, ridgeAlong: "u", bands: [], smoothRoof: true },
    { u: [-117, -114], w: [118.2, 131], eave: 22.5, roof: "gable", ridge: 3, ridgeAlong: "u", bands: [], smoothRoof: true },
  ],
  // Arched entrance on the west face, small stoop (position estimated from the historic photo).
  doors: [{ u: -80, w: 118.1, y: 0.9, width: 3.4, height: 5, axis: "w", flip: true, arch: 1.7, pointed: true }],
  slabs: [...basementWindows, ...crowSteps([-117, -116.4]), ...crowSteps([-68.6, -68]),
    // Stone entrance surround: 3.4 m door plus 1.2 m stone each side, 7 m high, with 0.8 m piers rising past the first floor (door photo).
    { u: [-82.9, -77.1], w: [118.1, 119], y0: 0, h: 7, tone: "stone" },
    { u: [-83.7, -82.9], w: [117.8, 119], y0: 0, h: 8.6, tone: "stone", cap: false },
    { u: [-77.1, -76.3], w: [117.8, 119], y0: 0, h: 8.6, tone: "stone", cap: false }],
  // Entry walk, 3 m wide, from the stoop west to the path (path position estimated).
  pavements: [{ points: [[-81.5, 115.5], [-78.5, 115.5], [-78.5, 104], [-81.5, 104]], tone: "paving" }],
  stairs: [{ u: -80, w: 118.1, width: 4, axis: "w", flip: true, rise: 0.9 }],
};
