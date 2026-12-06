// Pure helpers for things that cross the sky (bird flocks, helicopters, planes). Units are meters and seconds, +x east, +z north.
export interface Crossing { sx: number; sz: number; dx: number; dz: number; len: number } // start, unit heading, total length

/** A straight pass that comes in from a random side and goes out the other, missing the center by up to half the radius. */
export function crossing(rng: () => number, cx: number, cz: number, radius: number): Crossing {
  const h = rng() * Math.PI * 2, dx = Math.cos(h), dz = Math.sin(h), lateral = (rng() - 0.5) * radius;
  return { sx: cx - dx * radius - dz * lateral, sz: cz - dz * radius + dx * lateral, dx, dz, len: radius * 2 };
}

/** Where a pass is after `s` meters of travel. */
export const along = (c: Crossing, s: number): { x: number; z: number } => ({ x: c.sx + c.dx * s, z: c.sz + c.dz * s });

/** Yaw (0 faces +z, positive turns toward +x) for a heading. */
export const headingYaw = (dx: number, dz: number): number => Math.atan2(dx, dz);

export const between = (rng: () => number, r: readonly [number, number]): number => r[0] + (r[1] - r[0]) * rng();

/** 0..1 loudness for something `dist` meters away, full inside near and silent past far. */
export function earshot(dist: number, near: number, far: number): number {
  const t = Math.min(1, Math.max(0, (dist - near) / (far - near)));
  return 1 - t * t * (3 - 2 * t);
}

/** Offsets for bird i of n in a loose V behind a leader, spread meters apart. Returns [along-track back, sideways]. */
export function vFormation(i: number, spread: number): [number, number] {
  if (i === 0) return [0, 0];
  const rank = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
  return [rank * spread * 0.8, side * rank * spread];
}
