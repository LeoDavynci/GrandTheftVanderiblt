// Alumni Hall's basement and levels 2 to 4 as simple parts, traced by hand from the floor plans.
// Coordinates are pixels of each floor's plan screenshot. A wall is one straight line; windows and doors
// are openings cut into it. Walls that could not be read for sure are left out.

import { snapWalls } from "./snapWalls";

export type AlumniUpperId = "B" | "2" | "3" | "4";
type Span = readonly [number, number];
export interface AlumniFloorRect { u: Span; w: Span }
export interface AlumniFloorPlan {
  walls: (AlumniFloorRect & { panel?: boolean })[];
  windows: AlumniFloorRect[];
  doors: (AlumniFloorRect & { steel?: boolean })[]; // shut
  lintels: (AlumniFloorRect & { bay?: boolean })[]; // over open doorways and bay window arches
  bays: { a: Span; b: Span }[];
}

/** Wall thickness in meters. */
const THICK = 0.22, THIN = 0.09;
/** Ends this close to a crossing wall were meant to meet it. Doorways are much wider. */
const SNAP = 0.4;

type Opening = { kind: "open" | "door" | "window"; a: number; b: number };
const open = (a: number, b: number): Opening => ({ kind: "open", a, b });
const door = (a: number, b: number): Opening => ({ kind: "door", a, b });
const win = (a: number, b: number): Opening => ({ kind: "window", a, b });

/** dir "x" runs left to right at y = at; dir "y" runs top to bottom at x = at. */
interface Line { dir: "x" | "y"; at: number; from: number; to: number; t: number; openings: Opening[]; panel?: boolean }
const across = (at: number, from: number, to: number, t: number, ...openings: Opening[]): Line => ({ dir: "x", at, from, to, t, openings });
const down = (at: number, from: number, to: number, t: number, ...openings: Opening[]): Line => ({ dir: "y", at, from, to, t, openings });
const panelled = (l: Line): Line => ({ ...l, panel: true });

/** A bay window: wall y or x, how far it steps out, and its two ends along the wall. */
type Bay = readonly [dir: "x" | "y", wall: number, front: number, from: number, to: number];

/** Where a plan screenshot sits on the building grid: px per meter, x at w = -0.6, y at u = -57.1. */
type Frame = readonly [ppm: number, x0: number, y0: number];

// The elevator shafts stack, so they are placed in meters once: [u front, u back, w left, w right, door center w].
const SHAFTS = [[-52.53, -50.45, -15.08, -12.37, -13.33], [-52.53, -50.27, 10.98, 13.56, 11.79]] as const;

/** Slots narrower than this between a shaft and a traced wall get closed. */
const SLOT = 1.2;

function shafts(plan: AlumniFloorPlan): void {
  const traced = [...plan.walls, ...plan.windows, ...plan.doors];
  for (const [front, back, left, right, at] of SHAFTS) {
    const half = THIN / 2;
    for (const r of traced) {
      const alongW = r.w[1] - r.w[0] > r.u[1] - r.u[0];
      if (alongW && r.u[0] - back > half && r.u[0] - back < SLOT) {
        for (const side of [left, right]) if (r.w[0] <= side && r.w[1] >= side) plan.walls.push({ u: [back, r.u[0]], w: [side - half, side + half] });
      } else if (!alongW && r.u[0] <= front && r.u[1] >= front) {
        if (left - r.w[1] > half && left - r.w[1] < SLOT) plan.walls.push({ u: [front - half, front + half], w: [r.w[1], left] });
        if (r.w[0] - right > half && r.w[0] - right < SLOT) plan.walls.push({ u: [front - half, front + half], w: [right, r.w[0]] });
      }
    }
    plan.walls.push(
      { u: [front - half, back + half], w: [left - half, left + half] },
      { u: [front - half, back + half], w: [right - half, right + half] },
      { u: [back - half, back + half], w: [left, right] },
      { u: [front - half, front + half], w: [left, at - 0.65] },
      { u: [front - half, front + half], w: [at + 0.65, right] },
    );
    plan.doors.push({ u: [front - half, front + half], w: [at - 0.65, at + 0.65], steel: true });
  }
}

