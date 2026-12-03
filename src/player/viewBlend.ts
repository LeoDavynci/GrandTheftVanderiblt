// Pure math for the first/third person toggle. t = 0 is third person, t = 1 is first person.
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Zero slope at both ends, so the camera starts and stops without a pop. */
export const smoothstep = (t: number): number => {
  const c = Math.min(Math.max(t, 0), 1);
  return c * c * (3 - 2 * c);
};

/** Move `t` toward `target` at a rate that crosses the full 0..1 range in `blendSec`. */
export function stepBlend(t: number, target: number, dt: number, blendSec: number): number {
  if (blendSec <= 0) return target;
  const d = dt / blendSec;
  return t < target ? Math.min(t + d, target) : Math.max(t - d, target);
}

/** Camera distance behind the head for blend `t`: full distance in third person, 0 in first. */
export const blendedDistance = (thirdDist: number, t: number): number => lerp(thirdDist, 0, smoothstep(t));

/** Field of view for blend `t`. */
export const blendedFov = (thirdFov: number, firstFov: number, t: number): number => lerp(thirdFov, firstFov, smoothstep(t));
