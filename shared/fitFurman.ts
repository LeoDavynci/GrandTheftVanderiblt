import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

// Furman Hall. Grid 57.7: +u bearing 57.7, +w bearing 147.7. The front (arched entrance between two
// octagonal turrets) faces +w. Plan and roof heights come from the OSM ring and USGS lidar (lidar-massing.json
// reported 17.5 m wings, 8.1 m rear block, 20.7 to 21 m turret tops). ESTIMATED from photos, not measured: floor
// bands at 1.6 (raised basement), 5.8, 9.9, 13.9 m; entrance arch size; stair rise; eave band height; gable stub
// size and count; north terrace wall position (tree-blocked); rear screen wall height and gate position.
const bands = [1.6, 5.8, 9.9, 13.9];
const wing = (u: [number, number], w: [number, number], eave: number, extra: Partial<Volume> = {}): Volume =>
  ({ u, w, eave, roof: "flat", roofColor: "slate", coping: true, quoins: true, bands: bands.filter((b) => b < eave), ...extra });

const WING_EAVE = 17.8;
const EAVE_BAND = 1.2;
const STUB_H = 1.6;
const longFaces = [{ face: 73.5, out: -1 }, { face: 120.6, out: 1 }] as const;
const longSpan: [number, number] = [80.3, 107.9];
const bayCenters = [0, 1, 2, 3, 4].map((k) => 83.2 + k * 5.5);

// Dark metal eave band on the long wings plus Flemish gable stubs (5 per long eave) rising above the plain parapet.
const eaveSlabs: Slab[] = longFaces.flatMap(({ face, out }) => {
  const u: [number, number] = out < 0 ? [face - 0.2, face + 0.5] : [face - 0.5, face + 0.2];
  const stubs = bayCenters.map((c): Slab => ({ u, w: [c - 0.9, c + 0.9], y0: WING_EAVE, h: STUB_H, tone: "stone" }));
  return [{ u, w: longSpan, y0: WING_EAVE - EAVE_BAND, h: EAVE_BAND, tone: "slate" } satisfies Slab, ...stubs];
});

// Arched triple-light basement row on both long faces, one group per bay (SW and NE photos).
const basement: FeatureWindow[] = longFaces.flatMap(({ face, out }) =>
  bayCenters.map((c): FeatureWindow => ({
    u: face, w: c, axis: "u", flip: out < 0, y: 0.3, width: 3.2, height: 1.1, arch: 0.5, columns: 3, profile: "sash",
  })));

const screen = (u: [number, number]): Slab => ({ u, w: [70.6, 71.4], y0: 0, h: 2, tone: "stone", cap: true });
const pier = (u: number): Slab => ({ u: [u - 0.4, u + 0.4], w: [70.3, 71.7], y0: 0, h: 2.5, tone: "stone", cap: true });

export const FURMAN: Massing = {
  grid: 57.7,
  baseH: 1.4, baseTone: "stone", // raised basement course (SW and NE photos)
  volumes: [
    wing([73.5, 86.5], [80.3, 107.9], WING_EAVE),
    wing([86.5, 107.6], [93.4, 109.2], 18.2),
    wing([107.6, 120.6], [80.2, 108.3], 17.9),
    wing([86.6, 107.6], [73.3, 93.4], 8.5, { roofColor: "membrane", quoins: false }),
    // Two short octagonal turrets with crenellated tops (Furman_Hall.png).
    wing([87.9, 92.5], [106.5, 110.7], 20.9, { chamfer: 1.05, parapet: true, bands: [1.6, 5.8, 9.9, 13.9, 17.5] }),
    wing([100.5, 105.7], [106.5, 110.7], 21, { chamfer: 1.1, parapet: true, bands: [1.6, 5.8, 9.9, 13.9, 17.5] }),
  ],
  // Round-headed recess 3.3 x 4.6 m, 0.5 m deep, with a glazed door, between the turrets (wiki-2022).
  archDoors: [{ u: 96.5, w: 109.2, y: 1.4, width: 3.3, height: 4.6, rise: 1.4 }],
  stairs: [{ u: 96.5, w: 112.4, axis: "w", width: 2.6, rise: 1.3, light: true, rails: false }],
  featureWindows: [
    { u: 96.5, w: 109.2, axis: "w", y: 1.4, width: 3.3, height: 4.6, arch: 1.6, depth: 0.5, columns: 1, profile: "sash", clearGlass: true },
    // Tall arched window above the entrance (aerial and front photos).
    { u: 96.5, w: 109.2, axis: "w", y: 6.6, width: 2.6, height: 5.2, arch: 1.2, columns: 3, profile: "tracery" },
    ...basement,
  ],
  slabs: [
    // Flat entrance landing about 6 m wide with two low planter walls (wiki-2022).
    { u: [93.5, 99.5], w: [109.2, 112.4], y0: 0, h: 1.3, tone: "stone", foundation: true, facadeGrade: true },
    { u: [93.5, 94.3], w: [109.4, 112.4], y0: 1.3, h: 0.8, tone: "stone", cap: true },
    { u: [98.7, 99.5], w: [109.4, 112.4], y0: 1.3, h: 0.8, tone: "stone", cap: true },
    ...eaveSlabs,
    // Rear screen wall with a 2.5 m gate gap at u 88 to 90.5 and piers about every 6 m.
    screen([70, 88]), screen([90.5, 100]), ...[70, 76, 82, 88, 90.5, 96, 100].map(pier),
    // North terrace retaining wall, ~1 m tall. Position APPROXIMATE (tree-blocked in sv-north-h180).
    { u: [100, 121], w: [65.5, 66.3], y0: 0, h: 1, tone: "stone", cap: true },
  ],
};
