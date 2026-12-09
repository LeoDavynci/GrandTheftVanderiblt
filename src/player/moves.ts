import { CONFIG } from "../core/config";

const M = CONFIG.moves;

/** Count a timer down to zero. */
export const tick = (t: number, dt: number): number => Math.max(0, t - dt);

/** A jump fires when a press is buffered and the player was grounded within the coyote window. */
export const canJump = (buffer: number, coyote: number): boolean => buffer > 0 && coyote > 0;

export interface Ledge { top: number; nx: number; nz: number } // top surface height, wall normal pointing away from the wall

/**
 * Decide whether a probed ledge can be grabbed. `feetY` is the player's feet height, `topY` the height of the
 * walkable surface above the wall, `headRoomOk` whether the space above that surface is clear.
 */
export function grabbable(feetY: number, topY: number, headRoomOk: boolean): boolean {
  const rise = topY - feetY;
  return headRoomOk && rise >= M.ledgeMin && rise <= M.ledgeReach;
}

/** Body (feet) height while hanging: hands on the edge. */
export const hangFeetY = (top: number): number => top - M.hangDrop;

const ease = (t: number): number => t * t * (3 - 2 * t);

/** Position during the climb-up: rise first, then slide over the edge. t in 0..1. */
export function climbPos(from: [number, number, number], to: [number, number, number], t: number): [number, number, number] {
  const k = Math.min(Math.max(t, 0), 1);
  const up = ease(Math.min(k / 0.6, 1));
  const over = ease(Math.max((k - 0.4) / 0.6, 0));
  return [from[0] + (to[0] - from[0]) * over, from[1] + (to[1] - from[1]) * up, from[2] + (to[2] - from[2]) * over];
}

/** Along-wall unit vector for a wall normal (rightward as seen facing the wall), yaw convention of the project. */
export const wallRight = (nx: number, nz: number): { x: number; z: number } => ({ x: -nz, z: nx });

/** Slide speed: current speed plus boost, never below the minimum that starts a slide. */
export const slideSpeed = (speed: number): number => (speed >= M.slideMinSpeed ? speed + M.slideBoost : 0);

export interface RideSpec { maxSpeed: number; accel: number; brake: number; turnRate: number; drag: number; hopHeight: number; reverse?: number; stallMin?: number; radius?: number; camDistance?: number; seated?: boolean }

/** Forward speed of a ride. throttle +1 pushes, -1 brakes (then backs up if the ride can), 0 coasts. */
export function rideSpeed(speed: number, throttle: number, spec: RideSpec, dt: number): number {
  if (speed < 0) return throttle < 0 ? Math.max(speed - spec.accel * dt, -(spec.reverse ?? 0)) : Math.min(speed + (throttle > 0 ? spec.brake : spec.drag) * dt, 0);
  if (throttle < 0 && speed === 0 && spec.reverse) return -spec.accel * dt;
  if (throttle > 0) return Math.min(speed + spec.accel * dt, spec.maxSpeed);
  const decel = throttle < 0 ? spec.brake : spec.drag;
  return Math.max(speed - decel * dt, 0);
}

/** Heading change in radians. Steering needs motion: a parked ride does not pivot. steer +1 is right (clockwise). */
/** Pure: the car's slip angle (heading minus direction of travel) after a step that turned the nose by `turned`. Drifting, the travel
 * lags behind the nose and grips slowly; otherwise it snaps back in line and turning adds no slip. */
export function stepSlip(slip: number, turned: number, drifting: boolean, dt: number): number {
  const D = CONFIG.drift;
  if (!drifting) return slip * Math.exp(-D.recover * dt);
  return Math.max(-D.maxSlip, Math.min(D.maxSlip, (slip + turned) * Math.exp(-D.grip * dt)));
}

export const rideTurn = (speed: number, steer: number, spec: RideSpec, dt: number): number =>
  steer * spec.turnRate * Math.max(-1, Math.min(speed / 3, 1)) * dt;
