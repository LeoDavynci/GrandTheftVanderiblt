import { randForecourt } from "./randForecourt";
import type { FeatureWindow, Massing, Pavement, Ramp, Slab, SlabTone, Stair } from "./buildingSpecs";

// Fleming Yard, in the dining wing grid. Elevations are relative to Rand's base.
// The north flight runs across the dining facade. The shorter east flight
// faces the path to Neely. They meet on the same aggregate apron.
type Point = [number, number];
type Court = Extract<Pavement, { foundation: true }>;
const court = (points: Point[], y: number, finish: Court["finish"]): Court =>
  ({ points, y, foundation: true, tone: finish === "runningBond" ? "plaza" : "patio", finish });
// Two broad platforms, each a seat-height step apart (0662, 0664). Beside the brick
// stair the edges split into short risers, which taper into the platforms (0610).
// front and side are how far the edge sits outside the upper platform.
function tier(front: number, side: number, y: number): Court {
  const edge: Point[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i * Math.PI / 40;
    const blend = Math.min(1, 2 * (1 - i / 20));
    const r = 4.4 + front + (side - front) * blend * blend * (3 - 2 * blend);
    edge.push([-115.1 - r * Math.cos(t), 98.5 - r * Math.sin(t)]);
  }
  return court([...edge, [-111.5, 94.1 - front], [-111.5, 101.1], [-119.5 - side, 101.1]], y, "boards");
}

const courts: Pavement[] = [
  ...randForecourt.courts,
  // IMG_0665. The narrow link curves around the tree at (-121.5, 90.4).
  court([[-119.6, 85], [-119, 85], [-119, 87], [-119.1, 87.6], [-118.9, 88.8],
    [-118.4, 90.3], [-118.3, 92], [-118.7, 93.7], [-120.6, 93.6], [-120.1, 92],
    [-120.2, 90.5], [-120.7, 89.2], [-120.9, 87.8], [-120.7, 86.2]], 3.57, "boards"),
  court([[-129, 98.6], [-127.2, 98.1], [-126, 97], [-125.4, 95], [-124.5, 93.5],
    [-123.1, 92.5], [-121.4, 92.1], [-119.6, 92], [-117.3, 92.8], [-115, 94.5],
    [-115, 100.9], [-123, 100.9], [-124.8, 100.5], [-126.1, 99.9], [-127.4, 99.8],
    [-129, 100.35]], 3.58, "boards"),
  tier(1.14, 1.9, 3.74), tier(0.76, 1.95, 3.91), tier(0.38, -0.05, 4.08), tier(0, 0, 4.25),
  // The apron wraps the dining wing and opens onto a short east stair.
  court([[-127, 109.1], [-111, 109.1], [-111, 104.1], [-110.8, 104.1],
    [-110.8, 101.15], [-111.5, 101.15], [-111.5, 98.4], [-100.8, 98.4],
    [-100.8, 111.2], [-102.2, 111.2], [-102.2, 116.75], [-127, 116.75]], 4.25, "aggregate"),
  court([[-136.1, 101.2], [-128, 101.2], [-128, 104.1], [-127, 104.1],
    [-127, 116.7], [-136.1, 116.7]], 3.36, "aggregate"),
  // Leaf litter covers the whole grove, including the bed below the cantilever (0610, 0662, 0665).
  { points: [[-128, 89], [-123, 85.6], [-121.2, 85], [-119.6, 85], [-119.4, 87.2], [-115.2, 87.2], [-111.6, 93.4], [-111.5, 98.4],
    [-111.5, 101], [-128, 101], [-135, 100.1], [-135, 94]], tone: "mulch" },
  { points: [[-100.8, 98.4], [-100.8, 111.2], [-99.15, 111.2], [-99.15, 98.4]], tone: "mulch" },
];

