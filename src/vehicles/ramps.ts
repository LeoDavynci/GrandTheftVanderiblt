// Pure: the stunt ramps as a surface to drive on. Each rises from its foot along yaw (0 north, clockwise) and ends in a drop.
// Heights are above the ground under them, so a ramp follows the lawn it sits on.
import { CONFIG } from "../core/config";

export interface Ramp { x: number; z: number; yaw: number; length: number; width: number; height: number }

/** Height of one ramp's top above the ground at (x, z), or 0 when off it. */
export function rampHeight(r: Ramp, x: number, z: number): number {
  const dx = x - r.x, dz = z - r.z, s = Math.sin(r.yaw), c = Math.cos(r.yaw);
  const along = dx * s + dz * c, across = dx * c - dz * s;
  return along < 0 || along > r.length || Math.abs(across) > r.width / 2 ? 0 : r.height * along / r.length;
}

/** The ground with the ramps on it. */
export function rampedHeight(groundAt: (x: number, z: number) => number, ramps: readonly Ramp[] = CONFIG.ramps): (x: number, z: number) => number {
  return (x, z) => {
    let lift = 0;
    for (const r of ramps) lift = Math.max(lift, rampHeight(r, x, z));
    return groundAt(x, z) + lift;
  };
}

/**
 * What the ramps do to a body that moved from feet height prevFeet and is now at (x, feet, z): "none"; "lift" its feet to y; or
 * "block" it, because that face is too tall to drive up (the back or a high side).
 */
export function rampContact(ramps: readonly Ramp[], groundAt: (x: number, z: number) => number, x: number, z: number, feet: number, prevFeet: number): { kind: "none" } | { kind: "lift"; y: number } | { kind: "block" } {
  let lift = 0;
  for (const r of ramps) lift = Math.max(lift, rampHeight(r, x, z));
  if (lift <= 0) return { kind: "none" };
  const top = groundAt(x, z) + lift;
  if (top <= feet) return { kind: "none" };
  return top - prevFeet > CONFIG.airtime.rampStep ? { kind: "block" } : { kind: "lift", y: top };
}