function floor([ppm, x0, y0]: Frame, lines: Line[], bays: Bay[], elevators: boolean): AlumniFloorPlan {
  const u = (y: number): number => Math.round((-57.1 - (y - y0) / ppm) * 100) / 100;
  const w = (x: number): number => Math.round((-0.6 + (x - x0) / ppm) * 100) / 100;
  const plan: AlumniFloorPlan = { walls: [], windows: [], doors: [], lintels: [], bays: [] };
  for (const line of snapWalls(lines, SNAP * ppm)) {
    const half = line.t / 2;
    const rect = (a: number, b: number): AlumniFloorRect => line.dir === "x"
      ? { u: [u(line.at) - half, u(line.at) + half], w: [w(a), w(b)] }
      : { u: [u(b), u(a)], w: [w(line.at) - half, w(line.at) + half] };
    const solid = (a: number, b: number): void => {
      if (b - a > 1) plan.walls.push({ ...rect(a, b), panel: line.panel });
    };
    // Run past each end so corners close, but stop just inside whatever wall it meets.
    const pad = (meet?: number): number => ((meet ?? line.t) / 2) * ppm - 0.2;
    let at = line.from - pad(line.meetFrom);
    for (const o of [...line.openings].sort((p, q) => p.a - q.a)) {
      solid(at, o.a);
      at = o.b;
      if (o.kind === "window") plan.windows.push(rect(o.a, o.b));
      else if (o.kind === "door") plan.doors.push(rect(o.a, o.b));
      else plan.lintels.push({ ...rect(o.a, o.b), bay: bays.some(([dir, wall, , from, to]) => dir === line.dir && wall === line.at && from === o.a && to === o.b) });
    }
    solid(at, line.to + pad(line.meetTo));
  }
  for (const [dir, wall, front, from, to] of bays) {
    const step = (to - from) * 0.18;
    const p = (along: number, out: number): Span => (dir === "x" ? [u(out), w(along)] : [u(along), w(out)]);
    const pts = [p(from, wall), p(from + step, front), p(to - step, front), p(to, wall)];
    for (let i = 0; i < 3; i++) plan.bays.push({ a: pts[i]!, b: pts[i + 1]! });
  }
  if (elevators) shafts(plan);
  return plan;
}

const basement = floor([27.03, 836.8, 341.4], [
  // Room 002 and the small room 001 beyond it.
  across(100, 165, 420, THICK, open(240, 335)),
  across(578, 165, 420, THICK, open(240, 335)),
  down(165, 100, 578, THICK, win(225, 262), open(305, 337), win(440, 472)),
  across(295, 62, 165, THICK), across(390, 62, 165, THICK), down(62, 295, 390, THICK),
  down(420, 48, 578, THICK, open(112, 145), open(248, 284), open(405, 440)),
  // Stair 1, rooms 004 to 005 and the unexcavated block under the bistro.
  across(48, 420, 585, THICK),
  down(585, 45, 170, THICK, door(118, 146)),
  across(45, 585, 1085, THICK),
  across(170, 568, 1090, THICK, door(665, 695), door(1028, 1058)),
  down(785, 45, 170, THIN),
  down(568, 170, 515, THICK), down(1090, 170, 515, THICK), across(515, 568, 1090, THICK, door(600, 625), door(1040, 1065)),
  // Restrooms at both ends of the south corridor and the rooms under the terrace.
  across(445, 420, 515, THIN), down(515, 445, 578, THIN, door(505, 535)), across(578, 420, 575, THICK),
  across(445, 1155, 1250, THIN), down(1155, 445, 578, THIN, door(505, 535)), across(578, 1095, 1250, THICK),
  across(578, 575, 1095, THIN, open(590, 620), open(705, 757), open(900, 952), door(1062, 1088)),
  down(575, 570, 645, THICK), across(645, 575, 625, THICK), down(625, 645, 858, THICK), across(858, 625, 1045, THICK),
  down(1045, 645, 858, THICK), across(645, 1045, 1095, THICK), down(1095, 570, 645, THICK),
  down(840, 570, 858, THIN),
  down(700, 570, 645, THIN), across(645, 625, 700, THIN),
  down(958, 570, 645, THIN), across(645, 958, 1045, THIN), down(1045, 570, 645, THIN),
  // Rooms 007 and 008.
  down(1090, 17, 170, THICK, open(100, 135)),
  across(17, 1090, 1220, THICK), down(1220, 17, 100, THICK), down(1150, 17, 95, THIN),
  across(95, 1090, 1220, THIN, door(1095, 1125), door(1155, 1185)),
  // Office suite 010.
  down(1250, 100, 578, THICK, open(410, 445)),
  across(100, 1220, 1500, THICK, open(1330, 1425)),
  across(578, 1250, 1500, THICK, open(1335, 1425)),
  down(1500, 100, 578, THICK, win(150, 190), win(410, 472)),
  across(208, 1250, 1500, THIN, open(1362, 1392)),
  down(1355, 208, 382, THIN, door(225, 252), door(350, 377)),
  across(265, 1250, 1355, THIN), across(382, 1250, 1355, THIN),
  down(1400, 208, 412, THIN, door(228, 255), door(325, 350), door(380, 405)),
  across(295, 1400, 1500, THIN), across(355, 1400, 1500, THIN), across(412, 1400, 1500, THIN),
], [["x", 100, 85, 240, 335], ["x", 578, 592, 240, 335], ["x", 100, 85, 1330, 1425], ["x", 578, 592, 1335, 1425]], true);

