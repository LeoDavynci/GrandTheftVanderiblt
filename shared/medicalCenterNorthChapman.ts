// Chapman Quad: the two brick wings and the stone Medical School porch with its oriel, fitted window by window from the
// 2018 quad photo. Window bays, porch details and the walk are estimates; the porch plan follows the OSM outline bay.
import { box, brick, onFace, plain, unit, win, type Part } from "./medicalCenterNorthKit";
import type { FeatureWindow } from "./buildingSpecs";

const SOUTH = -443.2, WEST_FACE = 202.7, EAST_FACE = 233, PORCH = -438.9, SKIN = 0.5;
const PORCH_W: [number, number] = [213.4, 221.5], MID = (PORCH_W[0] + PORCH_W[1]) / 2;
const stone = { trimTone: "limestone" } as const;

/** One bay of a quad face: a round headed ground window and two storeys of paired windows. */
const bay = (face: "n" | "e" | "w", at: number, c: number): FeatureWindow[] => [
  win(face, at, c, 7.5, 2.8, 3.1, { ...stone, arch: 1.2, columns: 3 }),
  win(face, at, c, 11.7, 2.7, 2.6, { ...stone, columns: 3, transomFraction: 0.5 }),
  win(face, at, c, 15.6, 2.7, 2.3, { ...stone, columns: 3 }),
];

const wingBays = Array.from({ length: 8 }, (_, i) => -403.6 - i * 5.1);