const slabs: Slab[] = [...randForecourt.slabs];
function box(u: Point, w: Point, y0: number, h: number, tone: SlabTone): void {
  slabs.push({ u, w, y0, h, tone });
}
function wall(u: Point, w: Point, top: number): void {
  slabs.push({ u, w, y0: 2.1, h: top - 2.1, facade: "brick_student_center", tone: "alumniBrick" });
  box([u[0] - 0.02, u[1] + 0.02], [w[0] - 0.02, w[1] + 0.02], top, 0.09, "alumniBrick");
}
// The long wall faces the campus path. The drain runs along the inside
// of the short return above the north stair (0614 and 0615).
wall([-101.13, -100.8], [98.4, 111.2], 4.68);
wall([-100.8, -99.3], [110.84, 111.2], 4.68);
wall([-99.6, -99.3], [108.8, 110.84], 4.68);
// Exposed joists and supports under the cantilever facing the brick plaza.
for (const [u, w, top] of [
  [-112, 93.55, 3.74], [-115, 93.55, 3.74], [-118, 94.6, 3.58], [-121.8, 92.6, 3.58],
  [-124.5, 94.9, 3.58], [-126, 98.4, 3.58], [-119.5, 91, 3.57], [-120, 87, 3.57],
  [-118.3, 86, 3.4], [-115.4, 86, 2.74], [-132, 99.4, 3.25],
] as const) box([u - 0.1, u + 0.1], [w - 0.1, w + 0.1], 1.6, top - 1.7, "iron");
box([-116, -111.6], [93.32, 93.56], 3.47, 0.12, "deck");
wall([-111.48, -111.15], [96.4, 97.24], 4.65);
wall([-111.48, -111.15], [97.45, 98.48], 4.65);
wall([-102.2, -100.8], [110.84, 111.2], 4.68);
box([-111.48, -111.15], [97.24, 97.45], 3.25, 1.01, "iron");
box([-111.16, -108.16], [97.24, 97.45], 4.25, 0.016, "iron");
for (let i = 0; i < 25; i++) {
  const u = -111.14 + i * 0.12;
  box([u, u + 0.032], [97.25, 97.44], 4.266, 0.012, "slate");
}
box([-111.46, -101.1], [98.4, 98.55], 4.25, 0.017, "alumniBrick");
box([-111.46, -101.1], [98.55, 98.7], 4.25, 0.016, "iron");
// The ramp descends beside the grove, with the planted island against the dining wing.
wall([-127, -111], [108.78, 109.1], 4.56);
wall([-111.3, -111], [104, 108.78], 4.56);
wall([-127.25, -127], [104, 109.1], 4.46);
box([-127, -111.3], [104, 108.78], 2.6, 1.57, "mulch");
for (const u of [-125, -120, -115]) {
  box([u, u + 0.3], [101.38, 101.42], 4.22 + (u + 115) * 0.05, 0.12, "white");
}
// The end of the wing is a solid brick wall with the building name, a tall window
// at the corner and a strip of high windows (0611, 0616). The doors are beside it.
const brickFace = (u: Point, h: number): void => {
  slabs.push({ u, w: [116.4, 116.72], y0: 3.9, h, facade: "brick_student_center", tone: "alumniBrick" });
};
brickFace([-111.1, -104.05], 5.45);
brickFace([-104.05, -101], 3.2);
box([-104.1, -100.98], [116.34, 116.72], 7.1, 0.12, "towerConcrete");
box([-111.1, -104.05], [116.34, 116.72], 9.35, 0.12, "towerConcrete");
const endWindows: FeatureWindow[] = [
  { u: -102.6, y: 7.3, width: 2.3, height: 4.2, columns: 2 },
  ...[-105.35, -107.65, -109.95].map(u => ({ u, y: 9.6, width: 1.85, height: 1.9, columns: 2 })),
  { u: -112.9, y: 8.55, width: 2.9, height: 2.55, columns: 2 },
].map(v => ({ ...v, w: 116.7, axis: "w", flip: true, transomFraction: 0.7, clearGlass: true }));
// Around the corner: notice board below a tall window, a full-height glass bay, then
// a ground floor window set behind a concrete pier and fascia (0619, 0620, Street View 2026).
const eastWindows: FeatureWindow[] = [
  { w: 118.2, y: 7.3, width: 1.6, height: 4.2, columns: 1 },
  { w: 121.55, y: 7.75, width: 2.9, height: 3.85, columns: 3 },
  { w: 121.55, y: 4.45, width: 2.9, height: 3, columns: 3 },
  { w: 126.15, y: 4.55, width: 4.3, height: 2.6, columns: 3 },
  { w: 126.1, y: 8.5, width: 4.5, height: 2.75, columns: 3 },
].map(v => ({ ...v, u: -101, depth: 0.06, transomFraction: 0.7, clearGlass: true }));
box([-101.1, -100.45], [123.25, 123.8], 4.25, 4.05, "towerConcrete");
box([-101.02, -100.8], [116.34, 119.9], 7.1, 0.12, "towerConcrete");
for (const w of [117.05, 119.35, 119.85, 123.25, 123.6, 128.5]) {
  box([-101.02, -100.8], [w - 0.13, w + 0.13], w > 123 ? 8.3 : 7.22, w > 123 ? 3.54 : 4.62, "towerConcrete");
}
box([-101.02, -100.7], [116, 128.8], 11.84, 0.38, "towerConcrete");
for (const u of [-104.05, -106.5, -108.8]) box([u - 0.22, u + 0.22], [116.3, 116.69], u > -105 ? 7.2 : 9.45, u > -105 ? 4.65 : 2.4, "towerConcrete");
// Open metal sunshade along the eave of the end wall.
for (let i = 0; i < 6; i++) box([-111.6, -100.4], [114.45 + i * 0.3, 114.53 + i * 0.3], 12.1, 0.1, "slate");
for (const u of [-111.6, -108.8, -106.5, -104.05, -101.3, -100.5]) box([u, u + 0.1], [114.4, 116.3], 11.98, 0.16, "slate");
// Wall lamps on their conduits.
for (const u of [-110.2, -107.3, -103.6]) {
  box([u - 0.03, u + 0.03], [116.34, 116.4], 4.6, 1.9, "iron");
  box([u - 0.17, u + 0.17], [116.1, 116.4], 6.5, 0.12, "iron");
}
for (const u of [-135.8, -130.25, -124.95, -119.65, -114.55, -111.15, -101.3]) {
  box([u - 0.13, u + 0.13], [116.3, 116.69], 8.26, 3.63, "towerConcrete");
}
box([-135.92, -101], [116, 116.72], 11.84, 0.38, "towerConcrete");
box([-111.3, -110.6], [114.6, 114.7], 4.25, 1.12, "iron");
box([-111.24, -110.66], [114.57, 114.6], 4.39, 0.9, "white");

