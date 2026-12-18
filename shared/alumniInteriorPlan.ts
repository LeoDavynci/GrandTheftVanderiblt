// Alumni Hall level 1 as simple parts, traced by hand from the floor plan and checked by the owner.
// Coordinates are pixels of that trace (x to the south wing, y down toward Alumni Lawn); px() maps them to the (u, w) grid.
// A wall is one straight line; windows and doors are openings cut into it. Walls that could not be read for sure are left out.

import { snapWalls } from "./snapWalls";

export type AlumniFloor = "herringbone" | "officeCarpet" | "bistroTile" | "stoneTile";
export type AlumniCeiling = "strapwork" | "tile" | "woodSlat" | "plaster";
export type AlumniZoneId = "lounge" | "grad" | "bistro" | "hallWest" | "hallEast";
type Span = readonly [number, number];

export interface AlumniZone { id: AlumniZoneId; name: string; u: Span; w: Span; floor: AlumniFloor; ceiling: AlumniCeiling; height: number }
export interface AlumniRect { u: Span; w: Span }
export interface AlumniWall extends AlumniRect { zone: AlumniZoneId | "service" }
export interface AlumniWindow extends AlumniRect { sill: number; head: number }
export interface AlumniAngledWindow { a: Span; b: Span; sill: number; head: number }
export interface AlumniDoor extends AlumniRect { head: number; access?: "terrace" | "counter" }
export interface AlumniClosedDoor extends AlumniDoor { kind: "wood" | "steel" | "glass"; label: string }
export interface AlumniPortal extends AlumniRect {
  id: string; label: string; at: Span; axis: "u" | "w"; flip: boolean;
  width: number; height: number; spawnU: number; spawnW: number; spawnTurn: number;
}

export interface AlumniInteriorPlan {
  grid: number;
  wallHeight: number;
  zones: readonly AlumniZone[];
  bayFloors: readonly AlumniRect[];
  rooms: readonly AlumniRect[]; // floors and ceilings of rooms outside the public zones
  walls: readonly AlumniWall[];
  windows: readonly AlumniWindow[];
  bayWindows: readonly AlumniAngledWindow[];
  passes: readonly AlumniWindow[];
  openDoors: readonly AlumniDoor[];
  closedDoors: readonly AlumniClosedDoor[];
  portals: readonly AlumniPortal[];
  features: Readonly<Record<"boothIsland" | "servery" | "loungeHearth" | "westBench" | "bambooWall" | "platform" | "ramp", AlumniRect>>;
}

const PX_PER_M = 36.08;
const u = (y: number): number => Math.round((-57.1 - (y - 471.8) / PX_PER_M) * 1000) / 1000;
const w = (x: number): number => Math.round((-0.6 + (x - 932.3) / PX_PER_M) * 1000) / 1000;
const px = (x0: number, x1: number, y0: number, y1: number): AlumniRect => ({ u: [u(y1), u(y0)], w: [w(x0), w(x1)] });

const WALL_H = 4.7, DOOR_H = 2.45, EXIT_H = 2.75, SILL = 0.75, HEAD = 3.0, LOUNGE_HEAD = 3.55;
const THICK = 8, THIN = 3;

type Side = "north" | "south" | "west" | "east";
type Opening =
  | { kind: "window"; a: number; b: number; head?: number }
  | { kind: "open"; a: number; b: number; access?: AlumniDoor["access"] }
  | { kind: "door"; a: number; b: number; door: "wood" | "steel" | "glass"; label: string }
  | { kind: "pass"; a: number; b: number }
  | { kind: "exit"; a: number; b: number; id: string; label: string; out: Side; inset?: number; turn?: number };

const win = (a: number, b: number, head?: number): Opening => ({ kind: "window", a, b, head });
const open = (a: number, b: number, access?: AlumniDoor["access"]): Opening => ({ kind: "open", a, b, access });
const door = (a: number, b: number, label: string, type: "wood" | "steel" | "glass" = "wood"): Opening => ({ kind: "door", a, b, door: type, label });
const exit = (a: number, b: number, id: string, label: string, out: Side, inset?: number, turn?: number): Opening => ({ kind: "exit", a, b, id, label, out, inset, turn });

/** dir "x" runs left to right at y = at; dir "y" runs top to bottom at x = at. */
interface Line { dir: "x" | "y"; at: number; from: number; to: number; t: number; openings?: Opening[] }
const across = (at: number, from: number, to: number, t: number, openings?: Opening[]): Line => ({ dir: "x", at, from, to, t, openings });
const down = (at: number, from: number, to: number, t: number, openings?: Opening[]): Line => ({ dir: "y", at, from, to, t, openings });

