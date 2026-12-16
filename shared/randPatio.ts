import { randForecourt } from "./randForecourt";
import { planBox, planU, planW } from "./randPlan";
import type { Massing, Pavement, Ramp, Slab, SlabTone, Stair } from "./buildingSpecs";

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

// Wall centerlines of the planter between the lobby doors and the west steps, from the floor plan.
const lobbyPlanter = ([[85, 208], [181, 58], [361, 166], [361, 347], [275, 347], [275, 303], [85, 303]] as const)
  .map(([x, y]): Point => [planU(x), planW(y)]);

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
  court([[-140.45, 106.84], [planU(265), 106.84], [planU(265), planW(357)], [planU(372), planW(357)],
    [planU(372), planW(352)], [planU(637), planW(352)], [planU(637), planW(402)], [planU(1167), planW(402)],
    [planU(1167), 101.15], [-111.5, 101.15], [-111.5, 98.4], [-100.7, 98.4], [-100.7, planW(565)],
    [planU(1829), planW(565)], [planU(1829), planW(765)], [planU(1857), planW(765)],
    [planU(1857), planW(857)], [planU(1772), planW(857)], [planU(1772), 132.03],
    [-106, 132.03], [-106, 114.8], [-140.45, 114.8]], 4.25, "aggregate"),
  // Foot of the west steps and the ramp, open to the diagonal walk across the lawn.
  court([[planU(372), 100.35], [-129, 100.35], [-129, 101.2], [-128, 101.2], [-128, 104.1], [planU(637), 104.1],
    [planU(637), planW(276) + 0.1], [planU(372), planW(276) + 0.1]], 3.36, "runningBond"),
  { y: 3.37, tone: "yardBrick", points: [[-135.2, 100.35], [-129, 100.35], [-129, 101.2], [-128, 101.2], [-128, 104.1], [planU(637), 104.1],
    [planU(637), planW(276) + 0.1], [-135.2, planW(276) + 0.1]] },
  // Soil in the five-sided planter.
  { foundation: true, y: 4.44, tone: "lawn", points: lobbyPlanter },
  { y: 4.46, tone: "mulch", points: lobbyPlanter },
  // The east walkway ramp turns out to the path below its end wall.
  court([[planU(1792), 129.9], [planU(1900), 129.9], [planU(1900), 131.75], [planU(1792), 131.75]], 3.66, "aggregate"),
  // Leaf litter covers the whole grove, including the bed below the cantilever (0610, 0662, 0665).
  { points: [[-128, 89], [-123, 85.6], [-121.2, 85], [-119.6, 85], [-119.4, 87.2], [-115.2, 87.2], [-111.6, 93.4], [-111.5, 98.4],
    [-111.5, 101], [-128, 101], [-135, 100.1], [-135, 94]], tone: "mulch" },
  { points: [[-100.7, 98.4], [-100.7, planW(387)], [-99.15, planW(387)], [-99.15, 98.4]], tone: "mulch" },
];

const slabs: Slab[] = [...randForecourt.slabs];
function box(u: Point, w: Point, y0: number, h: number, tone: SlabTone): void {
  slabs.push({ u, w, y0, h, tone });
}
function wall(u: Point, w: Point, top: number): void {
  slabs.push({ u, w, y0: 2.1, h: top - 2.1, facade: "brick_student_center", tone: "alumniBrick" });
  box([u[0] - 0.02, u[1] + 0.02], [w[0] - 0.02, w[1] + 0.02], top, 0.09, "alumniBrick");
}
// The long wall faces the campus path and ends in the planter beside the east stair (plan, 0614, 0615, 0620).
function ring(x: Point, y: Point, inner: [number, number, number, number], top: number): void {
  const outer = planBox(...x, ...y), hole = planBox(...inner);
  wall(outer.u, [outer.w[0], hole.w[0]], top);
  wall(outer.u, [hole.w[1], outer.w[1]], top);
  wall([outer.u[0], hole.u[0]], hole.w, top);
  wall([hole.u[1], outer.u[1]], hole.w, top);
  box(hole.u, hole.w, 2.1, top - 2.2, "ivy");
}
wall([planU(1802), planU(1827)], [98.4, planW(387)], 4.68);
ring([1802, 1907], [387, 565], [1827, 1880, 414, 537], 4.78);
// East walkway: the thick outer wall starts at the stair, the inner wall 3 m further on (plan, 0619).
wall([planU(1798), planU(1900)], [planW(745), planW(765)], 4.78);
wall([planU(1857), planU(1900)], [planW(765), 129.9], 4.78);
wall([planU(1772), planU(1792)], [planW(857), 131.75], 4.72);
wall([planU(1772), planU(1900)], [131.65, 132.03], 4.72);
// Exposed joists and supports under the cantilever facing the brick plaza.
for (const [u, w, top] of [
  [-112, 93.55, 3.74], [-115, 93.55, 3.74], [-118, 94.6, 3.58], [-121.8, 92.6, 3.58],
  [-124.5, 94.9, 3.58], [-126, 98.4, 3.58], [-119.5, 91, 3.57], [-120, 87, 3.57],
  [-118.3, 86, 3.4], [-115.4, 86, 2.74], [-132, 99.4, 3.25],
] as const) box([u - 0.1, u + 0.1], [w - 0.1, w + 0.1], 1.6, top - 1.7, "iron");
box([-116, -111.6], [93.32, 93.56], 3.47, 0.12, "deck");
wall([-111.48, -111.15], [96.4, 97.24], 4.65);
wall([-111.48, -111.15], [97.45, 98.48], 4.65);
box([-111.48, -111.15], [97.24, 97.45], 3.25, 1.01, "iron");
box([-111.16, -108.16], [97.24, 97.45], 4.25, 0.016, "iron");
for (let i = 0; i < 25; i++) {
  const u = -111.14 + i * 0.12;
  box([u, u + 0.032], [97.25, 97.44], 4.266, 0.012, "slate");
}
box([-111.46, -101.2], [98.4, 98.55], 4.25, 0.017, "alumniBrick");
box([-111.46, -101.2], [98.55, 98.7], 4.25, 0.016, "iron");
// The ramp descends beside the grove. The plan gives its planter 12.3 m by 5 m, with a 0.7 m back wall.
const island = planBox(637, 1167, 247, 402);
wall(island.u, [planW(372), island.w[1]], 4.66);
wall([island.u[0], planU(664)], [104.1, planW(372)], 4.46);
wall([planU(1136), island.u[1]], [104.1, planW(372)], 4.66);
box([planU(664), planU(1136)], [104.1, planW(372)], 2.6, 1.57, "mulch");
for (const u of [-125, -121.5, -118]) box([u, u + 0.3], [101.38, 101.42], 4.22 + (u + 115.98) * 0.072, 0.12, "white");
// Planter walls between the lobby doors and the west steps.
for (const [i, a] of lobbyPlanter.entries()) {
  const b = lobbyPlanter[(i + 1) % lobbyPlanter.length]!;
  const du = b[0] - a[0], dw = b[1] - a[1], half = Math.hypot(du, dw) / 2 + 0.2;
  const u = (a[0] + b[0]) / 2, w = (a[1] + b[1]) / 2, turn = Math.atan2(dw, du) * 180 / Math.PI;
  slabs.push({ u: [u - half, u + half], w: [w - 0.22, w + 0.22], turn, y0: 1.9, h: 2.75, tone: "alumniBrick" },
    { u: [u - half - 0.02, u + half + 0.02], w: [w - 0.24, w + 0.24], turn, y0: 4.65, h: 0.09, tone: "libraryBrick" });
}
box([-115.7, -115], [112.2, 112.3], 4.25, 1.12, "iron");
box([-115.64, -115.06], [112.17, 112.2], 4.39, 0.9, "white");

