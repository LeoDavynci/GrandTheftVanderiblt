import { gridSeat, type FurnitureSeat } from "../props/furnitureSeats";
import { ALUMNI_FLOORS, type AlumniUpperId } from "../../shared/alumniFloorsPlan";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";
import { emptyMesh, type MeshData, tri, vert } from "./buildingGeometry";
import { addCylinder } from "./buildingParts";
import { addElevator, type ElevatorStopMeshes } from "./elevatorPart";
import { uwAngledSpan, uwBox, type InteriorElevator, type InteriorStorey } from "./interiorParts";

// Alumni Hall above and below level 1: floor shells from the plans, the stairs and the elevator doors.

const A = CONFIG.alumniInterior;
const L = A.levels;
export type AlumniLevel = keyof typeof L;
type Span = readonly [number, number];
export interface UwRect { u: Span; w: Span }

const color = (name: keyof typeof A.tones, shade = 1): number[] => {
  const c = A.tones[name];
  return [c[0] * shade, c[1] * shade, c[2] * shade, 1];
};

/** What is left of r after cutting the holes out of it. */
export function rectMinus(r: UwRect, holes: readonly UwRect[]): UwRect[] {
  let parts: UwRect[] = [r];
  for (const h of holes) {
    parts = parts.flatMap((p) => {
      const u0 = Math.max(p.u[0], h.u[0]), u1 = Math.min(p.u[1], h.u[1]);
      const w0 = Math.max(p.w[0], h.w[0]), w1 = Math.min(p.w[1], h.w[1]);
      if (u0 >= u1 || w0 >= w1) return [p];
      const out: UwRect[] = [
        { u: [p.u[0], u0], w: p.w }, { u: [u1, p.u[1]], w: p.w },
        { u: [u0, u1], w: [p.w[0], w0] }, { u: [u0, u1], w: [w1, p.w[1]] },
      ];
      return out.filter((q) => q.u[1] - q.u[0] > 0.02 && q.w[1] - q.w[0] > 0.02);
    });
  }
  return parts;
}

type Stair = (typeof A.stairs)[number];

const span = (a: number, b: number): Span => [Math.min(a, b), Math.max(a, b)];
/** Grid rect from a span along the stair's run axis and a span across it. */
const stairRect = (s: Pick<Stair, "axis">, along: Span, across: Span): UwRect => (s.axis === "u" ? { u: along, w: across } : { u: across, w: along });
/** The slab opening above a stair: its flights and its turning landing. */
export const stairWell = (s: Stair): UwRect => stairRect(s, span(s.entry, s.end), s.across);

/** Openings in the slab that is the floor of this level. */
export const holesAt = (level: AlumniLevel): UwRect[] =>
  A.stairs.filter((s) => (s.floors as readonly AlumniLevel[]).indexOf(level) > 0).map(stairWell);

/** Openings in plan walls of this level: anything a stair passes through. */
const wellsAt = (level: AlumniLevel): UwRect[] =>
  A.stairs.filter((s) => (s.floors as readonly AlumniLevel[]).includes(level)).map(stairWell);

/** Sloped walking surface, from the edge at (a0, y0) up to the edge at (a1, y1). */
export function ramp(m: MeshData, s: Pick<Stair, "axis">, a0: number, y0: number, a1: number, y1: number, across: Span, tint: number[] = [1, 1, 1, 1], grid: number = A.grid): void {
  const point = (a: number, c: number, y: number): [number, number, number] => {
    const [x, z] = gridPoint(grid, s.axis === "u" ? a : c, s.axis === "u" ? c : a);
    return [x, y, z];
  };
  const q = [point(a0, across[0], y0), point(a0, across[1], y0), point(a1, across[1], y1), point(a1, across[0], y1)];
  const p0 = q[0]!, p1 = q[1]!, p2 = q[2]!;
  const e = [0, 1, 2].map((i) => p1[i]! - p0[i]!), f = [0, 1, 2].map((i) => p2[i]! - p0[i]!);
  const n: [number, number, number] = [e[1]! * f[2]! - e[2]! * f[1]!, e[2]! * f[0]! - e[0]! * f[2]!, e[0]! * f[1]! - e[1]! * f[0]!];
  const len = Math.hypot(...n) * (n[1] < 0 ? -1 : 1);
  const up: [number, number, number] = [n[0] / len, n[1] / len, n[2] / len];
  const ids = q.map((p) => vert(m, p, up, [0, 0], tint));
  tri(m, ids[0]!, ids[1]!, ids[2]!, up);
  tri(m, ids[0]!, ids[2]!, ids[3]!, up);
}

