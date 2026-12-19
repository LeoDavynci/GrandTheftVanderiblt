// Pure sun and sky model. Hour is 0..24. Axes: +x east, +y up, +z north.
export type Rgb = [number, number, number];

export interface SkyState {
  elevationDeg: number; // sun above the horizon, negative at night
  toSun: [number, number, number]; // unit vector pointing at the sun (or moon at night)
  toLight: [number, number, number]; // unit vector toward the light that casts shadows: the sun, the moon, or a blend, never below ~9 degrees
  sunIntensity: number; // intensity of that light
  sunColor: Rgb;
  ambient: number; // hemispheric light intensity
  ambientColor: Rgb; // sky fill tint, bluish at night
  sky: Rgb; // clear and fog color, also the horizon color
  zenith: Rgb; // color straight overhead
}

const SUNRISE = 6, SUNSET = 19.5, MAX_ELEV = 68, SUN_MAX = 1.0, MOON_I = 0.55, AMBIENT_DAY = 0.78, AMBIENT_NIGHT = 0.85;
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number): number => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const DAY_SKY: Rgb = [0.55, 0.8, 0.98], DUSK_SKY: Rgb = [0.92, 0.55, 0.38], NIGHT_SKY: Rgb = [0.025, 0.035, 0.09];
const DAY_ZENITH: Rgb = [0.12, 0.4, 0.9], DUSK_ZENITH: Rgb = [0.28, 0.3, 0.58], NIGHT_ZENITH: Rgb = [0.008, 0.012, 0.04];
const DAY_SUN: Rgb = [1, 0.96, 0.88], LOW_SUN: Rgb = [1, 0.6, 0.32], MOON: Rgb = [0.45, 0.55, 0.85];

// Golden hour (sun roughly 2 to 20 degrees up): amber sun, honey horizon, warm bounce in the shade. Blue hour (sun 2 to 10 degrees down): cool violet-blue sky, a rose glow at the horizon, blue shade.
const GOLD_SUN: Rgb = [1, 0.66, 0.3], GOLD_SKY: Rgb = [1, 0.6, 0.3], GOLD_ZENITH: Rgb = [0.3, 0.5, 0.85], GOLD_AMBIENT: Rgb = [1, 0.78, 0.55];
const BLUE_SKY: Rgb = [0.42, 0.4, 0.72], BLUE_ZENITH: Rgb = [0.07, 0.12, 0.38], BLUE_AMBIENT: Rgb = [0.52, 0.62, 1];
const MOON_DIR: [number, number, number] = (() => { const l = Math.hypot(-0.4, 0.75, 0.5); return [-0.4 / l, 0.75 / l, 0.5 / l]; })();
const MIN_LIGHT_Y = 0.16; // the light never gets lower than about 9 degrees, so shadows never stretch to infinity at dusk
const NIGHT_AMBIENT: Rgb = [0.5, 0.56, 0.85];

export function nightLampLevel(elevationDeg: number, fadeDegrees: number): number {
  return smooth(0, fadeDegrees, -elevationDeg);
}

export function skyState(hour: number): SkyState {
  const h = ((hour % 24) + 24) % 24;
  const dayT = (h - SUNRISE) / (SUNSET - SUNRISE); // 0..1 across daylight
  const sunUp = dayT > 0 && dayT < 1;
  const nightT = ((h - SUNSET + 24) % 24) / (24 - (SUNSET - SUNRISE)); // 0..1 across the night
  // Signed elevation is continuous through sunrise and sunset, so sky and light never snap.
  const elev = sunUp ? Math.sin(dayT * Math.PI) * MAX_ELEV : -Math.sin(nightT * Math.PI) * 30;
  const az = (90 + dayT * 180) * (Math.PI / 180); // east at sunrise, south at noon, west at sunset
  const el = Math.max(elev, 12) * (Math.PI / 180);
  const dir: [number, number, number] = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  const low = 1 - smooth(5, 35, Math.max(elev, 0)); // 1 near the horizon, 0 high up
  const day = smooth(-4, 8, elev); // 0 night, 1 full day
  const warmSky = mix(DAY_SKY, DUSK_SKY, low * 0.85);
  // One directional light: sun and moon crossfade through twilight, like a single sun that never fully sets.
  const sunI = sunUp ? SUN_MAX * smooth(0, 8, elev) : 0, moonI = MOON_I * (1 - smooth(0, 8, Math.max(elev, 0)));
  const sunCol = mix(LOW_SUN, DAY_SUN, 1 - low), total = sunI + moonI;
  const toLight: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < 3; i++) toLight[i] = (dir[i]! * sunI + MOON_DIR[i]! * moonI) / total;
  toLight[1] = Math.max(toLight[1], MIN_LIGHT_Y);
  const len = Math.hypot(...toLight);
  const golden = smooth(-2, 4, elev) * (1 - smooth(10, 22, elev)); // bell over the low-sun band
  const blue = smooth(-12, -5, elev) * (1 - smooth(-4, 0, elev)); // bell just after sunset or before sunrise
  const sunColor = mix(mix(MOON, sunCol, sunI / total), GOLD_SUN, golden * (sunI / total));
  const sky = mix(mix(NIGHT_SKY, warmSky, day), BLUE_SKY, blue * 0.85);
  const horizonGold = mix(sky, GOLD_SKY, golden);
  const zenith = mix(mix(NIGHT_ZENITH, mix(DAY_ZENITH, DUSK_ZENITH, low * 0.7), day), mix(GOLD_ZENITH, BLUE_ZENITH, blue), Math.max(golden * 0.35, blue * 0.85));
  const ambientBase = mix(NIGHT_AMBIENT, mix([1, 1, 1], warmSky, 0.35), day);
  return {
    elevationDeg: elev,
    toSun: sunUp ? dir : MOON_DIR,
    toLight: [toLight[0] / len, toLight[1] / len, toLight[2] / len],
    sunIntensity: total,
    sunColor,
    ambient: AMBIENT_NIGHT + (AMBIENT_DAY - AMBIENT_NIGHT) * day,
    ambientColor: mix(mix(ambientBase, GOLD_AMBIENT, golden * 0.8), BLUE_AMBIENT, blue * 0.8),
    sky: horizonGold,
    zenith,
  };
}

export interface CloudLook {
  light: Rgb; // sunlit tops
  shade: Rgb; // darker bases
  opacity: number; // 0..1, nearly zero at night
}

/** Cloud colors and visibility for a sky state. Tops take the sun color, bases fall toward the sky, sunset tints both. */
export function cloudLook(s: SkyState, nightOpacity: number, sunsetTint: number): CloudLook {
  const day = smooth(-4, 8, s.elevationDeg);
  const low = (1 - smooth(5, 35, s.elevationDeg)) * day * sunsetTint; // 0 at noon and at night
  const white: Rgb = [1, 1, 1];
  const top = mix(white, s.sunColor, 0.35 + low * 0.5);
  const bright = 0.18 + 0.82 * day; // moon-lit clouds are dim
  const light: Rgb = [top[0] * bright, top[1] * bright, top[2] * bright];
  const shade = mix(light, s.zenith, 0.35).map((v) => v * (0.92 - 0.12 * low)) as Rgb;
  return { light, shade, opacity: nightOpacity + (1 - nightOpacity) * day };
}
