import { CONFIG } from "../core/config";
import { approach } from "./math";

const FM = CONFIG.funMode;

/** Surfaces whose normal has |y| above this are slopes, not walls (same cutoff as ledge grab). */
export const WALL_MAX_NY = 0.3;

/** Charge jump height in meters: lerps minHeight..maxHeight over maxHoldSec, clamped. */
export function chargeJumpHeight(holdSec: number): number {
  const c = FM.charge;
  const k = Math.min(Math.max(holdSec / c.maxHoldSec, 0), 1);
  return c.minHeight + (c.maxHeight - c.minHeight) * k;
}

/** Vertical velocity after one wall-run step: gravity scaled down by wallRun.gravityScale. */
export const wallRunVy = (vy: number, dt: number): number => vy - CONFIG.student.gravity * FM.wallRun.gravityScale * dt;

/** One glide step: fall rate is clamped to sinkSpeed, horizontal velocity steers toward forwardSpeed along yaw at turnAccel. */
export function glideVelocity(vx: number, vy: number, vz: number, yaw: number, dt: number): { vx: number; vy: number; vz: number } {
  const g = FM.glider, a = g.turnAccel * dt;
  return {
    vx: approach(vx, Math.sin(yaw) * g.forwardSpeed, a),
    vy: Math.max(vy - CONFIG.student.gravity * dt, -g.sinkSpeed),
    vz: approach(vz, Math.cos(yaw) * g.forwardSpeed, a),
  };
}

/** Scale horizontal velocity down so its length is at most max. */
export function capSpeed(vx: number, vz: number, max: number): { vx: number; vz: number } {
  const s = Math.hypot(vx, vz);
  return s > max ? { vx: vx * max / s, vz: vz * max / s } : { vx, vz };
}

/** Wall kick: away from the wall along its horizontal normal at kickSpeed, plus kickUp. */
export function wallKickVelocity(nx: number, nz: number): { vx: number; vy: number; vz: number } {
  const len = Math.hypot(nx, nz) || 1, w = FM.wallRun;
  return { vx: nx / len * w.kickSpeed, vy: w.kickUp, vz: nz / len * w.kickSpeed };
}
