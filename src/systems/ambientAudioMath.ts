// Pure helpers for day/night ambient audio crossfading and owl hoot scheduling. No DOM/Babylon imports so Vitest can run it.
import { CONFIG } from "../core/config";
import { birdsAbroad } from "../props/ambientMath";
import { skyState } from "../world/sky";

export interface OwlNote {
  delaySec: number;
  durSec: number;
  startHz: number;
  endHz: number;
  gain: number;
}

/** Day ambience (bird chirps) runs only while the sun is high enough for birds; night swaps to breeze and owls. */
export const isAmbientDay = (hour: number): boolean => birdsAbroad(skyState(hour).elevationDeg, CONFIG.ambient);

/** Linearly approach target over fadeSec, snapping to exact 0 or 1 at the endpoints. */
export function stepFade(cur: number, target: 0 | 1, fadeSec: number, dt: number): number {
  const step = fadeSec > 0 ? Math.max(0, dt) / fadeSec : 1;
  return cur < target ? Math.min(target, cur + step) : Math.max(target, cur - step);
}

/** Four-note owl call ("hoo, hoo, hoo-hooo") with slight downward pitch bend on each note. */
export function owlCallNotes(baseHz: number, gain: number): readonly OwlNote[] {
  return [
    { delaySec: 0, durSec: 0.16, startHz: baseHz, endHz: baseHz * 0.96, gain: gain * 0.8 },
    { delaySec: 0.36, durSec: 0.16, startHz: baseHz * 1.02, endHz: baseHz * 0.97, gain: gain * 0.9 },
    { delaySec: 0.78, durSec: 0.14, startHz: baseHz * 0.98, endHz: baseHz * 0.94, gain: gain * 0.85 },
    { delaySec: 0.98, durSec: 0.52, startHz: baseHz, endHz: baseHz * 0.84, gain },
  ];
}