/** One flight: the invisible ramp the player walks on and the stone treads under it. */
function flight(walk: MeshData, detail: MeshData, s: Pick<Stair, "axis">, a0: number, y0: number, a1: number, y1: number, across: Span): void {
  ramp(walk, s, a0, y0, a1, y1, across);
  const n = Math.ceil((y1 - y0) / A.stairRiser);
  for (let i = 0; i < n; i++) {
    const r = stairRect(s, span(a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n), across);
    uwBox(detail, A.grid, r.u[0], r.u[1], r.w[0], r.w[1], y0 + ((y1 - y0) * i) / n - A.stairRiser / 2, (y1 - y0) / n + A.stairRiser / 2, color("stoneTile", i % 2 ? 0.9 : 1.02));
  }
}

type Guard = (r: UwRect, y: number, h: number) => void;

/** A straight bar whose underside runs from height y0 to y1 along the stair, `across` wide and `thick` tall. */
function slopedBar(m: MeshData, s: Pick<Stair, "axis">, a0: number, y0: number, a1: number, y1: number, across: Span, thick: number, tint: number[]): void {
  const point = (a: number, c: number, y: number): [number, number, number] => {
    const [x, z] = gridPoint(A.grid, s.axis === "u" ? a : c, s.axis === "u" ? c : a);
    return [x, y, z];
  };
  const ends = ([[a0, y0], [a1, y1]] as const).map(([a, y]) =>
    [point(a, across[0], y), point(a, across[1], y), point(a, across[1], y + thick), point(a, across[0], y + thick)]);
  const [p, q] = [ends[0]!, ends[1]!];
  const all = [...p, ...q];
  const centre = [0, 1, 2].map((i) => all.reduce((sum, v) => sum + v[i]!, 0) / all.length);
  const faces = [p, q, ...[0, 1, 2, 3].map((i) => [p[i]!, p[(i + 1) % 4]!, q[(i + 1) % 4]!, q[i]!])];
  for (const f of faces) {
    const e = [0, 1, 2].map((i) => f[1]![i]! - f[0]![i]!), g = [0, 1, 2].map((i) => f[2]![i]! - f[0]![i]!);
    const n = [e[1]! * g[2]! - e[2]! * g[1]!, e[2]! * g[0]! - e[0]! * g[2]!, e[0]! * g[1]! - e[1]! * g[0]!];
    const outward = n.reduce((sum, v, i) => sum + v * (f[0]![i]! - centre[i]!), 0) < 0 ? -1 : 1;
    const len = Math.hypot(...n) * outward;
    const normal: [number, number, number] = [n[0]! / len, n[1]! / len, n[2]! / len];
    const ids = f.map((v) => vert(m, v, normal, [0, 0], tint));
    tri(m, ids[0]!, ids[1]!, ids[2]!, normal);
    tri(m, ids[0]!, ids[2]!, ids[3]!, normal);
  }
}

/** Railing climbing with a flight: one straight handrail on upright posts, along its inner edge. */
function slopeRail(solid: MeshData, guards: UwRect[], s: Pick<Stair, "axis">, a0: number, y0: number, a1: number, y1: number, edge: Span): void {
  guards.push(stairRect(s, span(a0, a1), edge));
  slopedBar(solid, s, a0, y0 + A.halfWall - 0.07, a1, y1 + A.halfWall - 0.07, edge, 0.07, color("bronze"));
  const n = Math.max(1, Math.round(Math.abs(a1 - a0) / A.postSpacing));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, at = a0 + (a1 - a0) * t;
    const r = stairRect(s, [at - 0.02, at + 0.02], edge);
    uwBox(solid, A.grid, r.u[0], r.u[1], r.w[0], r.w[1], y0 + (y1 - y0) * t - A.stairRiser / 2, A.halfWall + A.stairRiser / 2 - 0.07, color("iron"));
  }
}

