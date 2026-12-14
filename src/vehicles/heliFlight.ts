// Helicopter handling, pure math. A and D turn the nose, W and S fly along it, the camera is free (src/systems/helicopter.ts).
// The body tilts toward where it is speeding up and with its speed (nose down going forward, nose up going backward or braking)
// and banks into turns. The rotor spools up before it lifts and winds down to a stop once it sits on the ground.
// Units: meters, seconds, radians. Heading 0 faces north (+z), positive turns clockwise.
import { CONFIG } from "../core/config";

const F = CONFIG.helicopter.flight;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Turn rate for a turn input -1..1 (right positive), gentler at speed. Eases the yaw rate toward it. */
export function steerHeading(heading: number, yawRate: number, turn: number, speed: number, maxSpeed: number, dt: number): { heading: number; yawRate: number } {
  const t = clamp(speed / maxSpeed, 0, 1), target = turn * (F.turnRate + (F.turnRateFast - F.turnRate) * t);
  const rate = yawRate + (target - yawRate) * (1 - Math.exp(-F.turnEase * dt));
  return { heading: heading + rate * dt, yawRate: rate };
}

/** Speed along the nose and to its right for a world velocity. */
export function bodyVelocity(vx: number, vz: number, heading: number): { forward: number; right: number } {
  const s = Math.sin(heading), c = Math.cos(heading);
  return { forward: vx * s + vz * c, right: vx * c - vz * s };
}

/**
 * Target tilt: pitch positive is nose down, bank positive is right side down. Both lean with the body speed and with its acceleration
 * (a helicopter tips its rotor toward where it wants to go), and turning at speed banks it like a coordinated turn.
 */
export function heliTilt(v: { forward: number; right: number }, a: { forward: number; right: number }, yawRate: number, maxSpeed: number, accel: number): { pitch: number; bank: number } {
  const D = Math.PI / 180;
  const pitch = (v.forward / maxSpeed) * F.pitchSpeedDeg + (a.forward / accel) * F.pitchAccelDeg;
  const bank = (v.right / maxSpeed) * F.bankSpeedDeg + (a.right / accel) * F.bankAccelDeg + Math.atan((yawRate * Math.max(0, v.forward)) / 9.81) / D * F.coordinated;
  return { pitch: clamp(pitch, -F.maxPitchDeg, F.maxPitchDeg) * D, bank: clamp(bank, -F.maxBankDeg, F.maxBankDeg) * D };
}

/** Rotor speed 0..1: spins up over spinUpSec while it should fly, winds down over spinDownSec on the ground or when nobody flies it. */
export function spool(rotor: number, wantFlight: boolean, dt: number): number {
  return wantFlight ? Math.min(1, rotor + dt / F.spinUpSec) : Math.max(0, rotor - dt / F.spinDownSec);
}

/** How much of the climb input a rotor this fast allows off the ground: none below liftAt, all once fully spun up. */
export function liftShare(rotor: number): number {
  return clamp((rotor - F.liftAt) / (1 - F.liftAt), 0, 1);
}
