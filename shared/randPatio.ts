import type { Massing, Pavement, Ramp, Slab, SlabTone, Stair } from "./buildingSpecs";

// Fleming Yard, in the dining wing grid. Elevations are relative to Rand's base.
// The three board noses follow the same curve, stepping back toward the stair.
type Point = [number, number];
type Court = Extract<Pavement, { foundation: true }>;
const court = (points: Point[], y: number, finish: Court["finish"]): Court =>
  ({ points, y, foundation: true, tone: finish === "runningBond" ? "plaza" : "patio", finish });
const platform = (inset: number, y: number): Court => {
  const arc: Point[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i * Math.PI / 24;
    arc.push([-110 - (5.6 - inset) * Math.cos(t), 106.4 - (5.6 - inset) * Math.sin(t)]);
  }
  return court([...arc, [-102.25 - inset, 100.8 + inset], [-102.25 - inset, 109.15 - inset],
    [-115.6 + inset, 109.15 - inset]], y, "boards");
};

const courts: Pavement[] = [
  // Walk around the grove, with an opening on the lawn side of the lower deck.
  court([[-132, 101], [-129, 100.5], [-126, 99], [-123, 98.3], [-120, 98.2], [-117, 98.7],
    [-114, 99.4], [-111, 99.6], [-108, 99.2], [-105, 98.6], [-103, 98.6], [-103, 100.3],
    [-105, 100.3], [-108, 101], [-111, 101.4], [-114, 101.2], [-117, 100.6], [-120, 100],
    [-123, 100.1], [-126, 100.8], [-129, 102.3], [-132, 102.8]], 4.1, "boards"),
  court([[-128, 104], [-126, 103.4], [-124, 102.3], [-123, 101.1], [-122.8, 99.8],
    [-118, 99.8], [-116, 100.8], [-112, 101.3], [-107, 104], [-103, 104],
    [-103, 109.25], [-125, 109.25], [-127, 108.5], [-128, 107]], 4.12, "boards"),
  platform(0, 4.28), platform(0.39, 4.44), platform(0.78, 4.6),
  // Short step into the raised seating area at the end of the drain.
  court([[-105, 108.72], [-102.3, 108.72], [-102.3, 109.58], [-105, 109.58]], 4.28, "boards"),
  // Lower brick forecourt with a recessed tree bed and an opening onto the path.
  court([[-98.3, 97], [-91, 97], [-90, 99], [-90, 113], [-92, 115.8], [-98.3, 115.8],
    [-98.3, 109], [-97.1, 108.3], [-97.1, 103], [-98.3, 102]], 3.14, "runningBond"),
  court([[-128, 112.1], [-105, 112.1], [-105, 109.45], [-102.2, 109.45],
    [-102.2, 113.8], [-101.95, 113.8], [-101.95, 116.74], [-128, 116.74]], 4.25, "aggregate"),
  court([[-135.8, 108], [-128, 108], [-128, 116.7], [-135.8, 116.7]], 3.58, "aggregate"),
  { points: [[-102.2, 101], [-98.4, 101], [-97.25, 103], [-97.25, 108.5], [-102.2, 109]], tone: "mulch" },
  { points: [[-132, 100.7], [-128, 98.6], [-124, 96.8], [-121, 96.7], [-118, 97.5], [-113, 98.1],
    [-112, 101], [-120, 103], [-129, 104.7]], tone: "mulch" },
];

const slabs: Slab[] = [];
function box(u: Point, w: Point, y0: number, h: number, tone: SlabTone): void {
  slabs.push({ u, w, y0, h, tone });
}
function wall(u: Point, w: Point, top: number): void {
  slabs.push({ u, w, y0: 2.1, h: top - 2.1, facade: "brick_student_center", tone: "alumniBrick" });
  box([u[0] - 0.02, u[1] + 0.02], [w[0] - 0.02, w[1] + 0.02], top, 0.09, "alumniBrick");
}
// 0610 to 0615. Low planter returns, the stair landing and the drain through the coping.
wall([-97.35, -97.04], [102.85, 108.65], 3.49);
wall([-101.95, -97.35], [108.36, 108.65], 3.49);
wall([-101.95, -97.35], [102.85, 103.14], 3.49);
wall([-98.25, -98], [114, 116.1], 3.52);
wall([-98.25, -93.3], [115.8, 116.1], 3.52);
wall([-90.3, -90], [100, 106], 3.51);
wall([-98.25, -93.3], [96.8, 97.08], 3.46);
wall([-92.8, -90.3], [100, 100.3], 3.51);
wall([-102.23, -101.89], [108.35, 109.28], 4.59);
wall([-102.23, -101.89], [114, 116.7], 4.59);
wall([-103.55, -102.6], [109.2, 109.52], 4.63);
wall([-102.39, -101.95], [109.2, 109.52], 4.63);
box([-102.6, -102.39], [109.2, 109.52], 3.1, 1.18, "iron");
box([-102.62, -102.37], [109.52, 113.85], 4.25, 0.016, "iron");
for (let i = 0; i < 36; i++) {
  const w = 109.55 + i * 0.12;
  box([-102.61, -102.38], [w, w + 0.032], 4.266, 0.012, "slate");
}
// The brick planter divides the ramp from the dining room promenade.
wall([-123, -106], [112.4, 112.68], 4.52);
wall([-123, -106], [113.6, 113.94], 4.52);
for (const u of [-123, -106.33]) wall([u, u + 0.33], [112.68, 113.6], 4.52);
box([-122.67, -106.33], [112.68, 113.6], 4.25, 0.21, "mulch");
for (const u of [-124, -118, -112, -106]) {
  box([u, u + 0.3], [109.5, 109.54], 4.32, 0.13, "white");
}
// Brick framing and the tall opaque end bay beside the dining-room glass.
box([-114.6, -111.1], [116.38, 116.71], 4.25, 5.26, "alumniBrick");
for (const u of [-135.8, -130.25, -124.95, -119.65, -114.55, -111.15, -106.5, -101.3]) {
  box([u - 0.13, u + 0.13], [116.3, 116.69], 8.26, 3.63, "towerConcrete");
}
box([-135.92, -101], [116, 116.72], 11.84, 0.38, "towerConcrete");
box([-106.2, -105.4], [114.15, 114.25], 4.25, 1.12, "iron");
box([-106.14, -105.46], [114.12, 114.15], 4.39, 0.9, "signBlue");