/** Three flights around an open well: up the high side of the width, across the far end, back on the low side. */
function uStair(walk: MeshData, detail: MeshData, solid: MeshData, guard: Guard, guards: UwRect[], s: Extract<Stair, { flight: number }>): void {
  const floors = s.floors as readonly AlumniLevel[];
  const first: Span = [s.across[1] - s.flight, s.across[1]], last: Span = [s.across[0], s.across[0] + s.flight];
  const side = Math.abs(s.turn - s.entry), back = first[0] - last[1];
  const cross = { axis: s.axis === "u" ? "w" : "u" } as const;
  const inward = Math.sign(s.entry - s.turn) * 0.08;
  for (let i = 0; i + 1 < floors.length; i++) {
    const lo = L[floors[i]!], hi = L[floors[i + 1]!];
    const climb = ((hi - lo) * side) / (2 * side + back);
    flight(walk, detail, s, s.entry, lo, s.turn, lo + climb, first);
    flight(walk, detail, cross, first[0], lo + climb, last[1], hi - climb, span(s.turn, s.end));
    flight(walk, detail, s, s.turn, hi - climb, s.entry, hi, last);
    slopeRail(solid, guards, s, s.entry, lo, s.turn, lo + climb, [first[0], first[0] + 0.08]);
    slopeRail(solid, guards, cross, first[0], lo + climb, last[1], hi - climb, span(s.turn, s.turn + inward));
    slopeRail(solid, guards, s, s.turn, hi - climb, s.entry, hi, [last[1] - 0.08, last[1]]);
    for (const [across, y] of [[first, lo + climb], [last, hi - climb]] as const) {
      const r = stairRect(s, span(s.turn, s.end), across);
      uwBox(solid, A.grid, r.u[0], r.u[1], r.w[0], r.w[1], y - 0.15, 0.15, color("stoneTile", 0.95));
    }
  }
  // Half walls round the openings on the three sides nobody enters from, and across the top of the unused flight.
  const away = Math.sign(s.end - s.entry);
  for (const level of floors.slice(1)) {
    for (const c of [s.across[0] - 0.04, s.across[1] + 0.04]) guard(stairRect(s, span(s.entry, s.end), [c - 0.04, c + 0.04]), L[level], A.halfWall);
    guard(stairRect(s, span(s.end, s.end + away * 0.08), s.across), L[level], A.halfWall);
  }
  guard(stairRect(s, span(s.entry - 0.04, s.entry + 0.04), first), L[floors[floors.length - 1]!], A.halfWall);
  // And across the well between the up and down flights, on every landing.
  for (const level of floors.slice(1)) guard(stairRect(s, span(s.entry - 0.04, s.entry + 0.04), [last[1], first[0]]), L[level], A.halfWall);
}

/** Stair flights, landings and guards: the two main stairs wind round three sides, the tower stairs are straight. */
export function buildStairs(walk: MeshData, detail: MeshData, solid: MeshData): UwRect[] {
  const guards: UwRect[] = [];
  const guard: Guard = (r, y, h) => {
    guards.push(r);
    // Open railing: a cap and slim posts, close enough that nobody slips between them.
    const alongU = r.u[1] - r.u[0] > r.w[1] - r.w[0];
    const [from, to] = alongU ? r.u : r.w;
    uwBox(solid, A.grid, r.u[0], r.u[1], r.w[0], r.w[1], y + h - 0.07, 0.07, color("bronze"));
    const n = Math.max(1, Math.round((to - from) / A.postSpacing));
    for (let i = 0; i < n; i++) {
      const at = from + ((to - from) * (i + 0.5)) / n;
      const post: Span = [at - 0.02, at + 0.02];
      const [u, w] = alongU ? [post, r.w] : [r.u, post];
      uwBox(solid, A.grid, u[0], u[1], w[0], w[1], y, h - 0.07, color("iron"));
    }
  };
  for (const s of A.stairs) {
    if ("flight" in s) uStair(walk, detail, solid, guard, guards, s);
    else flight(walk, detail, s, s.entry, L[s.floors[0]!], s.end, L[s.floors[1]!], s.across);
  }
  return guards;
}

const boundsOf = (rects: readonly UwRect[]): UwRect => ({
  u: [Math.min(...rects.map((r) => r.u[0])), Math.max(...rects.map((r) => r.u[1]))],
  w: [Math.min(...rects.map((r) => r.w[0])), Math.max(...rects.map((r) => r.w[1]))],
});

