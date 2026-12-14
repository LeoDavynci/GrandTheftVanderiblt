// Pure: the numbers in a config block that a slider can drive, and what was changed. Used by the dev tuning panel.

export interface Tunable { path: string; get: () => number; set: (v: number) => void; start: number; min: number; max: number }

/** A slider range around a starting value: zero to a few times it, mirrored for negative values, -1 to 1 for zero. */
export function rangeFor(v: number): { min: number; max: number } {
  if (v === 0) return { min: -1, max: 1 };
  const m = Math.abs(v) * 3;
  return v > 0 ? { min: 0, max: m } : { min: -m, max: 0 };
}

/** Every number inside `block`, nested objects included (path "a.b.c"). Arrays, strings and booleans are left alone. */
export function tunablesOf(block: object, prefix: string): Tunable[] {
  const out: Tunable[] = [];
  const o = block as Record<string, unknown>;
  for (const key of Object.keys(o)) {
    const v = o[key], path = `${prefix}.${key}`;
    if (typeof v === "number") out.push({ path, get: () => o[key] as number, set: (n) => { if (Number.isFinite(n)) o[key] = n; }, start: v, ...rangeFor(v) });
    else if (v && typeof v === "object" && !Array.isArray(v)) out.push(...tunablesOf(v, path));
  }
  return out;
}

/** The changed values as "path: value" lines, ready to paste back into the config. */
export function changedLines(list: readonly Tunable[]): string {
  return list.filter((t) => t.get() !== t.start).map((t) => `${t.path}: ${t.get()}`).join("\n");
}