const ramps: Ramp[] = [
  { u: [-128, -105], w: [109.55, 112.1], y: [3.58, 4.25], tone: "libraryAggregate", rails: true, foundation: true },
  { u: [-103, -98.3], w: [98.6, 100.3], y: [4.1, 3.14], tone: "cobble2", foundation: true },
  { u: [-136, -132], w: [101, 102.8], y: [3.16, 4.1], tone: "cobble2", foundation: true },
];
for (const w of [109.25, 112.1]) {
  ramps.push({ u: [-128, -105], w: [w, w + 0.3], y: [4.07, 4.74], tone: "alumniBrick", canopyThickness: 1.2 });
}
const stairs: Stair[] = [
  { u: -90, w: 109.5, width: 4.2, y0: 2.56, rise: 0.58, tone: "alumniBrick", bare: true },
  { u: -102.2, w: 111.75, width: 4.08, y0: 3.14, rise: 1.11, risers: 7, tread: 0.34, tone: "alumniBrick",
    brickCheeks: true, slopedCheeks: true, cheekHeight: 0.23, cheekWidth: 0.24, rails: true },
  { u: -128, w: 114.55, width: 4.4, flip: true, y0: 3.58, rise: 0.67, tone: "libraryAggregate",
    brickCheeks: true, cheekHeight: 0.17, cheekWidth: 0.25, rails: true },
  { u: -128, w: 105.6, width: 3.1, flip: true, y0: 3.15, rise: 0.97, tone: "cobble", bare: true },
];
const tables: NonNullable<Massing["patioTables"]> = [];
function seating(y: number, points: Point[], cafe = true): void {
  for (const [u, w] of points) tables.push({ u, w, y, tone: "white", ...(cafe ? { cafe } : {}) });
}
seating(4.6, [[-105.1, 103.5], [-109, 103.6], [-112.5, 106.3], [-106.7, 106.7]]);
seating(4.12, [[-118.1, 104.4], [-122, 104], [-124.6, 106.9], [-119.8, 107.4]]);
seating(3.14, [[-95.7, 104.1], [-95.7, 107.1], [-95.7, 114.7]], false);
seating(4.25, [[-125, 115.2], [-119, 115.2], [-113, 115.2], [-108.7, 115.2]], false);

// The pointed metal arch in the grove and the loop on the ramp planter (0663, 0617).
const beams: NonNullable<Massing["beams"]> = [];
for (const side of [-1, 1]) {
  const point = (t: number): [number, number, number] =>
    [-125.45, 102.05 + side * 0.84 * (1 - t * t), 2.9 + 3.2 * t];
  for (let i = 0; i < 12; i++) {
    beams.push({ from: point(i / 12), to: point((i + 1) / 12), width: 0.21, depth: 0.14, tone: "paving" });
  }
}
box([-107.8, -107], [112.72, 113.56], 4.46, 0.44, "stone");
const loop = (i: number): [number, number, number] => {
  const angle = i * Math.PI / 12;
  return [-107.4 + 0.24 * Math.sin(2 * angle), 113.14 + 0.54 * Math.cos(angle), 5.48 + 0.61 * Math.sin(angle)];
};
for (let i = 0; i < 24; i++) {
  beams.push({ from: loop(i), to: loop(i + 1), width: 0.1, depth: 0.1, tone: "towerConcrete" });
}

const shrubs: NonNullable<Massing["shrubs"]> = [];
for (let i = 0; i < 10; i++) shrubs.push({ u: -130 + i * 1.2, w: 97 - Math.sin(i * Math.PI / 10),
  size: [1.45, 0.8 + (i % 3) * 0.13, 1.3] });
for (const w of [103.8, 104.9, 106.8, 107.9]) shrubs.push({ u: -98.5, w, size: [1.35, 0.96, 1.2] });

export const randPatio = { slabs, ramps, stairs, courts, tables, beams, shrubs };