const ramps: Ramp[] = [
  { u: [-128, -110.8], w: [101.4, 103.8], y: [3.36, 4.25], tone: "libraryAggregate", rails: true, foundation: true },
  { u: [-119, -115], w: [85, 87], y: [3.57, 2.65], tone: "deck", boards: true },
  { u: [-134, -129], w: [98.6, 100.35], y: [3.05, 3.58], tone: "deck", boards: true },
  { u: [-100.1, -98.35], w: [84.5, 91.95], y: [2.65, 2.5], tone: "alumniBrick", foundation: true },
];
for (const w of [101.1, 103.8]) {
  ramps.push({ u: [-128, -110.8], w: [w, w + 0.3], y: [3.89, 4.78], tone: "libraryBrick", canopyThickness: 1.25 });
}
const stairs: Stair[] = [
  ...randForecourt.stairs,
  { u: -102.2, w: 113.85, width: 4.95, y0: 3.08, rise: 1.17, risers: 7, tread: 0.33,
    tone: "alumniBrick", brickCheeks: true, cheekHeight: 0.14, cheekWidth: 0.2, rails: true },
  { u: -127, w: 112.85, width: 6, flip: true, y0: 3.36, rise: 0.89, tone: "libraryAggregate",
    brickCheeks: true, cheekHeight: 0.17, cheekWidth: 0.25, rails: true },
];
const tables: NonNullable<Massing["patioTables"]> = [...randForecourt.tables];
function seating(y: number, points: Point[], cafe = true): void {
  for (const [u, w] of points) tables.push({ u, w, y, tone: "white", ...(cafe ? { cafe } : {}) });
}
seating(4.25, [[-113.3, 95.8], [-116.4, 96.7], [-115.5, 99.5]]);
for (const [u, w] of [[-123.1, 94.6], [-123.7, 98.6]] as const) tables.push({ u, w, y: 3.58, tone: "white", square: true });
seating(4.25, [[-102.8, 100.3], [-102.8, 103.4], [-102.8, 106.5], [-105.8, 100.3], [-105.8, 103.4], [-105.8, 106.5]]);
seating(4.25, [[-125, 115.2], [-119, 115.2], [-109.2, 115], [-105.4, 115]], false);

// The pointed metal arch in the grove and the loop on the ramp planter (0663, 0617).
const beams: NonNullable<Massing["beams"]> = [];
for (const side of [-1, 1]) {
  const point = (t: number): [number, number, number] =>
    [-126.55, 94.85 + side * 0.84 * (1 - t * t), 2.9 + 3.2 * t];
  for (let i = 0; i < 12; i++) {
    beams.push({ from: point(i / 12), to: point((i + 1) / 12), width: 0.21, depth: 0.14, tone: "paving" });
  }
}
box([-112.35, -111.55], [104.45, 105.29], 4.17, 0.44, "stone");
const loop = (i: number): [number, number, number] => {
  const angle = i * Math.PI / 12;
  return [-111.95 + 0.24 * Math.sin(2 * angle), 104.87 + 0.54 * Math.cos(angle), 5.19 + 0.61 * Math.sin(angle)];
};
for (let i = 0; i < 24; i++) {
  beams.push({ from: loop(i), to: loop(i + 1), width: 0.1, depth: 0.1, tone: "towerConcrete" });
}

const shrubs: NonNullable<Massing["shrubs"]> = [];
for (let i = 0; i < 10; i++) shrubs.push({ u: -130 + i * 1.2, w: 88 - Math.sin(i * Math.PI / 10),
  size: [1.45, 0.8 + (i % 3) * 0.13, 1.3] });
// Clumps of liriope in the leaf beds on both sides of the boards.
for (const [u, w] of [[-114.2, 89.8], [-113.2, 91.4], [-115.6, 88.4], [-116.4, 90.4], [-122.8, 90.6],
  [-130.6, 97.2], [-127.4, 96.2], [-132.2, 95.6]] as const) shrubs.push({ u, w, size: [1.1, 0.34, 0.9] });
for (const w of [103.8, 104.9, 106.8, 107.9]) shrubs.push({ u: -100, w, size: [1.35, 0.96, 1.2] });

export const randPatio = { slabs, ramps, stairs, courts, tables, beams, shrubs, endWindows, eastWindows };
