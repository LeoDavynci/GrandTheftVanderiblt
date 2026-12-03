// Pure helpers for the UI so they can be unit tested without a DOM.
export type HeatLevel = 0 | 1 | 2 | 3;

const HEAT: Record<HeatLevel, { name: string; note: string }> = {
  0: { name: "Clear", note: "" },
  1: { name: "Noticed", note: "Someone is filming" },
  2: { name: "Reported", note: "Campus safety dispatched" },
  3: { name: "Chased", note: "Break line of sight" },
};

export const heatInfo = (level: HeatLevel) => HEAT[level];

// hour is 0..24 (fractional). Wraps so 24.5 reads as 12:30 AM.
export function formatClock(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  let whole = Math.floor(h);
  let min = Math.floor((h - whole) * 60);
  if (min === 60) { min = 0; whole = (whole + 1) % 24; }
  const h12 = whole % 12 === 0 ? 12 : whole % 12;
  return `${h12}:${String(min).padStart(2, "0")} ${whole < 12 ? "AM" : "PM"}`;
}

export function loadPercent(done: number, total: number): number {
  if (!(total > 0)) return 0;
  return Math.round(Math.min(1, Math.max(0, done / total)) * 100);
}

export const clamp = (v: number, [lo, hi]: readonly [number, number] | readonly number[]): number =>
  Math.min(hi as number, Math.max(lo as number, v));
