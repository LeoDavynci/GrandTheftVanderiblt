// East end: the green glass tower with the rooftop helipad, the brick wings on 21st Ave S either side of the Werthan
// Building (a separate OSM building, not modelled here) and the small courts behind them. Tower roof 58.6 is lidar and
// the helicopter pad stands on it; curtain wall details and window bays are estimates from Google Earth 10/2025.
import { box, brick, duct, onFace, plain, unit, win, type Part } from "./medicalCenterNorthKit";
import type { Slab, Volume } from "./buildingSpecs";

const glass = (u: [number, number], w: [number, number], eave: number, floors: number, extra: Partial<Volume> = {}): Volume =>
  ({ u, w, eave, floors, roof: "flat", bayWidth: 1.6, facade: "glass_mcn", coping: true, ...extra });

const T_S = -543.5, T_N = -508, T_W = 246, T_E = 270.6, TOP = 58.6;

// The pale top storey and the floor lines of the curtain wall, on all four faces.
const towerBands: Slab[] = ([[54.4, 4.2, "stadiumFrosted", 0.12], [45.9, 0.25, "white", 0.16], [33.4, 0.25, "white", 0.16], [21, 0.3, "white", 0.16]] as const)
  .flatMap(([y, h, tone, d]) => [
    onFace("s", T_S, [T_W - d, T_E + d], y, h, d, tone), onFace("n", T_N, [T_W - d, T_E + d], y, h, d, tone),
    onFace("w", T_W, [T_S, T_N], y, h, d, tone), onFace("e", T_E, [T_S, T_N], y, h, d, tone),
  ]);

export const EAST_WINGS: Part = {
  volumes: [
    glass([T_S, T_N], [T_W, T_E], TOP, 14, { roofColor: "membrane" }),
    glass([T_N, -501.6], [262, 272.5], 42, 10),
    // Glass box reaching toward the Werthan Building at mid height.
    glass([-520, -505], [T_E, 272.6], 42, 2, { y0: 33.5, coping: false }),
    // Lower glass south end with a terracotta roof.
    glass([-549, T_S], [242, 271], 21, 5, { roofColor: "terracotta" }),
    // 21st Ave wing south of the Werthan Building.
    brick([-540.5, -501.6], [275.6, 282.8], 27.8, 7, { bayWidth: 3.6, facade: "brick_mcn_pair", bands: [7.9, 23.8, 27.35] }),
    brick([-540.5, -501.6], [270.5, 275.6], 31, 8, { bayWidth: 3.6, facade: "brick_mcn_pair", bands: [27.8, 30.55] }),
    brick([-543, -540.5], [270.5, 277], 28, 7),
    // Ranges and low roofs between the quadrangle and the Werthan Building.
    brick([-460.5, -443.2], [249, 267.4], 19.5, 5),
    plain([-485, -460.5], [249, 267.4], 8),
    brick([-499.8, -485], [249, 267.4], 20, 5),
    plain([-497, -489], [252, 265], 23, { y0: 20 }),
    // North east wing on 21st Ave.
    brick([-441.2, -400.4], [275.6, 286.5], 28, 7, { bayWidth: 3.4, facade: "brick_mcn_pair", bands: [7.9, 24, 27.55] }),
    brick([-441.2, -404], [268, 275.6], 31, 8),
    plain([-438, -413], [270.5, 279.5], 35, { y0: 28 }),
    brick([-444.4, -441.2], [267.6, 280.3], 28, 7),
    // Its west court.
    plain([-440, -400.4], [249, 268], 9),
    brick([-440, -425], [258, 268], 22, 5),
    brick([-412, -400.4], [258, 268], 16, 4),
  ],
  featureWindows: [
    // Arched stone surrounds on the 21st Ave faces (Street View 2025 and the earlier fit).
    ...Array.from({ length: 10 }, (_, i) => win("e", 286.5, -403.9 - i * 3.86, 8.3, 1.65, 3, { arch: 0.68, trimTone: "stone" })),
    ...Array.from({ length: 9 }, (_, i) => win("e", 282.8, -504.8 - i * 4.1, 8.3, 2.2, 3, { arch: 0.9, trimTone: "stone" })),
  ],
  slabs: [
    ...towerBands,
    // Recessed dark stair slots on the south and east faces.
    onFace("s", T_S, [262, 265.6], 21.3, 32.8, 0.1, "garlandCurtainDark"),
    onFace("e", T_E, [-515, -511.4], 33.4, 20.8, 0.1, "garlandCurtainDark"),
    ...[27, 39.5, 49.6].map((y) => onFace("s", T_S, [262, 265.6], y, 0.18, 0.14, "white")),
    // Sunshade fins on the south end.
    ...[10.4, 14.6, 18.8].map((y) => onFace("s", -549, [242, 271], y, 0.3, 0.6, "white")),
    // Tower roof plant, kept clear of the helicopter pad.
    ...unit(-513.8, 251, 3.4, 2.6, TOP, 2.6), ...unit(-515, 258, 3.6, 3.8, TOP, 3), ...unit(-522.5, 265.8, 4.4, 2.6, TOP, 2.4),
    ...[249.2, 250.4].map((w) => box([-511.2, -510.6], [w, w + 0.6], TOP, 3.4, "white")),
    // Ducts and plant on the 21st Ave roofs.
    duct([-536, -505], [278, 279.2], 27.8), duct([-530, -512], [280.4, 281.2], 27.8),
    ...unit(-509, 278.6, 4, 5, 27.8, 1.8), ...unit(-523, 273, 5, 3, 31, 1.6), ...unit(-534, 279, 3, 4, 27.8),
    ...unit(-451, 258, 5, 8, 19.5), ...unit(-473, 254, 3, 4, 8), ...unit(-478, 262, 2.4, 2.4, 8, 1.8),
    ...unit(-493.5, 258.5, 3, 5, 23), duct([-486.6, -485.8], [250, 266], 20),
    ...unit(-432, 281, 4, 5, 28), ...unit(-408, 281, 3, 4, 28), ...unit(-420, 275, 4, 4, 35, 1.6), duct([-437, -406], [284, 284.8], 28),
    ...unit(-420, 252, 3, 3, 9), ...unit(-406, 262, 3, 4, 16),
    box([-441.4, -440.9], [276, 279], 28, 2.2, "stone"),
  ],
};
