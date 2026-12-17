// The player's progress counters and finds, and how two copies of them (this browser and the account) combine. Pure.
import type { SaveData } from "./save";

/** Totals and records. For each, the larger of two copies is the right one. */
const NUMBERS = ["timePlayedSec", "distanceM", "websSwung", "bonks", "crashes", "topSpeedMps", "highestM"] as const;
export type Stats = Required<Pick<SaveData, (typeof NUMBERS)[number] | "discovered" | "goldenSquirrels">>;

export function statsOf(s: Partial<Stats>): Stats {
  const out = { discovered: s.discovered ?? [], goldenSquirrels: s.goldenSquirrels ?? [] } as Stats;
  for (const k of NUMBERS) out[k] = s[k] ?? 0;
  return out;
}

/** Nothing earned is ever lost: the larger of each number and everything found by either copy. */
export function mergeStats(a: Partial<Stats> | null, b: Partial<Stats> | null): Stats {
  const x = statsOf(a ?? {}), y = statsOf(b ?? {}), out = statsOf(x);
  for (const k of NUMBERS) out[k] = Math.max(x[k], y[k]);
  out.discovered = [...new Set([...x.discovered, ...y.discovered])];
  out.goldenSquirrels = [...new Set([...x.goldenSquirrels, ...y.goldenSquirrels])];
  return out;
}

/** Whether the account copy `cloud` already holds everything in `merged`, to the whole number. */
export function sameStats(merged: Stats, cloud: Stats | null): boolean {
  return !!cloud && NUMBERS.every((k) => Math.floor(merged[k]) === Math.floor(cloud[k]))
    && merged.discovered.length === cloud.discovered.length && merged.goldenSquirrels.length === cloud.goldenSquirrels.length;
}
