// Pure sun and sky model. Hour is 0..24. Axes: +x east, +y up, +z north.
export type Rgb = [number, number, number];

export interface SkyState {
  elevationDeg: number; // sun above the horizon, negative at night
  toSun: [number, number, number]; // unit vector pointing at the sun (or moon at night)
  sunIntensity: number;
  sunColor: Rgb;
  ambient: number; // hemispheric light intensity
  sky: Rgb; // clear and fog color, also the horizon color
  zenith: Rgb; // color straight overhead
}

const SUNRISE = 6, SUNSET = 19.5, MAX_ELEV = 68;
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number): number => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const DAY_SKY: Rgb = [0.53, 0.74, 0.95], DUSK_SKY: Rgb = [0.92, 0.55, 0.38], NIGHT_SKY: Rgb = [0.025, 0.035, 0.09];
const DAY_ZENITH: Rgb = [0.2, 0.42, 0.82], DUSK_ZENITH: Rgb = [0.28, 0.3, 0.58], NIGHT_ZENITH: Rgb = [0.008, 0.012, 0.04];
const DAY_SUN: Rgb = [1, 0.96, 0.88], LOW_SUN: Rgb = [1, 0.6, 0.32], MOON: Rgb = [0.45, 0.55, 0.85];

export function skyState(hour: number): SkyState {
  const h = ((hour % 24) + 24) % 24;
  const dayT = (h - SUNRISE) / (SUNSET - SUNRISE); // 0..1 across daylight
  const sunUp = dayT > 0 && dayT < 1;
  const elev = sunUp ? Math.sin(dayT * Math.PI) * MAX_ELEV : -20;
  const az = (90 + dayT * 180) * (Math.PI / 180); // east at sunrise, south at noon, west at sunset
  const el = Math.max(elev, 12) * (Math.PI / 180); // moon sits at a fixed 12 degrees
  const dir: [number, number, number] = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  const mc = Math.cos(el), ml = Math.hypot(-0.62, 0.78);
  const moonDir: [number, number, number] = [(-0.62 / ml) * mc, Math.sin(el), (0.78 / ml) * mc];
  const low = 1 - smooth(5, 35, elev); // 1 near the horizon, 0 high up
  const day = smooth(-4, 8, elev); // 0 night, 1 full day
  const warmSky = mix(DAY_SKY, DUSK_SKY, low * 0.85);
  return {
    elevationDeg: elev,
    toSun: sunUp ? dir : moonDir,
    sunIntensity: sunUp ? 0.25 + 1.15 * smooth(0, 25, elev) : 0.28,
    sunColor: sunUp ? mix(LOW_SUN, DAY_SUN, 1 - low) : MOON,
    ambient: 0.38 + 0.3 * day,
    sky: mix(NIGHT_SKY, warmSky, day),
    zenith: mix(NIGHT_ZENITH, mix(DAY_ZENITH, DUSK_ZENITH, low * 0.7), day),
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
  const shade = mix(light, s.zenith, 0.55).map((v) => v * (0.75 - 0.15 * low)) as Rgb;
  return { light, shade, opacity: nightOpacity + (1 - nightOpacity) * day };
}