/** Everything on a floor that stops the player: walls, windows and shut doors, with the stair wells cut out. */
export function floorWalls(level: AlumniUpperId): UwRect[] {
  const p = ALUMNI_FLOORS[level];
  const wells = wellsAt(level);
  return [...p.walls, ...p.windows, ...p.doors].flatMap((r) => rectMinus(r, wells));
}

/** Tiered seat rows of lecture room 201, curved around the podium. */
function lectureRows(detail: MeshData, y: number, seats: FurnitureSeat[]): void {
  const { u, w, radii, sweep, pitch } = A.lecture;
  for (const r of radii) {
    const n = Math.floor((r * 2 * sweep) / pitch);
    for (let i = 0; i <= n; i++) {
      const a = -sweep + (2 * sweep * i) / n;
      const su = u + Math.sin(a) * r, sw = w - Math.cos(a) * r;
      seats.push(gridSeat(A.grid, su, sw, y, 0, 1, CONFIG.furniture.streetBenchHeight));
      uwBox(detail, A.grid, su - 0.25, su + 0.25, sw - 0.25, sw + 0.25, y + 0.4, 0.08, color("officeChair"));
      uwBox(detail, A.grid, su - 0.25, su + 0.25, sw - 0.3, sw - 0.22, y + 0.48, 0.4, color("officeChair"));
    }
  }
}

/** Level 2 as the owner's walkthrough shows it: chandeliers and fireplaces in hall 202, a lectern in each big room. */
function secondFloorFittings(solid: MeshData, detail: MeshData, glow: MeshData, y: number, ceiling: number): void {
  const box = (m: MeshData, u: number, w: number, du: number, dw: number, base: number, h: number, c: number[]): void =>
    uwBox(m, A.grid, u - du / 2, u + du / 2, w - dw / 2, w + dw / 2, base, h, c);
  const { u, chandeliers, fireplaces, lecterns } = A.second;
  for (const w of chandeliers) {
    const [x, z] = gridPoint(A.grid, u, w);
    const hang = y + ceiling - 0.9;
    addCylinder(detail, x, hang, z, 0.7, 0.08, 14, color("iron"));
    addCylinder(detail, x, hang, z, 0.03, 0.9, 6, color("iron"));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addCylinder(glow, x + Math.cos(a) * 0.7, hang + 0.08, z + Math.sin(a) * 0.7, 0.07, 0.22, 6, [...A.glow.candle, 1]);
    }
  }
  for (const w of fireplaces) {
    box(solid, u, w, 2.2, 0.4, y, 1.5, color("limestone"));
    box(detail, u, w, 1.1, 0.44, y + 0.1, 0.9, color("firebox"));
  }
  for (const [lu, lw] of lecterns) box(solid, lu, lw, 0.6, 0.5, y, 1.15, color("oakTrim"));
}

