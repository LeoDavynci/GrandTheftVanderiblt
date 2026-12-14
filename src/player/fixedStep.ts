// Fixed step clock: frame time goes into an accumulator and comes out as whole physics steps of 1 / hz seconds, so motion is the same
// at any frame rate. What is left over (alpha, 0 to 1) blends the drawn position between the last two steps. Pure, no engine imports.

/** Whole steps to run for a frame of dt seconds, and the time left over. More than maxSteps drops the extra time (a brief slowdown) instead of spiralling. */
export function stepCount(acc: number, dt: number, h: number, maxSteps: number): { steps: number; acc: number } {
  let a = acc + Math.max(0, dt), steps = 0;
  const eps = h * 1e-6; // 1/30 s is four 1/120 s steps, but not quite in floating point
  while (a >= h - eps && steps < maxSteps) { a -= h; steps++; }
  if (steps === maxSteps && a >= h) a = 0;
  return { steps, acc: Math.max(0, a) };
}

/** Shortest-way blend of two angles in radians. */
export function lerpAngle(a: number, b: number, k: number): number {
  const TAU = Math.PI * 2, d = ((((b - a) % TAU) + TAU + Math.PI) % TAU) - Math.PI;
  return a + d * k;
}

export class FixedStep {
  readonly h: number;
  private acc = 0;

  constructor(hz: number, private maxSteps: number) {
    this.h = 1 / hz;
  }

  /** Feed one frame of time, get the number of steps to run now. */
  advance(dt: number): number {
    const r = stepCount(this.acc, dt, this.h, this.maxSteps);
    this.acc = r.acc;
    return r.steps;
  }

  /** How far the present moment is past the last step, 0 to 1. */
  get alpha(): number { return Math.min(1, this.acc / this.h); }

  reset(): void { this.acc = 0; }
}
