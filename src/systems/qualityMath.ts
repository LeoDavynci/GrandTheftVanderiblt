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

export interface AdaptState { slow: number; fast: number }

/** One frame of adaptive resolution. Returns the new hardware scaling level (higher is coarser), kept between base and the config maximum. */
export function adaptLevel(level: number, base: number, fps: number, dt: number, st: AdaptState): number {
  const A = Q.adapt, max = Math.max(base, A.maxLevel);
  st.slow = fps < A.slowFps ? st.slow + dt : 0;
  st.fast = fps > A.fastFps ? st.fast + dt : 0;
  if (st.slow >= A.slowSec) { st.slow = 0; return Math.min(max, level + A.step); }
  if (st.fast >= A.fastSec) { st.fast = 0; return Math.max(base, level - A.step); }
  return level;
}
