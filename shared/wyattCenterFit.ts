import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

const MALL_WALL = -843.65;
const MALL_FRONT = -838.89;
const DECK = 5.77;
const FRONT_RANGE: [number, number] = [419.87, 464.26];
const ANNEX_BACK = -890.02;

function sequence(first: number, pitch: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => first + i * pitch);
}

function sash(u: number, w: number, y: number, width: number, height: number, axis?: "w", flip?: boolean): FeatureWindow {
  return { u, w, y, width, height, axis, flip, columns: 1, profile: "sash" };
}

// The limestone stair has two wide flights separated by an intermediate landing.
const MALL_STEPS: Slab[] = [];
const STAIR_CHEEKS: Slab[] = [];
let treadEdge = MALL_FRONT + 0.37;
for (let i = 0; i < 12; i++) {
  const tread = i === 5 ? 1.4 : 0.36;
  const low = 421.05 + i * 0.045, high = 462.23 - i * 0.045;
  const stepTop = DECK - (i + 1) * 0.145;
  const run: [number, number] = [treadEdge, treadEdge + tread];
  MALL_STEPS.push({ u: run, w: [low, high], y0: 3.7, h: stepTop - 3.7,
    tone: "stone", facadeGrade: true, foundation: true });
  const cheek: [number, number][] = [[low - 0.28, low + 0.05], [high - 0.05, high + 0.28]];
  for (const w of cheek) STAIR_CHEEKS.push({ u: run, w, y0: 3.7, h: stepTop - 3.7 + 0.46 - i * 0.018,
    tone: "stone", foundation: true });
  treadEdge += tread;
}

const ANNEX_STATIONS = sequence(418.2, 4.35, 12);
const ANNEX_SIDE = sequence(-886.5, 4.45, 4);
const CENTER_BAYS = sequence(428.15, 3.37, 9);
const PAVILION_CENTERS = [423.52, 460.32];

const main: Volume = {
  u: [-867.3, MALL_WALL], w: FRONT_RANGE, eave: 19.7, roof: "flat", roofColor: "membrane",
  outline: [[-867.3, 428.77], [-858.83, 428.77], [-858.83, FRONT_RANGE[0]], [MALL_WALL, FRONT_RANGE[0]],
    [MALL_WALL, FRONT_RANGE[1]], [-857.6, FRONT_RANGE[1]], [-857.6, 455.36], [-867.3, 455.36]],
  bands: [10.75, 15.34, 19.43],
};

