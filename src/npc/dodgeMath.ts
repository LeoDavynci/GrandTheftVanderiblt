// Pure: is a fast player about to run someone over, and which way should that someone get out of the way? No Babylon imports so Vitest can run it.

export interface Approach {
  /** Seconds until the mover reaches this spot. */
  t: number;
  /** How far off the mover's line the spot is, meters (always positive). */
  lat: number;
  /** Unit direction that gets out of the line, away from the mover's path. */
  dx: number; dz: number;
}

/**
 * Pure: a mover at (px, pz) with velocity (vx, vz) is heading for a person at (sx, sz). Returns null unless the person is ahead of the mover,
 * no farther than ahead seconds of travel and no more than lat meters off the line. side picks which way to step when they are dead center.
 */
export function approach(px: number, pz: number, vx: number, vz: number, sx: number, sz: number, minSpeed: number, ahead: number, lat: number, side: 1 | -1): Approach | null {
  const speed = Math.hypot(vx, vz);
  if (speed < minSpeed) return null;
  const ux = vx / speed, uz = vz / speed, rx = sx - px, rz = sz - pz;
  const along = rx * ux + rz * uz;
  if (along < 0 || along > speed * ahead) return null;
  const off = rx * uz - rz * ux; // positive: to the mover's right (east of a northbound mover)
  if (Math.abs(off) > lat) return null;
  const sign = Math.abs(off) < 1e-3 ? side : off > 0 ? 1 : -1;
  return { t: along / speed, lat: Math.abs(off), dx: uz * sign, dz: -ux * sign };
}

/** Pure: is a walker being shoved: close, with the player moving at least minSpeed and closing in (the share of the player's heading that points at them above closing)? */
export function isBump(px: number, pz: number, vx: number, vz: number, sx: number, sz: number, reach: number, minSpeed: number, closing: number): boolean {
  const speed = Math.hypot(vx, vz), d = Math.hypot(sx - px, sz - pz);
  if (speed < minSpeed || d > reach) return false;
  if (d < 1e-6) return true;
  return ((sx - px) * vx + (sz - pz) * vz) / (d * speed) >= closing;
}

/** Pure: the heading (yaw, 0 north) that runs from (px, pz) away from the player, turned by the first offset that is open. open(yaw) says whether a step that way is walkable. Null when boxed in. */
export function fleeYaw(sx: number, sz: number, px: number, pz: number, turns: readonly number[], open: (yaw: number) => boolean): number | null {
  const away = Math.atan2(sx - px, sz - pz);
  for (const t of turns) if (open(away + t)) return away + t;
  return null;
}