const LAWN = "Exit to Alumni Lawn", TERRACE = "Exit to the Kirkland terrace";
const LINES: Line[] = [
  // Lounge (100).
  across(148, 22, 372, THICK, [open(118, 284)]),
  across(790, 22, 372, THICK, [open(118, 284)]),
  down(22, 148, 790, THICK, [win(175, 235, LOUNGE_HEAD), win(300, 365, LOUNGE_HEAD), exit(445, 505, "loungeWest", "Exit to the west steps", "west"), win(580, 645, LOUNGE_HEAD), win(705, 765, LOUNGE_HEAD)]),
  down(372, 148, 790, THICK, [win(180, 240, LOUNGE_HEAD), open(338, 386), open(554, 602), win(715, 770, LOUNGE_HEAD)]),
  // West stair tower, elevator 1 and hall 101.
  across(85, 415, 592, THICK, [win(470, 545)]),
  down(415, 85, 232, THICK),
  down(592, 85, 310, THICK),
  across(232, 372, 592, THIN, [open(515, 568)]),
  down(410, 232, 307, THIN),
  down(508, 232, 307, THIN),
  across(307, 372, 508, THIN, [door(450, 497, "Elevator 100E1", "steel")]),
  across(610, 372, 575, THICK, [exit(450, 515, "lawnWest", LAWN, "south")]),
  // Bistro (103), its restrooms, the servery (105) and 106.
  across(310, 575, 1272, THICK, [win(650, 700), win(735, 785), exit(905, 950, "kirkland", TERRACE, "north", 0.9, 90), win(970, 1020), win(1036, 1074), win(1135, 1190)]),
  across(625, 575, 1272, THICK, [win(640, 690), win(720, 770), win(790, 840), exit(905, 950, "lawnCenter", LAWN, "south", 1.0, 90), win(985, 1035), win(1065, 1115), win(1160, 1210)]),
  down(575, 310, 330, THICK),
  down(575, 394, 625, THICK, [open(560, 606)]),
  down(1272, 310, 625, THICK, [open(562, 606)]),
  across(388, 575, 676, THIN, [door(610, 645, "Restroom 102")]),
  across(478, 575, 700, THIN),
  down(676, 388, 478, THIN),
  down(700, 388, 553, THIN),
  across(553, 575, 700, THIN, [door(635, 665, "103A")]),
  down(1040, 388, 555, THIN, [{ kind: "pass", a: 405, b: 540 }]),
  across(388, 1040, 1172, THIN, [open(1100, 1140, "counter")]),
  across(555, 1040, 1172, THIN, [{ kind: "pass", a: 1061, b: 1150 }]),
  down(1087, 310, 388, THIN, [open(326, 368, "terrace")]),
  down(1172, 388, 555, THIN),
  across(470, 1172, 1272, THIN),
  across(555, 1172, 1272, THIN, [door(1215, 1250, "Restroom 104")]),
  // Kitchen tower, elevator 2 and the east hall. The stair there stands open.
  across(38, 1275, 1480, THICK, [win(1320, 1390)]),
  down(1275, 38, 310, THICK, [exit(232, 276, "terrace", TERRACE, "west", 0.8, 180)]),
  across(128, 1275, 1345, THIN, [open(1295, 1335)]),
  down(1345, 128, 225, THIN),
  across(225, 1345, 1480, THIN),
  across(225, 1275, 1350, THIN, [door(1295, 1340, "Kitchen 109")]),
  down(1350, 225, 307, THIN),
  down(1443, 225, 307, THIN),
  across(307, 1350, 1480, THIN, [door(1358, 1402, "Elevator 100E2", "steel")]),
  across(610, 1272, 1480, THICK, [exit(1362, 1420, "lawnEast", LAWN, "south")]),
  // Graduate school (117).
  down(1480, 38, 792, THICK, [door(330, 375, "117 north"), open(560, 604)]),
  across(150, 1480, 1822, THICK, [open(1565, 1735)]),
  across(792, 1480, 1822, THICK, [open(1565, 1735)]),
  down(1822, 150, 792, THICK, [win(175, 235), win(300, 365), exit(445, 505, "gradEast", "Exit to the east steps", "east"), win(575, 645), win(705, 765)]),
  down(1565, 150, 290, THIN),
  down(1735, 150, 290, THIN, [door(235, 278, "117D")]),
  across(290, 1480, 1822, THIN, [door(1508, 1548, "117A"), open(1618, 1688)]), // the sliding door to 117C stands open
  across(650, 1480, 1822, THIN, [door(1520, 1550, "117G"), door(1625, 1668, "117F west"), door(1742, 1775, "117F east")]),
  down(1565, 650, 792, THIN),
];

/** Bay windows: chamfer, front, chamfer. [wall y, front y, left x, right x, window head]. */
const BAYS = [[148, 108, 118, 284, LOUNGE_HEAD], [790, 830, 118, 284, LOUNGE_HEAD], [150, 110, 1565, 1735, HEAD], [792, 830, 1565, 1735, HEAD]] as const;

const ZONES: AlumniZone[] = [
  { id: "lounge", name: "Lounge (100)", ...px(30, 364, 156, 782), floor: "herringbone", ceiling: "strapwork", height: 4.4 },
  { id: "grad", name: "Graduate School (117)", ...px(1488, 1814, 290, 650), floor: "officeCarpet", ceiling: "tile", height: 3.6 },
  { id: "bistro", name: "Bamboo Bistro (103)", ...px(583, 1264, 318, 617), floor: "bistroTile", ceiling: "woodSlat", height: 3.6 },
  { id: "hallWest", name: "West Hall (101)", ...px(380, 567, 232, 602), floor: "stoneTile", ceiling: "plaster", height: 4.44 },
  { id: "hallEast", name: "East Hall (108, 111)", ...px(1280, 1472, 225, 602), floor: "stoneTile", ceiling: "plaster", height: 4.44 },
];