const ramps: Ramp[] = [
  { u: [planU(637), planU(1167)], w: [101.4, 103.8], y: [3.36, 4.25], tone: "libraryAggregate", rails: true, foundation: true },
  { u: [-119, -115], w: [85, 87], y: [3.57, 2.65], tone: "deck", boards: true },
  { u: [-134, -129], w: [98.6, 100.35], y: [3.3, 3.58], tone: "deck", boards: true },
  { u: [-100.1, -98.35], w: [84.5, 91.95], y: [2.65, 2.5], tone: "alumniBrick", foundation: true },
  { u: [planU(1792), planU(1857)], w: [planW(857), 129.9], axis: "w", y: [4.25, 3.66], tone: "libraryAggregate", foundation: true },
];
for (const w of [101.1, 103.8]) {
  ramps.push({ u: [planU(637), planU(1167)], w: [w, w + 0.3], y: [3.89, 4.78], tone: "libraryBrick", canopyThickness: 1.25 });
}
const stairs: Stair[] = [
  ...randForecourt.stairs,
  { u: planU(1829), w: planW(655), width: planW(745) - planW(565), y0: 3.08, rise: 1.17, risers: 7, tread: 0.29,
    tone: "alumniBrick", bare: true, rails: true },
  // The plan turns this flight to face the yard, across the full gap between the two planters.
  { u: planU(504.5), w: planW(352), axis: "w", flip: true, width: planU(637) - planU(372), y0: 3.36, rise: 0.89,
    risers: 6, tread: 0.295, tone: "alumniBrick", bare: true, rails: true },
];
const tables: NonNullable<Massing["patioTables"]> = [...randForecourt.tables];
function seating(y: number, points: Point[], cafe = true): void {
  for (const [u, w] of points) tables.push({ u, w, y, tone: "white", ...(cafe ? { cafe } : {}) });
}
seating(4.25, [[-113.3, 95.8], [-116.4, 96.7], [-115.5, 99.5]]);
for (const [u, w] of [[-123.1, 94.6], [-123.7, 98.6]] as const) tables.push({ u, w, y: 3.58, tone: "white", square: true });
seating(4.25, [[-102.8, 100.3], [-102.8, 103.4], [-102.8, 106.5], [-105.8, 100.3], [-105.8, 103.4], [-105.8, 106.5]]);
seating(4.25, [[-130, 112.3], [-124, 112.3], [-111.6, 113.1], [-107.6, 113.1]], false);

// The pointed metal arch in the grove and the loop on the ramp planter (0663, 0617).
const beams: NonNullable<Massing["beams"]> = [];
for (const side of [-1, 1]) {
  const point = (t: number): [number, number, number] =>
    [-126.55, 94.85 + side * 0.84 * (1 - t * t), 2.9 + 3.2 * t];
  for (let i = 0; i < 12; i++) {
    beams.push({ from: point(i / 12), to: point((i + 1) / 12), width: 0.21, depth: 0.14, tone: "paving" });
  }
}
box([-118.2, -117.4], [104.95, 105.79], 4.17, 0.44, "stone");
const loop = (i: number): [number, number, number] => {
  const angle = i * Math.PI / 12;
  return [-117.8 + 0.24 * Math.sin(2 * angle), 105.37 + 0.54 * Math.cos(angle), 5.19 + 0.61 * Math.sin(angle)];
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
for (const w of [103.8, 104.9, 106.8, 107.9]) shrubs.push({ u: -99.95, w, size: [1.35, 0.96, 1.2] });

export const randPatio = { slabs, ramps, stairs, courts, tables, beams, shrubs };