const second = floor([30.72, 948.5, 398], [
  // Lecture room 201.
  across(128, 178, 472, THICK, open(253, 397)),
  across(682, 178, 472, THICK, open(253, 397)),
  down(178, 128, 682, THICK, win(150, 210), win(250, 305), win(355, 415), win(470, 525), win(595, 655)),
  panelled(down(472, 128, 682, THICK, open(298, 332), open(470, 504))),
  // Stair 1 and hall 200.
  across(72, 508, 660, THICK, win(555, 615)), down(500, 72, 192, THICK), down(660, 72, 192, THICK),
  across(192, 472, 660, THIN, open(595, 642)),
  down(660, 192, 262, THICK),
  across(513, 472, 648, THICK, win(540, 620)),
  // Great hall 202, with three bays down each side.
  panelled(down(648, 262, 537, THICK, open(298, 332), open(470, 504))),
  panelled(down(1245, 262, 537, THICK, open(298, 332), open(470, 504))),
  panelled(across(262, 648, 1245, THICK, open(690, 792), open(893, 995), open(1097, 1190))),
  panelled(across(537, 648, 1245, THICK, open(690, 792), open(893, 995), open(1097, 1190))),
  // Room 205 and the east corridors. The stair there stands open.
  across(32, 1228, 1390, THICK, win(1250, 1300), win(1330, 1378)),
  down(1228, 32, 188, THICK), down(1390, 32, 135, THICK), across(135, 1390, 1420, THICK),
  across(188, 1228, 1305, THIN, open(1265, 1300)),
  down(1245, 188, 262, THICK, door(215, 248)),
  across(515, 1245, 1420, THICK, win(1300, 1370)),
  // Room 206.
  down(1420, 130, 682, THICK, open(135, 168), open(298, 332), open(470, 504)),
  across(130, 1420, 1718, THICK, open(1497, 1635)),
  across(682, 1420, 1718, THICK, open(1497, 1635)),
  down(1718, 130, 682, THICK, win(150, 205), win(250, 305), open(345, 450), win(475, 525), win(600, 658)),
  down(1495, 170, 220, THIN), across(220, 1420, 1495, THIN),
  down(1640, 170, 220, THIN), across(220, 1640, 1718, THIN),
], [
  ["x", 128, 90, 253, 397], ["x", 682, 712, 253, 397],
  ["x", 262, 232, 690, 792], ["x", 262, 232, 893, 995], ["x", 262, 232, 1097, 1190],
  ["x", 537, 568, 690, 792], ["x", 537, 568, 893, 995], ["x", 537, 568, 1097, 1190],
  ["x", 130, 90, 1497, 1635], ["x", 682, 712, 1497, 1635], ["y", 1718, 1745, 345, 450],
], true);

const third = floor([28.15, 873.5, 344.6], [
  across(140, 453, 600, THICK, door(566, 596)),
  down(453, 140, 465, THICK, win(250, 290), win(330, 372)),
  down(600, 140, 222, THICK),
  down(590, 222, 465, THICK, open(328, 368)),
  across(420, 447, 590, THIN, open(552, 588)),
  across(465, 447, 1305, THICK, win(500, 545), win(640, 670), win(750, 780), win(850, 880), win(945, 975), win(1040, 1070), win(1205, 1245)),
  // Offices 301 and 303 to 308.
  across(310, 453, 540, THIN), down(540, 310, 420, THIN, door(315, 342)),
  across(222, 590, 1145, THICK, win(640, 670), win(750, 780), win(835, 865), win(945, 975), win(1040, 1070)),
  across(325, 600, 897, THIN, open(677, 707), open(773, 803), open(856, 886)),
  across(368, 600, 897, THIN, open(677, 707), open(719, 749), open(861, 891)),
  down(710, 222, 325, THIN), down(803, 222, 325, THIN), down(710, 368, 465, THIN), down(803, 368, 465, THIN),
  down(897, 222, 465, THIN, open(325, 368)),
  // Restrooms 312 and 314.
  across(270, 947, 1135, THIN, door(955, 985), door(1100, 1130)),
  across(415, 947, 1135, THIN),
  down(947, 270, 415, THIN), down(1040, 270, 415, THIN), down(1135, 270, 415, THIN),
  // East lobby. Closet 315 is left out: it pinched the walkway beside the stair.
  down(1145, 140, 222, THICK),
  across(140, 1145, 1300, THICK, door(1158, 1188)),
  down(1300, 140, 465, THICK, win(330, 372)),
], [], true);

const fourth = floor([28.15, 906.5, 356.6], [
  // The two tower rooms.
  across(245, 480, 640, THICK, win(520, 600)), across(482, 480, 640, THICK, win(525, 598)),
  down(480, 245, 482, THICK, win(340, 378)), down(640, 245, 482, THICK),
  across(443, 538, 640, THIN),
  across(245, 1200, 1360, THICK, win(1238, 1318)), across(482, 1200, 1360, THICK, win(1243, 1318)),
  down(1200, 245, 482, THICK), down(1360, 245, 482, THICK, win(340, 378)),
  down(1310, 366, 482, THIN), across(366, 1310, 1360, THIN, open(1318, 1348)),
], [], false);

export const ALUMNI_FLOORS: Readonly<Record<AlumniUpperId, AlumniFloorPlan>> = { B: basement, "2": second, "3": third, "4": fourth };
