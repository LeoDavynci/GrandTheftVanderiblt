// Pure timing for the first-time web swing tip: how opaque it is after `elapsed` seconds, and when it should appear.

export interface TipTiming { fadeInSec: number; holdSec: number; fadeOutSec: number }

export const tipDuration = (t: TipTiming): number => t.fadeInSec + t.holdSec + t.fadeOutSec;

/** 0 before it starts and after it ends, 1 while it holds, linear fades in between. */
export function tipOpacity(elapsed: number, t: TipTiming): number {
  if (elapsed <= 0 || elapsed >= tipDuration(t)) return 0;
  if (elapsed < t.fadeInSec) return elapsed / t.fadeInSec;
  const out = elapsed - t.fadeInSec - t.holdSec;
  return out <= 0 ? 1 : 1 - out / t.fadeOutSec;
}

/** Show the tip the first time swing mode turns on, and never once it has been shown. */
export const shouldShowTip = (seen: boolean, showing: boolean, swingOn: boolean): boolean => !seen && !showing && swingOn;
