import type { Fence, FeatureWindow, FittedDoor, RoofTone, Slab, SlabTone, Volume } from "./buildingSpecs";

// Shared pieces for the Branscomb Quad fits (Lupton, Vaughn House, Scales, Stapleton, Market), modelled as they stood before the
// 2025 demolition. References: data/reference/branscomb-web/QUAD-NOTES.md. All helpers are pure and return Massing parts in the
// quad grid: +u = bearing 59 (NE), +w = bearing 149 (SE). Heights are meters above the massing base.

export const BRANSCOMB_GRID = 59;
/** Wall kinds (src/world/facade.ts): dorm rooms with one white-framed window each, blank brick, breeze block, plant louvres. */
export const BRICK = "brick_branscomb", PLAIN = "brick_branscomb_plain", BREEZE = "breeze_branscomb", LOUVER = "louver_branscomb";
/** Brown-red roof membrane seen in the 2017 and 2022 top-downs; penthouse and plant roofs read dark grey. */
export const ROOF: RoofTone = "recBrown", PENTHOUSE_ROOF: RoofTone = "slate";
/** Storey height: Lupton eave 21.4 m over seven floors. Rooms about 4 m wide give one window per bay. */
export const FLOOR = 3.05, ROOM = 4;

type Span = [number, number];
type UW = [number, number];

/** Brick volume with the dorm window tile, flat brown roof. */
export function dormBlock(u: Span, w: Span, eave: number, o: Partial<Volume> = {}): Volume {
  return { u, w, eave, roof: "flat", roofColor: ROOF, facade: BRICK, bayWidth: ROOM, floors: Math.max(1, Math.round(eave / FLOOR)), bands: [], ...o };
}

/** Blank brick volume (stair towers, penthouses, plant rooms); fitted windows only. */
export function plainBlock(u: Span, w: Span, eave: number, o: Partial<Volume> = {}): Volume {
  return { u, w, eave, roof: "flat", roofColor: ROOF, facade: PLAIN, bands: [], ...o };
}

/** Thin white projecting eave slab round a rectangle: a frame of four slabs so the brown membrane still shows inside. over is the
 * overhang past the wall (estimate 0.5 to 1.0 m from the photos), lip how far it reaches in over the roof. */
export function eaveSlab(u: Span, w: Span, y: number, over = 0.6, h = 0.22, lip = 0.5, o: EaveOptions = {}): Slab[] {
  const [u0, u1] = [u[0] - over, u[1] + over], [w0, w1] = [w[0] - over, w[1] + over], d = over + lip;
  const open = new Set(o.open ?? []), gaps = o.gaps ?? {};
  // An open side meets another roof at the same level: it gets no strip, and the two sides beside it run on over that roof's lip.
  const wa = open.has("w0") ? w[0] - lip : w0 + d, wb = open.has("w1") ? w[1] + lip : w1 - d;
  const sides: [EaveSide, Span, Span, "u" | "w"][] = [
    ["w0", [u0, u1], [w0, w0 + d], "u"], ["w1", [u0, u1], [w1 - d, w1], "u"],
    ["u0", [u0, u0 + d], [wa, wb], "w"], ["u1", [u1 - d, u1], [wa, wb], "w"],
  ];
  return sides.filter(([side]) => !open.has(side)).flatMap(([side, su, sw, along]) =>
    spanMinus(along === "u" ? su : sw, gaps[side] ?? []).map((s): Slab =>
      ({ u: along === "u" ? s : su, w: along === "u" ? sw : s, y0: y, h, tone: "white" })));
}

/** Sides of an eave frame: u0 is the -u side, w1 the +w side. */
export type EaveSide = "u0" | "u1" | "w0" | "w1";
/** open: sides joined flush to a roof at the same eave (no strip there); gaps: stretches cut out of a side, along it, where a bay with its
 * own open frame meets it, so one continuous eave steps round the outline. */
export interface EaveOptions { open?: EaveSide[]; gaps?: Partial<Record<EaveSide, Span[]>> }

/** A span with the given stretches removed (pieces shorter than 1 cm dropped). */
function spanMinus(s: Span, cuts: Span[]): Span[] {
  let out: Span[] = [s];
  for (const [c0, c1] of cuts) out = out.flatMap(([a, b]): Span[] => [[a, Math.min(b, c0)], [Math.max(a, c1), b]]);
  return out.filter(([a, b]) => b - a > 0.01);
}

/** White open roof railing round a rectangle, inset from the eave edge. Ornament panels every few meters (photos 009, 036). */
export function roofRail(u: Span, w: Span, y: number, inset = 0.25, height = 1.0): Fence {
  const [u0, u1] = [u[0] + inset, u[1] - inset], [w0, w1] = [w[0] + inset, w[1] - inset];
  return { points: [[u0, w0], [u1, w0], [u1, w1], [u0, w1], [u0, w0]], y, height, pitch: 0.2, tone: "white", ornament: 4.5 };
}

