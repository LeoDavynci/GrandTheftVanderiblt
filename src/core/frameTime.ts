// Pure frame timing: a smoothed time step and frame pacing for a frame rate cap. The render loop in game.ts uses these.
import { CONFIG } from "./config";

const F = CONFIG.frame;

/**
 * The time step for this frame, in seconds. Small wobbles in the browser's frame timing are averaged out (each frame moves
 * smoothRate of the way toward the measured time), so motion and the camera do not stutter. A real change in frame rate, more
 * than jumpFrac away from the current step, is taken at once. Capped at maxDt so a tab switch does not teleport anything.
 */
export function smoothDt(prev: number, raw: number): number {
  const d = Math.min(Math.max(raw, 0), F.maxDt);
  if (prev <= 0 || Math.abs(d - prev) >= F.jumpFrac * prev) return d;
  return prev + (d - prev) * F.smoothRate;
}

/** The frame cap to use: idleFps while the window is not the one in use (hidden or unfocused), else the player's cap. Never faster than the player's own cap. */
export const effectiveCap = (userCap: number, idle: boolean): number => (idle ? (userCap > 0 ? Math.min(userCap, F.idleFps) : F.idleFps) : userCap);

/**
 * Frame pacing for a cap of capFps (0 means uncapped). Given the time of this animation frame and the slot of the last drawn
 * one (ms), returns the new slot if this frame should be drawn, or null to skip it. Slots advance by whole intervals so a
 * 120 Hz screen draws every second frame evenly; after a long stall the slot resets to now instead of racing to catch up.
 */
export function paceFrame(now: number, last: number, capFps: number): number | null {
  if (!capFps) return now;
  const interval = 1000 / capFps, since = now - last;
  if (since < interval - F.paceSlackMs) return null;
  return since < interval * 2 ? last + interval : now;
}
