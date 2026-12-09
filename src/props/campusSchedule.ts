// Pure: what the campus is doing at an hour of the game clock (0..24). No Babylon imports so Vitest can run it.
import { CONFIG } from "../core/config";

const S = CONFIG.schedule;
const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** 1 at the center of a meal, easing to 0 at one width away. */
const bump = (h: number, at: number, width: number): number => 1 - smooth(0, width, Math.abs(h - at));

export interface Phase { target: number; rush: number; meal: number; lawn: number }
export type GoalKind = "class" | "dine" | "home" | "hang";

/** Minutes since the last class let out, or Infinity before the first one. Only inside the passing window do halls empty. */
function sinceBell(hour: number): number {
  const m = hour * 60;
  for (let h = S.lastEnd; h >= S.firstEnd; h--) { const d = m - (h * 60 + S.endMinute); if (d >= -4 && d <= S.passMin) return d; }
  return Infinity;
}

/** How full the campus is (share of the crowd pool), plus the three things that lift it. rush: 1 the moment a class lets out, easing to 0
 * over the passing period (a little before the bell, as people gather at doors). */
export function dayPhase(hour: number): Phase {
  const d = sinceBell(hour);
  const rush = d === Infinity ? 0 : d < 0 ? 0.35 : d < 2 ? 1 : 1 - smooth(2, S.passMin, d);
  const meal = Math.max(bump(hour, S.lunch.at, S.lunch.width), bump(hour, S.dinner.at, S.dinner.width));
  const lawn = smooth(S.lawnFrom, S.lawnFull, hour) * (1 - smooth(S.lawnFade[0], S.lawnFade[1], hour));
  const awake = smooth(S.awake[0] - 1, S.awake[0] + 0.5, hour) * (1 - smooth(S.awake[1] - 1.5, S.awake[1] + 1.5, hour));
  const base = S.base.night + (S.base.day - S.base.night) * awake;
  const target = Math.min(1, base + awake * (S.boost.rush * rush + S.boost.meal * meal + S.boost.lawn * lawn));
  return { target, rush, meal, lawn };
}

/** Relative chance that a student heading somewhere is going to class, a meal, home to a residence or to hang out. */
export function goalWeights(hour: number): Record<GoalKind, number> {
  const p = dayPhase(hour), classTime = 1 - smooth(S.lawnFrom - 0.5, S.lawnFrom + 0.5, hour);
  const night = 1 - smooth(S.awake[0] - 1, S.awake[0] + 0.5, hour) * (1 - smooth(S.awake[1] - 1.5, S.awake[1] + 1.5, hour));
  return {
    class: (0.25 + 0.9 * p.rush) * classTime * (1 - night),
    dine: 0.08 + 1.1 * p.meal,
    home: 0.12 + 0.9 * night + 0.35 * (1 - classTime),
    hang: 0.1 + 0.35 * p.lawn + 0.1 * (1 - night),
  };
}

/** Index chosen with chance proportional to each weight; -1 when every weight is zero. */
export function pickWeighted(weights: readonly number[], rnd: number): number {
  const sum = weights.reduce((a, w) => a + Math.max(0, w), 0);
  if (sum <= 0) return -1;
  let r = rnd * sum;
  for (let i = 0; i < weights.length; i++) { r -= Math.max(0, weights[i]!); if (r < 0) return i; }
  return weights.length - 1;
}