export const CHAPMAN_QUAD: Part = {
  volumes: [
    // Each quad face is a thin plain strip, so no tiled sash shows between the fitted windows.
    brick([-443.2, -399.8], [187.2, WEST_FACE - SKIN], 19.8, 5, { bayWidth: 3.2 }),
    plain([-443.2, -399.8], [WEST_FACE - SKIN, WEST_FACE], 19.8),
    brick([-443.2, -400.4], [EAST_FACE + SKIN, 249], 19.6, 5),
    plain([-443.2, -400.4], [EAST_FACE, EAST_FACE + SKIN], 19.6),
    // Stone porch, very pale in the photo.
    { u: [SOUTH, PORCH], w: PORCH_W, eave: 13.9, roof: "flat", solidWall: "white", coping: true },
  ],
  featureWindows: [
    ...wingBays.flatMap((u) => [...bay("e", WEST_FACE, u), ...bay("w", EAST_FACE, u)]),
    ...[206, 210.6, 224.6, 229.4].flatMap((w) => bay("n", SOUTH, w)),
    // Set back top storey of the south range: a near continuous row.
    ...Array.from({ length: 11 }, (_, i) => win("n", SOUTH, 205 + i * 2.55, 20.1, 2, 1.9, stone)),
    // Oriel over the porch.
    win("n", -441.4, MID, 15, 5.2, 3, { ...stone, columns: 4, transomFraction: 0.5, depth: 0.1 }),
    // Angled side lights of the oriel, drawn on its square returns.
    win("w", 214.4, -442.3, 15, 1.2, 3, { ...stone, columns: 1, transomFraction: 0.5 }),
    win("e", 220.5, -442.3, 15, 1.2, 3, { ...stone, columns: 1, transomFraction: 0.5 }),
  ],
  slabs: [
    // Stone panels between the two upper storeys of each bay.
    ...wingBays.flatMap((u) => [onFace("e", WEST_FACE, [u - 1.35, u + 1.35], 14.35, 1.2, 0.09, "limestone"), onFace("w", EAST_FACE, [u - 1.35, u + 1.35], 14.35, 1.2, 0.09, "limestone")]),
    ...[206, 210.6, 224.6, 229.4].map((w) => onFace("n", SOUTH, [w - 1.35, w + 1.35], 14.35, 1.2, 0.09, "limestone")),
    // Oriel bay, its panel band and the crest.
    box([SOUTH, -441.4], [214.4, 220.5], 13.9, 6.9, "white"),
    ...[214.9, 216.2, 217.45, 218.7, 220].map((w) => onFace("n", -441.4, [w - 0.07, w + 0.07], 13.95, 1, 0.1, "stone")),
    onFace("n", -441.4, [214.4, 220.5], 14.85, 0.18, 0.14, "stone"),
    ...[214.45, 217.45, 220.45].map((w) => onFace("n", -441.4, [w - 0.14, w + 0.14], 18.1, 2.7, 0.14, "stone")),
    onFace("n", -441.4, [216.7, 218.2], 18.5, 1.8, 0.22, "stone"),
    onFace("n", -441.4, [214.2, 220.7], 20.6, 0.3, 0.3, "stone"),
    // Porch buttresses and pinnacles.
    ...[213.7, 214.9, 220, 221.2].map((w) => onFace("n", PORCH, [w - 0.22, w + 0.22], 0, 13.9, 0.3, "white")),
    ...[213.7, 214.9, 220, 221.2].map((w) => box([PORCH - 0.2, PORCH + 0.2], [w - 0.2, w + 0.2], 13.9, 1.7, "limestone")),
    onFace("n", PORCH, [215.1, 219.8], 11.6, 0.25, 0.35, "stone"),
    // Two wall lanterns and two urns beside the arch (2018 photo).
    ...[214.35, 220.55].flatMap((w) => [
      box([PORCH, PORCH + 0.55], [w - 0.22, w + 0.22], 9.2, 1.1, "iron"),
      { u: [PORCH + 0.75, PORCH + 0.95] as [number, number], w: [w - 0.1, w + 0.1] as [number, number], h: 0.6, onGround: true as const, tone: "iron" as const },
      { u: [PORCH + 0.5, PORCH + 1.2] as [number, number], w: [w - 0.35, w + 0.35] as [number, number], h: 0.3, rise: 0.6, onGround: true as const, tone: "iron" as const },
    ]),
    // Sculpture on a grey drum plinth on the west lawn.
    ...[0, 45].map((turn) => ({ u: [-422.25, -421.75] as [number, number], w: [207.75, 208.25] as [number, number], h: 1.4 + turn / 4500, turn, onGround: true as const, tone: "towerConcrete" as const })),
    { u: [-422.15, -421.85], w: [207.65, 208.35], h: 0.2, rise: 1.4, turn: 30, onGround: true, tone: "iron" },
    { u: [-422.1, -421.9], w: [207.75, 207.95], h: 0.3, rise: 1.6, onGround: true, tone: "iron" },
    // Steps and benches on the quad.
    { u: [PORCH, PORCH + 1.6], w: [214.9, 220], h: 0.22, onGround: true, tone: "patio" },
    ...[209.5, 225.5, 230.3].map((w) => ({ u: [-437.2, -436.5] as [number, number], w: [w - 1, w + 1] as [number, number], h: 0.55, onGround: true as const, tone: "woodOrange" as const })),
    ...unit(-412, 195, 4, 5, 19.8), ...unit(-432, 193, 3, 3, 19.8),
    ...unit(-410, 242, 5, 4, 19.6), ...unit(-424, 240, 2.5, 3, 19.6, 0.9), ...unit(-436, 243, 3, 3, 19.6),
  ],
  doors: [{ u: PORCH, w: MID, axis: "u", y: 7.1, width: 3, height: 4.1, arch: 1.5, pointed: true }],
  signs: [{ u: PORCH + 0.34, w: MID, y0: 11.95, width: 5.2, height: 1.25, axis: "u", text: "VANDERBILT UNIVERSITY", subtitle: "MEDICAL SCHOOL  1925", bg: "#d6cfba", fg: "#46413a" }],
  walks: [
    { points: [[PORCH + 1.4, MID], [-401, MID]], width: 2.8 },
    { points: [[-424, MID], [-424, 203.2]], width: 2 },
  ],
};
