// Pure quality tier picking. The browser reads happen in systems/quality.ts.
import { CONFIG } from "../core/config";

export type Tier = "mobile" | "low" | "medium" | "high";
export const TIERS: readonly Tier[] = ["mobile", "low", "medium", "high"];
const Q = CONFIG.quality;

/** Hardware scaling level: the tier's own, or the pixel look's coarser one when on. */
/** Hardware scaling level for a resolution fraction (1 = native, 0.5 = half width and height), clamped so the picture never gets absurdly coarse. */
export const resolutionLevel = (fraction: number): number => Math.min(4, Math.max(1, 1 / Math.max(0.01, fraction)));

export const renderScale = (tierScaling: number, pixel: { enabled: boolean; level: number }): number => (pixel.enabled ? Math.max(tierScaling, pixel.level) : tierScaling);

export const parseTier = (v: unknown): Tier | null => (typeof v === "string" && (TIERS as readonly string[]).includes(v) ? (v as Tier) : null);

/** URL override beats the saved choice, which beats the hardware guess. Unknown memory is not held against the machine. */
export function pickTier(o: { urlParam?: string | null; saved?: string | null; cores?: number; memGb?: number; touch?: boolean }): Tier {
  const forced = parseTier(o.urlParam) ?? parseTier(o.saved);
  if (forced) return forced;
  if (o.touch) return "mobile";
  const cores = o.cores ?? Q.highCores, mem = o.memGb ?? Q.highMemGb;
  if (cores <= Q.lowCores || mem <= Q.lowMemGb) return "low";
  if (cores >= Q.highCores && mem >= Q.highMemGb) return "high";
  return "medium";
}

/** slow and fast: seconds spent below and above the thresholds. sinceUp: seconds since the last refine. locked: no more refining.
 * fpsBefore: the frame rate just before the last coarsening, 0 if none is being judged. noGain: coarsening did not help, try no more. */
export interface AdaptState { slow: number; fast: number; sinceUp: number; locked: boolean; fpsBefore: number; noGain: boolean }
export const newAdaptState = (): AdaptState => ({ slow: 0, fast: 0, sinceUp: Infinity, locked: false, fpsBefore: 0, noGain: false });

/** The frame rate auto resolution aims for: the cap, or uncappedFps with no cap. */
export const adaptTarget = (capFps: number): number => capFps || Q.adapt.uncappedFps;

/** One frame of auto resolution toward targetFps. Returns the new hardware scaling level (higher is coarser), kept between base and the config maximum. */
export function adaptLevel(level: number, base: number, fps: number, dt: number, st: AdaptState, targetFps: number = Q.adapt.uncappedFps): number {
  const A = Q.adapt, max = Math.max(base, A.maxLevel);
  st.sinceUp += dt;
  st.slow = fps < targetFps * A.slowFrac ? st.slow + dt : 0;
  st.fast = fps > targetFps * A.fastFrac ? st.fast + dt : 0;
  if (st.slow >= A.slowSec && !st.noGain) {
    st.slow = 0;
    if (st.fpsBefore > 0 && fps < st.fpsBefore * (1 + A.minGain)) { st.noGain = true; st.fpsBefore = 0; return Math.max(base, level - A.step); } // fewer pixels did not help: undo, stop
    if (level >= max) return level;
    if (st.sinceUp < A.holdSec) st.locked = true; // the finer level we just tried was too much: stay coarser
    st.fpsBefore = fps;
    return Math.min(max, level + A.step);
  }
  if (st.fast >= A.fastSec && !st.locked && level > base) { st.fast = 0; st.sinceUp = 0; st.fpsBefore = 0; return Math.max(base, level - A.step); }
  return level;
}
