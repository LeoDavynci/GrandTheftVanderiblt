// Pure: how long someone stays wary of the player after being shoved, and how they keep their distance. No Babylon imports so Vitest can run it.

/** How close the player has to come before a wary person reacts: the full range just after the shove, shrinking to nothing as the grudge runs out. */
export function grudgeRadius(remaining: number, total: number, range: number): number {
  return total <= 0 ? 0 : range * Math.min(1, Math.max(0, remaining / total));
}

/** Sideways push, in meters, for a person at (sx, sz) to give the player at (px, pz) a wide berth: berth at arm's length from the player, fading to nothing at radius. */
export function berthPush(sx: number, sz: number, px: number, pz: number, radius: number, berth: number, out: { x: number; z: number }): void {
  const dx = sx - px, dz = sz - pz, d = Math.hypot(dx, dz);
  if (d >= radius || d < 1e-6) { out.x = out.z = 0; return; }
  const k = berth * (1 - d / radius) / d;
  out.x = dx * k; out.z = dz * k;
}
