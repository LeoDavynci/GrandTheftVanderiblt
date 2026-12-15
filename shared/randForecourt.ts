import type { Massing, Pavement, Slab, Stair } from "./buildingSpecs";

type Point = [number, number];
const plaza = 2.65;
const apron = 4.25;
const slabs: Slab[] = [];

// The 2026 county orthophoto places the brick court north of the dining terrace.
// The Neely planter curves into the narrow path beside the lawn (IMG_0612).
const curve = Array.from({ length: 9 }, (_, i): Point => {
  const angle = i * Math.PI / 16;
  return [-104.5 + 2.25 * Math.sin(angle), 78.9 - 2.25 * Math.cos(angle)];
});
const edge: Point[] = [[-104.5, 71.3], ...curve, [-102.25, 84.3], [-100.1, 84.3]];
const courts: Pavement[] = [
  { foundation: true, y: plaza, tone: "plaza", finish: "runningBond", points: [
    [-109.8, 71.3], ...edge, [-100.1, 92.1], [-108.1, 92.1], [-108.1, 93.3],
    [-111.45, 93.3], [-115, 87], [-115, 85], [-109.8, 79],
  ] },
  { foundation: true, y: 2.9, tone: "lawn", points: [...edge, [-100.1, 71.3]] },
  { foundation: true, y: 2.96, tone: "lawn", points: [
    [-107.86, 92.1], [-100.1, 92.1], [-100.1, 94.6], [-107.86, 94.6],
  ] },
  // Ivy fills both brick planters (0611, 0612).
  { y: 2.92, tone: "ivy", points: [...edge, [-100.1, 71.3]] },
  { y: 2.98, tone: "ivy", points: [[-107.86, 92.1], [-100.1, 92.1], [-100.1, 94.6], [-107.86, 94.6]] },
];

// Rotated coping follows the curve and the diagonal west edge. Only straight
// walls use the masonry texture, whose UV frame is fixed to the building grid.
function wall(a: Point, b: Point, top: number, width = 0.3): void {
  const u = (a[0] + b[0]) / 2, w = (a[1] + b[1]) / 2;
  const du = b[0] - a[0], dw = b[1] - a[1];
  const half = Math.hypot(du, dw) / 2;
  const alongW = du === 0;
  const turn = alongW ? 0 : Math.atan2(dw, du) * 180 / Math.PI;
  const hu = alongW ? width / 2 : half, hw = alongW ? half : width / 2;
  const coping = 0.085;
  slabs.push({
    u: [u - hu, u + hu], w: [w - hw, w + hw], turn, y0: 1.55, h: top - 1.55 - coping,
    tone: "alumniBrick", ...(turn === 0 ? { facade: "brick_student_center" } : {}),
  }, {
    u: [u - hu - 0.016, u + hu + 0.016], w: [w - hw - 0.016, w + hw + 0.016], turn,
    y0: top - coping, h: coping, tone: "libraryBrick",
  });
}
for (let i = 1; i < edge.length; i++) wall(edge[i - 1]!, edge[i]!, 3.07);
wall([-104.5, 71.3], [-100.1, 71.3], 3.07);
wall([-100.1, 71.3], [-100.1, 84.3], 3.07);
wall([-115, 87.12], [-111.35, 93.38], 3.09);

// IMG_0611 shows two different levels of masonry in front of the stair-side trees.
wall([-108, 92.1], [-100.1, 92.1], 3.13);
wall([-108, 92.1], [-108, 93.25], 3.13);
wall([-107.86, 94.6], [-100.75, 94.6], 4.77, 0.39);
wall([-100.75, 94.6], [-100.75, 98.4], 4.77, 0.39);
wall([-107.86, 98.23], [-100.75, 98.23], 4.77, 0.34);
slabs.push({ u: [-107.85, -100.91], w: [94.76, 98.08], y0: 2.1, h: 2.42, tone: "mulch" });

const stairs: Stair[] = [
  { u: -109.65, w: 98.4, axis: "w", flip: true, width: 3.1, y0: plaza, rise: apron - plaza,
    risers: 10, tread: 0.35, tone: "alumniBrick", brickCheeks: true, cheekTone: "libraryBrick",
    slopedCheeks: true, cheekWidth: 0.26, cheekHeight: 0.46, rails: true },
];

// The low wall under the deck points at the lawn opening, with two tables on
// its brick side and an unobstructed route straight up the steps (IMG_0610).
const tables: NonNullable<Massing["patioTables"]> = [
  { u: -113, w: 88.25, y: plaza, tone: "white", square: true },
  { u: -111.72, w: 90.52, y: plaza, tone: "white", square: true },
];

export const randForecourt = { courts, stairs, slabs, tables };