export const WYATT_CENTER: Readonly<Partial<Record<string, Massing>>> = {
  "way/234871501": {
    grid: 6.4, baseH: 0,
    volumes: [
      { u: [ANNEX_BACK, -867.3], w: [413.95, 472.14], eave: 16.5, roof: "flat", roofColor: "membrane", bands: [15.9] },
      main,
      { u: [MALL_WALL, MALL_FRONT], w: FRONT_RANGE, y0: 15.72, eave: 19.7, roof: "flat",
        solidWall: "stone", roofColor: "terracotta", bands: [15.76, 16.08, 19.31, 19.48] },
      { u: [-874.6, -867.3], w: [426.6, 458.2], y0: 16.5, eave: 18.9, roof: "flat", roofColor: "membrane", solidWall: "stone" },
      { u: [-887.8, -880.9], w: [438.4, 446.3], y0: 16.5, eave: 20.9, roof: "flat", roofColor: "membrane", solidWall: "stone" },
      { u: [-873.6, -850.8], w: [429.6, 455.1], y0: 19.7, eave: 21.4, roof: "flat", roofColor: "membrane", solidWall: "stone" },
    ],
    dome: { u: -862.07, w: 442.36, base: 21.4, radius: 10.16, drum: 2.35, rise: 5.15 },
    porticos: [{ u: MALL_WALL, w: 441.63, width: 31.65, depth: 4.75, base: DECK, eave: 15.73,
      ridge: 0, columns: 10, capital: "corinthian" }],
    passages: PAVILION_CENTERS.map((w) => ({
      u: [MALL_WALL + 0.82, MALL_FRONT - 0.18], w: [w - 3.1, w + 3.1], floor: [DECK, DECK],
      top: 12.96, bands: [], recesses: [],
      pediment: { eave: 12.62, ridge: 1.14, width: 4.67, depth: 1.08 },
      mouth: { width: 3.02, spring: 3.89, height: 5.4, round: true },
      vault: { width: 3.35, spring: 4.0, height: 5.68, round: true },
    })),
    doors: [...CENTER_BAYS.slice(2, 7), ...PAVILION_CENTERS].map((w) => ({
      u: MALL_WALL, w, y: DECK, width: 2.05, height: 4.25, arch: 1.12, fanlight: true,
    })),
    featureWindows: [
      ...CENTER_BAYS.map((w) => sash(MALL_WALL, w, 11.02, 1.64, 3.05)),
      ...[...CENTER_BAYS.slice(0, 2), ...CENTER_BAYS.slice(7)].flatMap((w): FeatureWindow[] => [
        sash(MALL_WALL, w, 6.25, 1.53, 2.37),
        { u: MALL_WALL, w, y: 9.13, width: 0.69, height: 0.88, round: true },
      ]),
      ...sequence(425.1, 3.36, 11).map((w) => sash(MALL_FRONT, w, 16.57, 1.05, 2.08)),
      ...ANNEX_STATIONS.flatMap((w): FeatureWindow[] => [
        { u: ANNEX_BACK, w, y: 2.1, width: 1.78, height: 1.78, flip: true, round: true },
        sash(ANNEX_BACK, w, 6.04, 2.3, 2.35, undefined, true),
        sash(ANNEX_BACK, w, 10.13, 2.3, 2.35, undefined, true),
      ]),
      ...[413.95, 472.14].flatMap((w) => ANNEX_SIDE.flatMap((u): FeatureWindow[] => [
        { u, w, axis: "w", y: 2.1, width: 1.78, height: 1.78, flip: w < 440, round: true },
        sash(u, w, 6.04, 2.3, 2.35, "w", w < 440), sash(u, w, 10.13, 2.3, 2.35, "w", w < 440),
      ])),
      ...[419.87, 464.26].flatMap((w) => sequence(-854.85, 3.67, 3).flatMap((u) => [7.0, 11.05, 16.46]
        .map((y) => sash(u, w, y, 1.28, 2.42, "w", w < 440)))),
    ],
    slabs: [
      { u: [MALL_WALL - 0.04, MALL_FRONT + 0.37], w: FRONT_RANGE, y0: DECK - 0.25, h: 0.25,
        tone: "stone", foundation: true, facadeGrade: true },
      ...MALL_STEPS, ...STAIR_CHEEKS,
      { u: [MALL_FRONT - 0.2, MALL_FRONT + 0.085], w: FRONT_RANGE, y0: 19.66, h: 0.31, tone: "terracotta" },
      // The end pavilions frame the stair before the curved walks turn toward the houses.
      ...PAVILION_CENTERS.flatMap((w): Slab[] => [
        ...[-2.88, 2.88].map((offset): Slab => ({
          u: [MALL_WALL, MALL_FRONT - 0.04], w: [w + offset - 0.48, w + offset + 0.48],
          y0: DECK, h: 9.95, tone: "stone",
        })),
        { u: [MALL_FRONT - 1.42, MALL_FRONT - 0.67], w: [w - 3.32, w + 3.32], y0: 12.86, h: 2.86, tone: "stone" },
      ]),
      { u: [ANNEX_BACK - 0.16, ANNEX_BACK], w: [413.83, 472.26], y0: 5.11, h: 0.36, tone: "brick" },
      ...[[413.79, 413.96], [472.13, 472.3]].map((w): Slab => ({
        u: [ANNEX_BACK - 0.12, -867.29], w: [w[0]!, w[1]!], y0: 5.11, h: 0.36, tone: "brick",
      })),
      ...ANNEX_STATIONS.flatMap((w): Slab[] => [8.37, 12.46].map((y0) => ({
        u: [ANNEX_BACK - 0.22, ANNEX_BACK], w: [w - 1.25, w + 1.25], y0, h: 0.14, tone: "stone",
      }))),
      ...[413.95, 472.14].flatMap((w) => ANNEX_SIDE.flatMap((u): Slab[] => [8.37, 12.46].map((y0) => ({
        u: [u - 1.25, u + 1.25], w: w < 440 ? [w - 0.2, w] : [w, w + 0.2], y0, h: 0.14, tone: "stone",
      })))),
      ...ANNEX_STATIONS.slice(0, -1).map((w): Slab => ({
        u: [ANNEX_BACK - 0.18, ANNEX_BACK], w: [w + 2.07, w + 2.26], y0: 0, h: 15.88, tone: "brick",
      })),
    ],
    pavements: [{
      tone: "patio",
      points: [[treadEdge - 0.06, 421.48], [-829.0, 424.2], [-829.0, 459.8], [treadEdge - 0.06, 462.63]],
    }],
  },
};
