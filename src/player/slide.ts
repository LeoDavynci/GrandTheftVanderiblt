// Pure: crouch slide physics. Flat ground and uphill bleed speed, downhill adds speed and holds the slide, light steering, cooldown prevents spam.
import { CONFIG } from "../core/config";
import type { Vel } from "./locomotion";

const M = CONFIG.moves;

export interface SlopeNormal { x: number; y: number; z: number }

/** True when a slide may begin: on the ground, not already sliding, off cooldown, and moving fast enough. */
export function canStartSlide(grounded: boolean, slideT: number, slideCool: number, speed: number): boolean {
  return grounded && slideT <= 0 && slideCool <= 0 && speed >= M.slideMinSpeed;
}

/** Downhill grade along the horizontal travel direction: positive going downhill, negative uphill, 0 on flat ground. */
export function slopeGrade(n: SlopeNormal, vx: number, vz: number): number {
  const hs = Math.hypot(vx, vz);
  if (hs < 1e-6) return 0;
  return Math.max(-1, Math.min(1, (n.x * vx + n.z * vz) / hs));
}

/** Steer unit vector (ux, uz) toward dir by at most maxRad radians. */
function steerDir(ux: number, uz: number, dir: Vel, maxRad: number): { x: number; z: number } {
  const dl = Math.hypot(dir.x, dir.z);
  if (dl < 1e-6 || maxRad <= 0) return { x: ux, z: uz };
  const dx = dir.x / dl, dz = dir.z / dl;
  const ang = Math.atan2(ux * dz - uz * dx, ux * dx + uz * dz);
  const step = Math.max(-maxRad, Math.min(maxRad, ang));
  const c = Math.cos(step), s = Math.sin(step);
  const rx = ux * c - uz * s, rz = ux * s + uz * c;
  const rl = Math.hypot(rx, rz) || 1;
  return { x: rx / rl, z: rz / rl };
}

/** One physics step of a slide: applies slope gain/loss, flat friction, light steering, and downhill timer extension. */
export function slideStep(v: Vel, dir: Vel, n: SlopeNormal, slideT: number, dt: number): { vx: number; vz: number; slideT: number; active: boolean } {
  const hs = Math.hypot(v.x, v.z);
  if (hs < 1e-6 || slideT <= 0) return { vx: v.x, vz: v.z, slideT: 0, active: false };
  const u = steerDir(v.x / hs, v.z / hs, dir, M.slideSteerRate * dt);
  const grade = slopeGrade(n, u.x, u.z);
  const nextSpeed = Math.min(M.slideMaxSpeed, hs + (M.slideSlopeAccel * grade - M.slideFlatDecel) * dt);
  const hold = M.slideSec * 0.5;
  const nextT = grade >= M.slideDownhillMinSin && nextSpeed > M.slideStopSpeed
    ? Math.max(hold, slideT - dt)
    : Math.max(0, slideT - dt);
  if (nextSpeed < M.slideStopSpeed || nextT <= 0) {
    return { vx: u.x * Math.max(0, nextSpeed), vz: u.z * Math.max(0, nextSpeed), slideT: 0, active: false };
  }
  return { vx: u.x * nextSpeed, vz: u.z * nextSpeed, slideT: nextT, active: true };
}
