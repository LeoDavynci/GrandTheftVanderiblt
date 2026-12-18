// South side: the link wing with its three ribbon windows, the glazed hospital entrance, the south west wing with the
// "Medical Center North" lettering and main doors, the low block and the two brick wings south of the 1920s quadrangle.
// Heights are lidar; window positions on the fitted faces are estimates from Street View 2025 and 2013 and Google Earth.
import { box, brick, duct, onFace, plain, unit, win, type Part } from "./medicalCenterNorthKit";
import type { FeatureWindow, Slab } from "./buildingSpecs";

/** The three ribbon window strips on a long face of the link wing: dark glass, green panels, white mullions and a concrete eyebrow. */
function strips(face: "n" | "s", at: number, from: number, to: number): Slab[] {
  const mid = (a: number, step: number) => Array.from({ length: Math.floor((to - from - a) / step) + 1 }, (_, i) => from + a + i * step);
  return [23.6, 27, 30.4].flatMap((y) => [
    onFace(face, at, [from, to], y, 1.7, 0.08, "olinGlass"),
    ...mid(3, 5.6).map((w) => onFace(face, at, [w - 0.65, w + 0.65], y, 1.7, 0.1, "recTeal")),
    ...mid(0.6, 1.2).map((w) => onFace(face, at, [w - 0.045, w + 0.045], y, 1.7, 0.13, "white")),
    onFace(face, at, [from - 0.3, to + 0.3], y + 1.72, 0.22, 0.55, "white"),
    onFace(face, at, [from, to], y - 0.14, 0.14, 0.14, "white"),
  ]);
}

const LINK_S = -501.6, LINK_N = -485, WEST = 142.4, SW_SOUTH = -541.2, SW_EAST = 156;
/** Storey sills of the south west wing: ground, second, third (ground about 11.2). */
const G = 12.3, F2 = 16.4, F3 = 19.9;

// West face bays, north to south: centre u and window width.
const WEST_BAYS: [number, number][] = [[-504.6, 1.1], [-508.4, 2.2], [-512.4, 2.2], [-519.3, 1.1], [-522.4, 2], [-526.3, 2.4], [-530.5, 2.4], [-534.8, 2.2], [-538.8, 1.1]];

const westWindows: FeatureWindow[] = WEST_BAYS.flatMap(([u, width]) =>
  [F2, F3, ...(u > -515 || u < -536 ? [G] : [])].map((y) => win("w", WEST, u, y, width, 1.9, { columns: width < 1.5 ? 1 : 2, glassTone: "towerGlass" })));
const southWindows: FeatureWindow[] = [145.6, 149.2, 152.8].flatMap((w) =>
  [G, F2, F3].map((y) => win("s", SW_SOUTH, w, y, 2.6, 1.9, { columns: 3 })));
const eastWindows: FeatureWindow[] = Array.from({ length: 9 }, (_, i) => -505 - i * 4.1).flatMap((u) =>
  [F2, F3, ...(u < -529 ? [G] : [])].map((y) => win("e", SW_EAST, u, y, 1.8, 1.9)));

