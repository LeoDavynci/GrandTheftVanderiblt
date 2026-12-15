// Pure waypoint helpers: arrival test, distance text, and where the edge arrow sits when the target is off screen. No DOM, no Babylon.

/** "340 m" up to 999 m, then "1.2 km". Distances round to 5 m under 100 m so the number does not flicker. */
export function formatDistance(m: number): string {
  if (m >= 1000) return `${+(m / 1000).toFixed(1)} km`;
  return `${m < 100 ? Math.round(m / 5) * 5 : Math.round(m)} m`;
}

/** The waypoint is reached when the player is within radiusM of it, or of the building it points at (footprintDist is 0 inside the footprint; pass Infinity when it is a bare spot). */
export const waypointReached = (distM: number, footprintDist: number, radiusM: number): boolean => distM <= radiusM || footprintDist <= radiusM;

/** The spot to stand to reach a door: the door pushed offsetM along its outward normal. */
export const entranceStand = (e: { x: number; z: number; nx: number; nz: number }, offsetM: number): { x: number; z: number } => {
  const n = Math.hypot(e.nx, e.nz) || 1;
  return { x: e.x + (e.nx / n) * offsetM, z: e.z + (e.nz / n) * offsetM };
};

export interface EdgeMark {
  /** Screen position of the indicator, in pixels. */
  x: number; y: number;
  /** Rotation in radians for an arrow drawn pointing up: 0 points up, positive turns clockwise. */
  angle: number;
  /** True when the target itself is inside the margin box, so a marker at its own position is shown instead of an edge arrow. */
  onScreen: boolean;
}

/** How far in from each screen side the edge arrow stays, in pixels. */
export interface Insets { left: number; top: number; right: number; bottom: number }

/**
 * Where to draw a waypoint marker for a w by h screen. (sx, sy) is the target projected to the screen in pixels and `behind` says it is behind the camera
 * (the projection is mirrored then). On screen inside the inset box the mark sits at the target; otherwise it is pushed from the screen center out to the
 * box along the line to the target, like GTA. A number insets every side the same.
 */
export function edgeMark(sx: number, sy: number, behind: boolean, w: number, h: number, inset: number | Insets): EdgeMark {
  const m = typeof inset === "number" ? { left: inset, top: inset, right: inset, bottom: inset } : inset;
  const cx = w / 2, cy = h / 2;
  let dx = sx - cx, dy = sy - cy;
  if (behind) { dx = -dx; dy = -dy; if (dx === 0 && dy === 0) dy = h; } // straight behind: point down, the quickest turn is ambiguous
  const reachX = dx >= 0 ? Math.max(1, w - m.right - cx) : Math.max(1, cx - m.left), reachY = dy >= 0 ? Math.max(1, h - m.bottom - cy) : Math.max(1, cy - m.top);
  const onScreen = !behind && Math.abs(dx) <= reachX && Math.abs(dy) <= reachY;
  const k = onScreen ? 1 : Math.min(reachX / Math.max(Math.abs(dx), 1e-6), reachY / Math.max(Math.abs(dy), 1e-6));
  return { x: cx + dx * k, y: cy + dy * k, angle: Math.atan2(dx, -dy), onScreen };
}