/** Level white railing or balustrade along a polyline at height y. */
export function railing(points: UW[], y: number | number[], height = 1.0, ornament?: number): Fence {
  return { points, y, height, pitch: 0.16, tone: "white", ornament };
}

/** Black iron picket fence following the ground (Vanderbilt Pl side). About 1.5 m tall. */
export function blackFence(points: UW[], height = 1.5): Fence {
  return { points, height, pitch: 0.14, tone: "iron" };
}

/** White pierced block screen wall along u or w, with a white cap. thickness about 0.3 m, height about one storey. */
export function breezeScreen(u: Span, w: Span, height: number, cap = 0.2): Slab[] {
  return [
    { u, w, y0: -0.4, h: height + 0.4, facade: BREEZE }, // sunk a little so a sloping lawn never shows a gap
    { u: [u[0] - 0.08, u[1] + 0.08], w: [w[0] - 0.08, w[1] + 0.08], y0: height, h: cap, tone: "white" },
  ];
}

/** Slim white lattice post (the canopy and lounge pilasters): a breeze-textured pier. turn rotates it to a facet. */
export function latticePost(u: number, w: number, height: number, size: UW = [0.45, 0.45], turn = 0, y0 = 0): Slab {
  return { u: [u - size[0] / 2, u + size[0] / 2], w: [w - size[1] / 2, w + size[1] / 2], y0, h: height, facade: BREEZE, ...(turn ? { turn } : {}) };
}

/** Flat white canopy roof (porte-cochere, covered walkway) at height y on lattice posts. */
export function canopy(u: Span, w: Span, y: number, posts: UW[], thickness = 0.3): Slab[] {
  return [
    { u, w, y0: y, h: thickness, tone: "white" },
    ...posts.map(([pu, pw]) => latticePost(pu, pw, y)),
  ];
}

/** Quad-side covered walkway (009, 036): a thin flat white roof on slim square white posts along a polyline, posts on the outer edge
 * (side +1 is the right of the direction of travel in the grid: +w when running +u) about every 2.6 m, the inner edge on the wall. */
export function walkway(points: UW[], width: number, roofY: number, side: 1 | -1 = 1, spacing = 2.6, o: WalkwayOptions = {}): Slab[] {
  const out: Slab[] = [];
  points.slice(1).forEach((b, i) => {
    const a = points[i]!, du = b[0] - a[0], dw = b[1] - a[1], length = Math.hypot(du, dw);
    const [tu, tw] = [du / length, dw / length], [nu, nw] = [-tw * side, tu * side];
    const off = width / 2 - 0.15;
    const edge = (t: number): UW => [a[0] + du * t + nu * off, a[1] + dw * t + nw * off];
    const n = Math.max(1, Math.round(length / spacing));
    for (let j = i === 0 ? 0 : 1; j <= n; j++) {
      const [pu, pw] = edge(j / n);
      out.push({ u: [pu - 0.09, pu + 0.09], w: [pw - 0.09, pw + 0.09], y0: 0, h: roofY, tone: "white", foundation: true });
    }
  });
  // flush: pull the two end points in by half the width, since each roof slab runs half the width past its points (for corner joins);
  // then a run ends exactly at its end points and meets the next run (another height) without overlapping it.
  const roof = o.flush ? flushEnds(points, width / 2) : points;
  out.push(...polylineSlabs(roof, width, 0.18, { y0: roofY, tone: "white" }));
  // top: a membrane over the white slab, inset so a thin white edge shows round it (Vaughn's walk in the top-downs)
  if (o.top) out.push(...polylineSlabs(roof, width - 0.2, 0.03, { y0: roofY + 0.18, tone: o.top }));
  return out;
}

/** flush: the roof ends exactly at the first and last point. top: a membrane tone over the white roof slab. */
export interface WalkwayOptions { flush?: boolean; top?: SlabTone }

/** A polyline with its two end points pulled in along their segments by d. */
function flushEnds(points: UW[], d: number): UW[] {
  const pull = (a: UW, b: UW): UW => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l];
  };
  const n = points.length;
  return points.map((p, i) => i === 0 ? pull(p, points[1]!) : i === n - 1 ? pull(p, points[n - 2]!) : p);
}

/** Points on a circular arc in the grid: centre (u, w), radius, angles in degrees measured from -w toward +u (0 = straight -w). */
export function arcPoints(center: UW, radius: number, from: number, to: number, segments: number): UW[] {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const a = (from + (to - from) * i / segments) * Math.PI / 180;
    return [center[0] + radius * Math.sin(a), center[1] - radius * Math.cos(a)];
  });
}