/** Basement and levels 2 to 4, one mesh set per floor so collisions only test nearby geometry. */
export function buildStoreys(): InteriorStorey[] {
  return A.storeys.map(({ id, height, floor, lights }) => {
    const level = L[id];
    // Walls run up to the slab above, so no slot opens between storeys.
    const next = ({ B: "1", "2": "3", "3": "4", "4": undefined } as const)[id];
    const top = next ? L[next] - level - (next === "1" ? A.slabPad : A.storeySlab) : height;
    const plan = ALUMNI_FLOORS[id];
    const solid = emptyMesh(), detail = emptyMesh(), glow = emptyMesh(), glass = emptyMesh();
    const box = (m: MeshData, r: UwRect, y: number, h: number, c: number[]): void => uwBox(m, A.grid, r.u[0], r.u[1], r.w[0], r.w[1], y, h, c);
    const all = boundsOf([...plan.walls, ...plan.bays.map(({ a, b }): UwRect => ({ u: [Math.min(a[0], b[0]), Math.max(a[0], b[0])], w: [Math.min(a[1], b[1]), Math.max(a[1], b[1])] }))]);
    for (const r of rectMinus(all, holesAt(id))) box(solid, r, level - A.storeySlab, A.storeySlab, color(floor));
    const above = A.stairs.filter((s) => { const f = s.floors as readonly AlumniLevel[]; const i = f.indexOf(id); return i >= 0 && i + 1 < f.length; }).map(stairWell);
    for (const r of rectMinus(all, above)) box(solid, r, level + height, 0.04, color("ceilingTile"));

    const wells = wellsAt(id);
    for (const wall of plan.walls) {
      const base = wall.panel ? Math.min(A.second.panelHeight, height) : 0;
      for (const r of rectMinus(wall, wells)) {
        if (base) box(solid, r, level, base, color("oakPanel"));
        box(solid, r, level + base, top - base, color("plaster"));
      }
    }
    const tall = id === "2" ? A.second : A.window;
    const sill = tall.sill, head = Math.min(tall.head, height - 0.2);
    const pane = [...CONFIG.ebiInterior.glassDiffuse, 1];
    const thin = (s: Span): Span => [(s[0] + s[1]) / 2 - 0.03, (s[0] + s[1]) / 2 + 0.03];
    for (const r of plan.windows) {
      const alongU = r.u[1] - r.u[0] > r.w[1] - r.w[0];
      box(solid, r, level, sill, color("plaster"));
      box(solid, r, level + head, top - head, color("plaster"));
      box(glass, alongU ? { u: r.u, w: thin(r.w) } : { u: thin(r.u), w: r.w }, level + sill, head - sill, pane);
      box(solid, alongU ? { u: thin(r.u), w: r.w } : { u: r.u, w: thin(r.w) }, level + sill, head - sill, color("limestone"));
    }
    for (const { a, b } of plan.bays) {
      uwAngledSpan(solid, A.grid, a, b, 0.2, level, sill, color("oakPanel"));
      uwAngledSpan(solid, A.grid, a, b, 0.2, level + head, top - head, color("plaster"));
      uwAngledSpan(glass, A.grid, a, b, 0.06, level + sill, head - sill, pane);
      for (const t of [0, 0.5, 1]) uwAngledSpan(solid, A.grid, [a[0] + (b[0] - a[0]) * t * 0.98, a[1] + (b[1] - a[1]) * t * 0.98], [a[0] + (b[0] - a[0]) * (t * 0.98 + 0.02), a[1] + (b[1] - a[1]) * (t * 0.98 + 0.02)], 0.1, level + sill, head - sill, color("limestone"));
    }
    for (const r of plan.doors) {
      // Steel doors are the elevators, drawn by their own component.
      if (!r.steel) box(solid, r, level, A.window.doorHead, color("oakPanel", 1.08));
      box(solid, r, level + A.window.doorHead, top - A.window.doorHead, color("plaster"));
    }
    for (const r of plan.lintels) {
      const from = r.bay ? head : A.window.doorHead; // a bay opens as high as its windows
      box(solid, r, level + from, top - from, color("plaster"));
    }

    const seats: FurnitureSeat[] = [];
    if (id === "2") {
      lectureRows(detail, level, seats);
      secondFloorFittings(solid, detail, glow, level, height);
    }
    const points = lights.map(([u, w]) => {
      const [x, z] = gridPoint(A.grid, u!, w!);
      box(glow, { u: [u! - 0.3, u! + 0.3], w: [w! - 0.3, w! + 0.3] }, level + height - 0.03, 0.02, [...A.glow.panel, 1]);
      return { x, y: A.elevation + level + height - 0.5, z, range: A.storeyLight.range, intensity: A.storeyLight.intensity };
    });
    return { id, solid, detail, glow, glass, lights: points, seats };
  });
}

/** Elevator stops on every floor the cars reach: the shared component plus where E works and where you step out. */
export function buildElevators(meshes: Record<string, ElevatorStopMeshes>): InteriorElevator[] {
  return A.elevators.flatMap((car) => A.elevatorFloors.map((floor) => {
    const [x, z] = gridPoint(A.grid, car.u, car.w);
    const [nx, nz] = gridPoint(A.grid, car.normal[0], car.normal[1]);
    const y = L[floor];
    // The door plane sits in the wall, a little behind the point the player stands at.
    const leaves = addElevator(meshes[floor]!, A.grid, car.u - car.normal[0] * 0.08, car.w, y, A.elevatorWidth);
    return {
      building: A.buildingId, name: `Elevator (floor ${floor})`, car: car.id, floor, leaves, yaw: (A.grid * Math.PI) / 180,
      x, y: A.elevation + y, z, nx, nz, width: A.elevatorWidth, height: 2.3,
      arrive: { x: x + nx * car.step, y: A.elevation + y, z: z + nz * car.step, yaw: Math.atan2(nx, nz) },
    };
  }));
}
