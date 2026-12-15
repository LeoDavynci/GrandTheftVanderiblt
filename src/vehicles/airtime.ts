// Pure: what a car, bike or scooter does up and down. While its wheels are down it remembers how fast the ground is lifting it;
// when the ground falls away faster than gravity can pull it down, it keeps that speed and flies. Meters and seconds.
import { CONFIG } from "../core/config";

const A = CONFIG.airtime;

export interface AirState {
  vy: number; // vertical speed to move with, up positive
  climb: number; // smoothed climb rate while in contact
  offSec: number; // time since the wheels last touched
  airborne: boolean;
  landed: number; // downward speed of a touchdown this step, 0 on every other step
}

export const airNew = (): AirState => ({ vy: 0, climb: 0, offSec: 0, airborne: false, landed: 0 });

/** Gravity for one step. Move by the returned vy, then tell airAfter what happened. */
export const airFall = (s: AirState, dt: number): AirState => ({ ...s, vy: Math.max(-A.terminal, s.vy - A.gravity * dt), landed: 0 });

/** After the move. contact: the ground pushed back. rise: how far up the body actually went. speed: horizontal speed. */
export function airAfter(s: AirState, contact: boolean, rise: number, speed: number, dt: number): AirState {
  if (contact) {
    const raw = Math.max(-speed * A.maxDrop, Math.min(speed * A.maxSlope, rise / dt)); // a curb is not a ramp, but a steep bank is followed down
    if (s.airborne) { // take up a downhill at once, or it would skip down it; never bounce back up
      const climb = Math.min(0, raw);
      return { vy: climb, climb, offSec: 0, airborne: false, landed: Math.max(0, -s.vy) };
    }
    const climb = s.climb + (raw - s.climb) * (1 - Math.exp(-dt / A.climbSmoothSec));
    return { vy: climb, climb, offSec: 0, airborne: false, landed: 0 };
  }
  const offSec = s.offSec + dt;
  if (s.airborne || offSec < A.liftOffSec) return { ...s, offSec };
  const boost = Math.max(0, s.climb - A.minLaunch) * (A.launchBoost - 1); // the arcade part: a real launch gets a bit more
  return { ...s, offSec, airborne: true, vy: s.vy + boost };
}

/** Leave the ground at vy (a hop). */
export const airHop = (s: AirState, vy: number): AirState => ({ ...s, vy, climb: 0, offSec: A.liftOffSec, airborne: true, landed: 0 });

/** Nose angle for a vehicle in flight, as the mesh pitch: negative is nose up. */
export function flightPitch(vy: number, speed: number): number {
  return Math.max(-A.maxPitch, Math.min(A.maxPitch, -Math.atan2(vy, Math.max(speed, A.pitchMinSpeed))));
}

/** The nose angle from how a ride is really moving (vy is its climb rate on the ground), or null to lie along the ground instead:
 * slow on its wheels. At speed this keeps the nose from dipping as the front wheels pass a ramp's lip. */
export function movingPitch(vy: number, speed: number, airborne: boolean): number | null {
  return airborne || Math.abs(speed) > A.pitchMinSpeed ? flightPitch(speed < 0 ? -vy : vy, Math.abs(speed)) : null;
}

/** Share of the horizontal speed kept through a touchdown at this downward speed. */
export const landKeep = (impact: number): number => 1 - Math.min(A.landLossMax, Math.max(0, impact - A.softLanding) * A.landLossPerSpeed);
