// Pure: the shape of a jump. A tap is low and a held press high, gravity eases at the top (hang time) and pulls harder on the way
// down, falls stop speeding up at a terminal velocity, and the speed you jumped with carries through the air.
import { CONFIG } from "../core/config";
import { approachVel, type Vel } from "./locomotion";

const J = CONFIG.jump, S = CONFIG.student, M = CONFIG.moves;

/** Vertical speed after one airborne step. hang: this air time came from a jump, so the top of the arc floats. */
export function fallStep(vy: number, dt: number, hang: boolean): number {
  const mul = hang && Math.abs(vy) < J.apexSpeed ? J.apexMul : vy < 0 ? J.fallMul : 1;
  // Never speed up past terminal, but do not snap a faster fall (out of a dive) back to it either.
  return Math.max(vy - S.gravity * mul * dt, Math.min(vy, -J.terminal));
}

/** Letting go of the key while still rising from a jump takes some of the climb away. jumpT: seconds since take off. */
export function cutJump(vy: number, held: boolean, jumpT: number): { vy: number; cut: boolean } {
  if (held || vy <= 0 || jumpT < J.cutMinSec) return { vy, cut: false };
  return { vy: vy * J.cutMul, cut: true };
}

/**
 * One airborne step of horizontal speed. No input keeps it; input steers at the air rate without braking the speed you already have,
 * which bleeds off slowly. Pushing against the motion does brake.
 */
export function airStep(v: Vel, dir: Vel, speed: number, dt: number): Vel {
  const cur = Math.hypot(v.x, v.z), bled = cur - J.airBleed * dt;
  if (dir.x === 0 && dir.z === 0) {
    if (cur <= S.run) return v;
    const k = Math.max(S.run, bled) / cur;
    return { x: v.x * k, z: v.z * k };
  }
  const against = v.x * dir.x + v.z * dir.z < 0, want = against ? speed : Math.max(speed, bled);
  return approachVel(v, dir.x * want, dir.z * want, M.airAccel * dt);
}

/** How far the camera dips (m) t seconds after landing at `speed` m/s: down fast, back up smoothly. */
export function landDip(t: number, speed: number): number {
  const D = J.dip, amp = Math.min(D.max, Math.max(0, speed - D.minSpeed) * D.perSpeed), x = t / D.sec;
  return !Number.isFinite(x) || x <= 0 || amp <= 0 ? 0 : amp * x * Math.exp(1 - x);
}