function zoneOf(r: AlumniRect): AlumniZoneId | "service" {
  const cu = (r.u[0] + r.u[1]) / 2, cw = (r.w[0] + r.w[1]) / 2;
  return ZONES.find((z) => cu > z.u[0] - 0.4 && cu < z.u[1] + 0.4 && cw > z.w[0] - 0.4 && cw < z.w[1] + 0.4)?.id ?? "service";
}

function portal(line: Line, o: Extract<Opening, { kind: "exit" }>, r: AlumniRect): AlumniPortal {
  const half = line.t / 2, mid = (o.a + o.b) / 2, inset = (o.inset ?? 2) * PX_PER_M;
  // The face is the inner side of the wall; the player arrives inset meters in from it.
  const [fx, fy, dx, dy, axis, flip, turn] = o.out === "south" ? [mid, line.at - half, 0, -1, "u", false, 0] as const
    : o.out === "north" ? [mid, line.at + half, 0, 1, "u", true, 180] as const
      : o.out === "west" ? [line.at + half, mid, 1, 0, "w", false, 90] as const
        : [line.at - half, mid, -1, 0, "w", true, -90] as const;
  return {
    id: o.id, label: o.label, ...r, at: [u(fy), w(fx)], axis, flip, width: (o.b - o.a) / PX_PER_M, height: EXIT_H,
    spawnU: u(fy + dy * inset), spawnW: w(fx + dx * inset), spawnTurn: o.turn ?? turn,
  };
}

function assemble(): AlumniInteriorPlan {
  const walls: AlumniWall[] = [], windows: AlumniWindow[] = [], passes: AlumniWindow[] = [];
  const openDoors: AlumniDoor[] = [], closedDoors: AlumniClosedDoor[] = [], portals: AlumniPortal[] = [];
  for (const line of snapWalls(LINES, 0.4 * PX_PER_M)) {
    const half = line.t / 2;
    const rect = (a: number, b: number): AlumniRect => line.dir === "x" ? px(a, b, line.at - half, line.at + half) : px(line.at - half, line.at + half, a, b);
    const solid = (a: number, b: number): void => {
      if (b - a < 1) return;
      const r = rect(a, b);
      walls.push({ ...r, zone: zoneOf(r) });
    };
    // Run past each end so corners close, but stop just inside whatever wall it meets.
    const pad = (meet?: number): number => (meet ?? line.t) / 2 - 0.2;
    let at = line.from - pad(line.meetFrom);
    for (const o of [...(line.openings ?? [])].sort((p, q) => p.a - q.a)) {
      solid(at, o.a);
      at = o.b;
      const r = rect(o.a, o.b);
      if (o.kind === "window") windows.push({ ...r, sill: SILL, head: o.head ?? HEAD });
      else if (o.kind === "pass") passes.push({ ...r, sill: 1.0, head: line.dir === "y" ? 2.68 : 2.35 });
      else if (o.kind === "door") closedDoors.push({ ...r, head: DOOR_H, kind: o.door, label: o.label });
      else if (o.kind === "exit") portals.push(portal(line, o, r));
      else if (line.t === THIN || (o.b - o.a) < 80) openDoors.push({ ...r, head: DOOR_H, access: o.access }); // wider gaps are bay windows
    }
    solid(at, line.to + pad(line.meetTo));
  }
  const bayWindows = BAYS.flatMap(([y, front, x0, x1, head]) => {
    const pts = [[u(y), w(x0)], [u(front), w(x0 + 30)], [u(front), w(x1 - 30)], [u(y), w(x1)]] as const;
    return [0, 1, 2].map((i) => ({ a: pts[i]!, b: pts[i + 1]!, sill: SILL, head }));
  });
  return {
    grid: 59,
    wallHeight: WALL_H,
    zones: ZONES,
    bayFloors: BAYS.slice(0, 2).map(([y, front, x0, x1]) => px(x0, x1, Math.min(y, front), Math.max(y, front))),
    rooms: [px(1480, 1822, 150, 290), px(1480, 1822, 650, 792), px(1565, 1735, 110, 150), px(1565, 1735, 792, 830), px(1275, 1480, 38, 225), px(372, 592, 85, 232)],
    walls, windows, bayWindows, passes, openDoors, closedDoors, portals,
    features: {
      boothIsland: px(705, 1000, 390, 553),
      servery: px(1046, 1169, 391, 552),
      loungeHearth: px(336, 364, 405, 530),
      westBench: px(380, 410, 420, 530),
      bambooWall: px(705, 709, 390, 553),
      platform: px(30, 364, 156, 242), // the Kirkland end of the lounge sits higher
      ramp: px(32, 72, 242, 325),
    },
  };
}

export const ALUMNI_INTERIOR_PLAN: AlumniInteriorPlan = assemble();