/** A run of straight slab segments along a polyline (curved terrace walls, bay fascias), each turned to its chord. */
export function polylineSlabs(points: UW[], thickness: number, h: number, base: Omit<Slab, "u" | "w" | "h" | "turn">): Slab[] {
  return points.slice(1).map((b, i): Slab => {
    const a = points[i]!, du = b[0] - a[0], dw = b[1] - a[1], length = Math.hypot(du, dw);
    const cu = (a[0] + b[0]) / 2, cw = (a[1] + b[1]) / 2;
    return { ...base, u: [cu - length / 2 - thickness / 2, cu + length / 2 + thickness / 2], w: [cw - thickness / 2, cw + thickness / 2], h,
      turn: Math.atan2(dw, du) * 180 / Math.PI };
  });
}

/** Outward facing angle (degrees, for FeatureWindow.turn with axis w, flip) of the chord a to b of an arc bulging toward -w. */
export function chordTurn(a: UW, b: UW): number {
  return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
}

/** Narrow full-height stair glass strip: one framed light per storey stacked into a strip. axis and flip pick the face. */
export function glassStrip(u: number, w: number, axis: "u" | "w", flip: boolean, from: number, floors: number, width = 1.0): FeatureWindow[] {
  return Array.from({ length: floors }, (_, i): FeatureWindow => ({
    u, w, axis, flip, y: from + i * FLOOR, width, height: FLOOR - 0.08, columns: 1, trimTone: "white", depth: 0.12,
  }));
}

/** Big multi-light window with a white frame (lounge bays, Market dining room). */
export function bigWindow(u: number, w: number, axis: "u" | "w", flip: boolean, y: number, width: number, height: number, columns = 3, turn?: number): FeatureWindow {
  return { u, w, axis, flip, y, width, height, columns, transomFraction: 0.72, trimTone: "white", ...(turn === undefined ? {} : { turn }) };
}

/** Glazed aluminium double door. */
export function glazedDoor(name: string, u: number, w: number, axis: "u" | "w", flip: boolean, y = 0, width = 1.9, height = 2.4): FittedDoor {
  return { name, u, w, axis, flip, y, width, height, glazed: true };
}

/** Low planter or ledge with a pale cap. */
export function planter(u: Span, w: Span, h = 0.55, tone: SlabTone = "brick"): Slab {
  return { u, w, h, onGround: true, tone, cap: true, capTone: "white" };
}

// ---- Additions for the three low houses (Vaughn House, Scales, Stapleton). Same look as Lupton, nothing above changes. ----

/** Window rows of a low house: three storeys over the massing base (lidar eave 9.5 to 10.1 over the lowest ground, three rows of
 * room windows in Street View), sill and head as fractions of the storey from the dorm tile (CONFIG facadeStyles.window.branscomb). */
export function houseRows(eave: number, floors = 3): { y: number[]; height: number } {
  const storey = eave / floors;
  return { y: Array.from({ length: floors }, (_, i) => i * storey + storey * 0.28), height: storey * 0.56 };
}

/** One white-framed room window (about 1.2 m wide) with the meeting rail high up and a centre mullion (084, sv-lupton-nw), as a
 * fitted window for blank brick volumes. */
export function roomWindow(u: number, w: number, axis: "u" | "w", flip: boolean, y: number, height: number, width = 1.2): FeatureWindow {
  return { u, w, axis, flip, y, width, height, columns: 2, transomFraction: 0.64, trimTone: "white" };
}

/** The open white roof railing along an open polyline (roof edges broken by a raised bay). */
export function roofRailPath(points: UW[], y: number, height = 1.0): Fence {
  return { points, y, height, pitch: 0.2, tone: "white", ornament: 4.5 };
}

/** Garden or retaining wall run in steps: brick on the ground with a pale stone coping, one slab per step (each sits on the ground at
 * its centre, so a sloping run steps like the 24th Ave walls in sv-scales-ne-24th-ave). */
export function gardenWall(points: UW[], height: number, thickness = 0.4, tone: SlabTone = "brick"): Slab[] {
  return polylineSlabs(points, thickness, height, { onGround: true, tone, cap: true, capTone: "limestone" });
}

/** Square brick pier with a stone cap (ends and steps of the garden walls). */
export function pier(u: number, w: number, height: number, size = 0.6, tone: SlabTone = "brick"): Slab {
  return { u: [u - size / 2, u + size / 2], w: [w - size / 2, w + size / 2], h: height, onGround: true, tone, cap: true, capTone: "limestone" };
}

/** The garden wall brick: an existing warm brick tone near the house brick (brick_branscomb base 0.7, 0.39, 0.31), lighter than the
 * default slab brick, which reads dark maroon. */
export const WALL_BRICK: SlabTone = "calhounBrick";

/** Dark steel bollard, about 0.95 m (sv-stapleton-ne-24th-ave). */
export function bollard(u: number, w: number, height = 0.95): Slab {
  return { u: [u - 0.08, u + 0.08], w: [w - 0.08, w + 0.08], h: height, onGround: true, tone: "iron" };
}

/** Points along a straight run, every step meters, ends included. */
export function along(a: UW, b: UW, step: number): UW[] {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
  return Array.from({ length: n + 1 }, (_, i): UW => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
}
