import type { FittedBeam, Pavement, Slab, SlabTone } from "./buildingSpecs";

// Steps whose edges are not parallel to the building grid: mitred corners, diagonals and fanned flights.
export type Point = [u: number, w: number];
export type Deck = Extract<Pavement, { foundation: true }>;

/** A wall or strip along a line between two points, centered on it. */
export function bar(a: Point, b: Point, width: number, y0: number, h: number, tone: SlabTone): Slab {
  const du = b[0] - a[0], dw = b[1] - a[1], half = Math.hypot(du, dw) / 2;
  const u = (a[0] + b[0]) / 2, w = (a[1] + b[1]) / 2;
  return { u: [u - half, u + half], w: [w - width / 2, w + width / 2], turn: Math.atan2(dw, du) * 180 / Math.PI, y0, h, tone };
}

/** Brick face for a slab, drawn with the same masonry as the building walls. It has no top of its own. */
export const masonry = { facade: "brick_student_center" } as const;

/** Walls along a polyline with a slightly wider cap. The wall runs from foot to top. */
export function wallLine(line: readonly Point[], width: number, foot: number, top: number, tone: SlabTone, cap: SlabTone): Slab[] {
  return line.slice(1).flatMap((b, i) => {
    const a = line[i]!;
    return [{ ...bar(a, b, width, foot, top - foot, tone), ...(tone === "alumniBrick" ? masonry : {}) }, bar(a, b, width + 0.05, top, 0.08, cap)];
  });
}

export interface Flight { treads: Deck[]; nosings: Slab[] }
/**
 * Treads below an upper floor. edge(k) is the front edge of tread k, where 0 is the edge of the upper floor, and has
 * the same number of points for every k. A darker strip marks each edge, so the steps read from above as they do in the photos.
 */
export function flight(edge: (k: number) => Point[], count: number, top: number, riser: number, tone: "patio" | "plaza" = "patio"): Flight {
  const treads: Deck[] = [], nosings: Slab[] = [];
  for (let k = 0; k <= count; k++) {
    const front = edge(k), y = top - k * riser;
    if (k) treads.push({ foundation: true, y, tone, points: [...edge(k - 1), ...[...front].reverse()] });
    for (const [i, a] of front.slice(0, -1).entries()) nosings.push(bar(a, front[i + 1]!, 0.07, y - 0.05, 0.06, "libraryAggregate"));
  }
  return { treads, nosings };
}

/** A sloped pipe rail over a flight, with a post at each end and one for every 1.4 m between. y is the floor under each point. */
export function handrail(points: readonly Point[], y: number | readonly number[]): FittedBeam[] {
  const floor = (i: number): number => typeof y === "number" ? y : y[i] ?? 0;
  const beam = (from: FittedBeam["from"], to: FittedBeam["to"]): FittedBeam => ({ from, to, width: 0.055, depth: 0.055, tone: "iron" });
  return points.slice(1).flatMap((b, i) => {
    const a = points[i]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.4));
    const at = (t: number, up: number): FittedBeam["from"] =>
      [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, floor(i) + (floor(i + 1) - floor(i)) * t + up];
    return [beam(at(0, 0.92), at(1, 0.92)), ...Array.from({ length: n + 1 }, (_, k) => beam(at(k / n, -0.1), at(k / n, 0.92)))];
  });
}