export const SOUTH_WINGS: Part = {
  volumes: [
    // Link wing from the Round Wing to the tall block, blank brick below the window strips.
    plain([LINK_S, LINK_N], [108, 142.5], 34.4),
    plain([-492, -485.2], [120.5, 133], 39.5),
    plain([-494, -486], [109.5, 120.5], 37),
    plain([-500, -494], [136, 140.5], 36.2),
    // Glazed hospital entrance along the foot of the link wing.
    { u: [-504.2, LINK_S], w: [112, 141], eave: 15.6, floors: 4, bayWidth: 3.5, roof: "flat", facade: "glass_mcgugin" },
    // South west wing: three storeys over the drive circle.
    plain([SW_SOUTH, LINK_S], [WEST, SW_EAST], 23.3, { bands: [15.6, 19.2, 22.9] }),
    // One storey infill behind it, with a raised white roofed box.
    brick([-526.6, -501.6], [156, 188], 15.5, 4),
    plain([-519.5, -505], [168.5, 182.5], 20.2, { y0: 15.5, roofColor: "membrane" }),
    // Wing with the "1161" south end.
    brick([-540, -501.6], [187.2, 203], 19.6, 5, { bayWidth: 3.3, facade: "brick_mcn_pair" }),
    // Low block between the two wings.
    brick([-535.5, -501.6], [202.8, 233.4], 12, 3, { bayWidth: 3.4 }),
    // East wing beside the glass tower.
    brick([-541.5, -501.6], [233.4, 246.2], 19.6, 5),
    plain([-522, -503], [237.5, 245], 22.8, { y0: 19.6 }),
  ],
  featureWindows: [
    ...westWindows, ...southWindows, ...eastWindows,
    // Entrance glazing either side of the main doors.
    ...[-518.6, -532.6].map((u) => win("w", WEST, u, 11.35, 4.4, 3, { columns: 4, transomFraction: 0.25, glassTone: "recGlass" })),
    // Stone framed triple windows on the south end of the "1161" wing.
    ...[190.6, 195.1, 199.6].flatMap((w) => [12.1, 15.8].map((y) => win("s", -540, w, y, 3.6, 2.7, { columns: 3, transomFraction: 0.3 }))),
  ],
  slabs: [
    ...strips("s", LINK_S, 111.5, 140),
    ...strips("n", LINK_N, 112.5, 141),
    // Hospital entrance canopy.
    box([-506, LINK_S], [111.5, 141.5], 15.6, 0.4, "white"),
    ...[113, 121, 133, 140].map((w) => box([-505.6, -505.25], [w - 0.17, w + 0.17], 11, 4.6, "recSlot")),
    // Main doors: flat canopy on tan piers, stone panels between the bays.
    box([-541, -515], [136.8, WEST], 14.8, 0.38, "white"),
    box([-541, -515], [136.77, 136.83], 15.08, 0.1, "stone"),
    box([-540.7, -540.1], [139.5, 140.1], 10.8, 4, "blairBuff"),
    ...[-515.4, -522.2, -529, -535.6].map((u) => box([u - 0.3, u + 0.3], [139.5, 140.1], 10.8, 4, "blairBuff")),
    ...[F2 + 1.8, F3 - 0.5].map((y) => onFace("w", WEST, [-516.8, -515.4], y, 1.3, 0.08, "stone")),
    // Downpipes on the west face.
    ...[-506.6, -514.2].map((u) => onFace("w", WEST, [u - 0.07, u + 0.07], 11, 11.9, 0.14, "recTeal")),
    // Stone frame of the "1161" end.
    ...[188.3, 192.85, 197.35, 201.9].map((w) => onFace("s", -540, [w - 0.22, w + 0.22], 11.6, 7.2, 0.14, "stone")),
    onFace("s", -540, [188.1, 202.1], 15.05, 0.45, 0.16, "stone"),
    onFace("s", -540, [193, 197.2], 19, 0.9, 0.18, "stone"),
    // Flat walk canopy along the low block (Street View 2013).
    box([-537.6, -535.5], [204, 232], 10.7, 0.3, "white"),
    ...[205, 214, 223, 231].map((w) => box([-537.4, -537.1], [w - 0.15, w + 0.15], 6, 4.7, "recSlot")),
    // White plant house on the low block.
    box([-521.5, -513.8], [213.6, 224.4], 12, 2.4, "white"),
    box([-520.8, -514.5], [214.3, 223.7], 14.4, 0.15, "recWhite"),
    ...unit(-508, 210, 3, 4, 12), ...unit(-529, 228, 2.5, 3, 12),
    duct([-532, -512], [206.4, 207.3], 12),
    ...unit(-510, 147.5, 2.4, 3.4, 23.3), ...unit(-527, 151, 3.6, 2.6, 23.3), duct([-534, -507], [152.6, 153.4], 23.3),
    ...unit(-512, 194, 3.2, 3, 19.6), ...unit(-531, 196, 2.4, 2.4, 19.6, 0.9),
    ...unit(-531, 239.5, 3, 3.4, 19.6), ...unit(-512, 241, 4, 3, 22.8),
    ...unit(-512, 175, 3, 5, 20.2, 1.1), ...unit(-508, 162, 2.5, 3, 15.5),
    ...unit(-488.5, 126, 3, 5, 39.5), ...unit(-497, 116, 2.5, 3, 34.4, 1), duct([-497.6, -496.8], [118, 134], 34.4),
  ],
  doors: [
    { u: -525.6, w: WEST, axis: "w", flip: true, y: 11.3, width: 3.4, height: 2.9, glazed: true, storefront: true },
    { u: -504.2, w: 127, axis: "u", flip: true, y: 11.4, width: 3.2, height: 2.7, glazed: true, storefront: true },
  ],
  signs: [
    { u: -526.6, w: WEST - 0.12, y0: 22.05, width: 11.5, height: 0.85, axis: "w", flip: true, text: "MEDICAL CENTER NORTH", bg: "#8f4a39", fg: "#f4f0e4" },
    { u: SW_SOUTH - 0.12, w: 149.2, y0: 22.05, width: 10.5, height: 0.85, axis: "u", flip: true, text: "MEDICAL CENTER NORTH", bg: "#8f4a39", fg: "#f4f0e4" },
    { u: -506.08, w: 127, y0: 16, width: 11, height: 0.8, axis: "u", flip: true, text: "VANDERBILT UNIVERSITY HOSPITAL", subtitle: "MEDICAL CENTER NORTH", bg: "#e9e7df", fg: "#33333a" },
    { u: -540.14, w: 200.3, y0: 18.75, width: 2.4, height: 0.8, axis: "u", flip: true, text: "1161", bg: "#8f4a39", fg: "#f4f0e4" },
  ],
};
