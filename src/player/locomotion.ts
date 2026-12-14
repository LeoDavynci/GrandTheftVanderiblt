// Pure: how the feet move. On the ground speeding up, stopping and turning around each have their own rate, so a start is quick,
// a stop is quicker and a reversal is instant. Units: meters and seconds.
import { CONFIG } from "../core/config";

const L = CONFIG.locomotion;

export interface Vel { x: number; z: number }

/** Move a velocity toward a target by at most maxDelta, in a straight line (no axis runs ahead of the other). */
export function approachVel(v: Vel, tx: number, tz: number, maxDelta: number): Vel {
  const dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz);
  if (d <= maxDelta || d === 0) return { x: tx, z: tz };
  return { x: v.x + (dx / d) * maxDelta, z: v.z + (dz / d) * maxDelta };
}

/** One step on the ground toward dir (length up to 1) at `speed`. No input stops; input against the motion turns around. */
export function groundStep(v: Vel, dir: Vel, speed: number, dt: number): Vel {
  const tx = dir.x * speed, tz = dir.z * speed, len = Math.hypot(dir.x, dir.z);
  const rate = len === 0 ? L.groundDecel : v.x * dir.x + v.z * dir.z < 0 ? L.turnAccel
    : Math.hypot(v.x, v.z) > speed * len + 1e-6 ? L.groundDecel : L.groundAccel; // slowing from a sprint to a run brakes
  return approachVel(v, tx, tz, rate * dt);
}

/** The pace for the keys held: sprint beats the walk toggle, and charging a jump is a walk. */
export function paceSpeed(sprint: boolean, walking: boolean): number {
  return sprint ? CONFIG.student.sprint : walking ? CONFIG.student.walk : CONFIG.student.run;
}
