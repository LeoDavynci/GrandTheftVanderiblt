// Pure squirrel movement: scurrying, climbing a trunk and leaping off it.
import { CONFIG } from "../core/config";
import { approach } from "./math";

const Q = CONFIG.squirrel;

/** Horizontal velocity eases toward the wanted direction: quick on the ground, floatier in the air. Shift dashes. */
export function scurry(vx: number, vz: number, dir: { x: number; z: number }, grounded: boolean, dash: boolean, dt: number, boosted = false): { vx: number; vz: number } {
  const speed = Q.run * (boosted ? CONFIG.squirrelActions.boostMul : 1) * (dash ? Q.dash : 1), accel = (grounded ? Q.accel : Q.airAccel) * dt;
  if (!grounded && !dir.x && !dir.z) return { vx, vz }; // keep the leap's momentum
  return { vx: approach(vx, dir.x * speed, accel), vz: approach(vz, dir.z * speed, accel) };
}

/** Feet height after climbing for dt: up +1, down -1, never past the perch or the ground. */
export const climbHeight = (y: number, up: number, ground: number, perch: number, dt: number): number =>
  Math.min(perch, Math.max(ground, y + up * Q.climbSpeed * dt));

/** Velocity of a leap off a trunk or wall, toward where the camera looks. */
export const leap = (yaw: number): { vx: number; vy: number; vz: number } =>
  ({ vx: Math.sin(yaw) * Q.leapSpeed, vy: Math.sqrt(2 * CONFIG.student.gravity * Q.jumpHeight), vz: Math.cos(yaw) * Q.leapSpeed });
