// Pure helpers for the solo modes (speedrun and scavenger hunt).
export interface Pt { x: number; z: number }

/** m:ss.t, for a run clock. */
export function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(1).padStart(4, "0")}`;
}

/** Greedy nearest-neighbour visiting order from `start`. Returns indices into `points`. */
export function routeOrder(start: Pt, points: readonly Pt[]): number[] {
  const left = points.map((_, i) => i);
  const out: number[] = [];
  let cur = start;
  while (left.length) {
    let bi = 0, bd = Infinity;
    left.forEach((pi, k) => {
      const d = Math.hypot(points[pi]!.x - cur.x, points[pi]!.z - cur.z);
      if (d < bd) { bd = d; bi = k; }
    });
    const [pi] = left.splice(bi, 1);
    out.push(pi!);
    cur = points[pi!]!;
  }
  return out;
}

const DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

/** Compass label from `from` to `to`. +z is north, +x is east. */
export function compass(from: Pt, to: Pt): string {
  const deg = (Math.atan2(to.x - from.x, to.z - from.z) * 180) / Math.PI;
  return DIRS[Math.round((((deg % 360) + 360) % 360) / 45) % 8]!;
}

/** Index of the point closest to `from`, or -1 when empty. */
export function nearestIndex(from: Pt, points: readonly Pt[]): number {
  let bi = -1, bd = Infinity;
  points.forEach((p, i) => {
    const d = Math.hypot(p.x - from.x, p.z - from.z);
    if (d < bd) { bd = d; bi = i; }
  });
  return bi;
}
