// Pure weather model: a deterministic slow schedule, smooth blending, and the multipliers lighting and rendering read.
import { CONFIG } from "../core/config";

export type WeatherKind = "clear" | "cloudy" | "rain" | "fog";
/** Fog distance multiplier for a camera `alt` meters above the ground: the streamed edge is hypot(end, alt) away from a raised camera, so fog can reach that far. 1 on the ground. */
export const fogAltitudeMul = (alt: number, end: number): number => Math.hypot(end, Math.max(0, alt)) / end;
export const WEATHER_KINDS: readonly WeatherKind[] = ["clear", "cloudy", "rain", "fog"];
/** Blend weight per non-clear kind, 0..1. Clear is whatever is left. */
export interface Weights { cloudy: number; rain: number; fog: number }
export interface WeatherEffects {
  sunMul: number; ambientMul: number; fogGrey: number; fogDistMul: number; cloud: number; rain: number;
}

const W = CONFIG.weather;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Hash of an integer block to [0,1). */
export function hash01(n: number, seed: number): number {
  let h = (Math.imul(n | 0, 0x9e3779b1) ^ Math.imul(seed | 0, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** Weather for an absolute game time in hours. Same input, same answer, mostly clear. */
export function scheduleKind(totalHours: number, seed = W.seed): WeatherKind {
  const r = hash01(Math.floor(totalHours / W.blockHours), seed);
  if (r < W.rainChance) return "rain";
  if (r < W.rainChance + W.fogChance) return "fog";
  if (r < W.rainChance + W.fogChance + W.cloudyChance) return "cloudy";
  return "clear";
}

export const targetWeights = (k: WeatherKind): Weights => ({ cloudy: k === "cloudy" ? 1 : 0, rain: k === "rain" ? 1 : 0, fog: k === "fog" ? 1 : 0 });

/** Move each weight toward the target at 1/transitionSec per second. */
export function stepWeights(w: Weights, target: Weights, dt: number, transitionSec = W.transitionSec): Weights {
  const s = dt / transitionSec;
  const f = (a: number, b: number): number => (b > a ? Math.min(b, a + s) : Math.max(b, a - s));
  return { cloudy: f(w.cloudy, target.cloudy), rain: f(w.rain, target.rain), fog: f(w.fog, target.fog) };
}

/** Wetness chases rain: fast to soak, slow to dry. */
export const stepWet = (wet: number, rain: number, dt: number): number =>
  clamp01(rain > wet ? Math.min(rain, wet + W.wetRate * dt) : Math.max(rain, wet - W.dryRate * dt));

export function weatherEffects(w: Weights): WeatherEffects {
  const dim = (m: { cloudy: number; rain: number; fog: number }): number => 1 - w.cloudy * (1 - m.cloudy) - w.rain * (1 - m.rain) - w.fog * (1 - m.fog);
  const sum = (m: { cloudy: number; rain: number; fog: number }): number => w.cloudy * m.cloudy + w.rain * m.rain + w.fog * m.fog;
  return {
    sunMul: dim(W.sunMul), ambientMul: dim(W.ambientMul), fogDistMul: dim(W.fogDistMul),
    fogGrey: clamp01(sum(W.fogGreyBlend)), cloud: clamp01(sum(W.cloud)), rain: clamp01(w.rain),
  };
}

export const NEUTRAL_EFFECTS: WeatherEffects = weatherEffects({ cloudy: 0, rain: 0, fog: 0 });

type V3 = [number, number, number];
/** Fog color: the sky horizon color, warmed and lightened toward the sun, then greyed by weather. */
export function hazeColor(sky: V3, sunColor: V3, sunAmount: number, grey: number, hazeLift = 0.12): V3 {
  const a = clamp01(sunAmount) * hazeLift;
  const g = W.fogGrey, lum = (sky[0] + sky[1] + sky[2]) / 3, out: V3 = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const warm = sky[i]! + (sunColor[i]! - sky[i]!) * a;
    const dull = g[i]! * Math.min(1, lum * 1.6 + 0.1); // grey tracks how bright the sky is so night fog stays dark
    out[i] = warm + (dull - warm) * grey;
  }
  return out;
}

/** 0..1 for how much the view direction faces the sun, used to lift haze toward the sun. Elevation gates it so night is dark. */
export function sunFacing(viewDir: V3, toSun: V3, elevationDeg: number): number {
  const d = Math.max(0, viewDir[0] * toSun[0] + viewDir[1] * toSun[1] + viewDir[2] * toSun[2]);
  return d * d * clamp01((elevationDeg + 3) / 12);
}
