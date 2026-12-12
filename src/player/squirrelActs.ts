// Squirrel mode things to do, the parts with no scene in them: what turns up in a bin, the E key's tap or hold, where acorns lie
// under a tree, the buried stash, and the lines that pop up. Pure so it can be tested. The system is src/systems/squirrelLife.ts.

export type RGB = readonly [number, number, number];

/** Something a squirrel can come away with. Food is carried in the mouth to eat or bury; junk is dropped on the spot. */
export interface Find { id: string; name: string; kind: "food" | "junk"; color: RGB; line: string; weight: number }

export const BIN_FINDS: readonly Find[] = [
  { id: "bagel", name: "Half a bagel", kind: "food", color: [0.82, 0.62, 0.36], line: "Half a bagel. Still warm. Ish.", weight: 3 },
  { id: "fries", name: "Cold fries", kind: "food", color: [0.95, 0.8, 0.3], line: "A whole handful of cold fries. Jackpot.", weight: 3 },
  { id: "crust", name: "Pizza crust", kind: "food", color: [0.8, 0.55, 0.3], line: "A pizza crust. Somebody's loss is your lunch.", weight: 3 },
  { id: "tender", name: "Chicken tender", kind: "food", color: [0.75, 0.5, 0.25], line: "A lone chicken tender. Legend.", weight: 1 },
  { id: "apple", name: "Apple core", kind: "food", color: [0.85, 0.82, 0.55], line: "An apple core. Mostly core. Still counts.", weight: 2 },
  { id: "cracker", name: "Peanut butter cracker", kind: "food", color: [0.88, 0.7, 0.42], line: "A peanut butter cracker. The good stuff.", weight: 2 },
  { id: "cookie", name: "Cookie (probably)", kind: "food", color: [0.55, 0.36, 0.2], line: "A cookie. Probably. Close enough.", weight: 1 },
  { id: "syllabus", name: "A syllabus", kind: "junk", color: [0.95, 0.95, 0.92], line: "A syllabus. Not edible. You checked twice.", weight: 2 },
  { id: "earbud", name: "One earbud", kind: "junk", color: [0.97, 0.97, 0.97], line: "One earbud. Somebody is having a quiet day.", weight: 1 },
  { id: "cup", name: "Empty cup", kind: "junk", color: [0.9, 0.9, 0.88], line: "An empty cup. You licked the rim anyway.", weight: 2 },
  { id: "ticket", name: "Parking ticket", kind: "junk", color: [0.98, 0.9, 0.5], line: "A parking ticket. Not your problem. You do not drive.", weight: 1 },
  { id: "bluebook", name: "Exam booklet", kind: "junk", color: [0.35, 0.5, 0.8], line: "An old exam booklet. Somebody got a C. It was not you.", weight: 1 },
  { id: "napkins", name: "Napkins", kind: "junk", color: [0.96, 0.96, 0.96], line: "Just napkins. So many napkins.", weight: 2 },
];

export const ACORN: Find = { id: "acorn", name: "Acorn", kind: "food", color: [0.55, 0.36, 0.18], line: "An acorn. The classic.", weight: 1 };

export const BEG_FINDS: readonly Find[] = [
  { id: "cracker", name: "A cracker", kind: "food", color: [0.9, 0.75, 0.45], line: "They tossed you a cracker. Cuteness pays.", weight: 2 },
  { id: "trailmix", name: "Trail mix", kind: "food", color: [0.6, 0.42, 0.25], line: "A pinch of trail mix. They picked out the raisins for you.", weight: 2 },
  { id: "crust", name: "Sandwich crust", kind: "food", color: [0.82, 0.66, 0.42], line: "A sandwich crust. They did not want it anyway.", weight: 1 },
];

export const EAT_LINES: readonly string[] = ["Crunch crunch crunch.", "Delicious. You feel 4% chunkier.", "Gone in seconds. No regrets.", "Cheeks full, heart full."];
export const BURY_LINES: readonly string[] = ["Buried. You will absolutely forget where.", "Tucked away for winter. Or for tomorrow.", "Patted down. Nobody saw. Probably."];
export const PAVED_LINES: readonly string[] = ["You try to bury it in the pavement. The pavement wins.", "That is concrete. Find some dirt."];
export const BITE_LINES: readonly string[] = ["Chomp! Ankle acquired.", "A clean nip. They yelped like a squeaky toy.", "Bitten. They will be telling their friends about this."];
export const BOOT_LINES: readonly string[] = ["Booted. Undignified, but unhurt.", "Punted into a roll. You meant to do that."];
export const UNSTASH_LINES: readonly string[] = ["Found an old stash! Past you is a genius.", "Dug up a snack you buried. Still good. Mostly."];
export const EMPTY_BIN_LINES: readonly string[] = ["Picked clean. Another squirrel got here first.", "Nothing left in this one."];

/** A line from a list, r in [0, 1). */
export const pickLine = (lines: readonly string[], r: number): string => lines[Math.min(lines.length - 1, Math.floor(r * lines.length))]!;

/** A weighted pick, r in [0, 1). */
export function pickFind(r: number, list: readonly Find[] = BIN_FINDS): Find {
  const total = list.reduce((s, f) => s + f.weight, 0);
  let left = r * total;
  for (const f of list) { if ((left -= f.weight) < 0) return f; }
  return list[list.length - 1]!;
}

/** Index of the nearest point within reach of (x, z), or -1. skip leaves points out. */
export function nearestWithin(points: readonly { x: number; z: number }[], x: number, z: number, reach: number, skip?: (i: number) => boolean): number {
  let best = -1, near = reach;
  points.forEach((p, i) => {
    const d = Math.hypot(p.x - x, p.z - z);
    if (d <= near && !skip?.(i)) { best = i; near = d; }
  });
  return best;
}

/** The E key read as a tap (let go before holdSec) or a hold (kept down to holdSec, fires once). */
export interface UseKey { down: number; fired: boolean }
export const newUseKey = (): UseKey => ({ down: -1, fired: false });

export function stepUse(k: UseKey, held: boolean, dt: number, holdSec: number): { key: UseKey; tap: boolean; hold: boolean } {
  if (held) {
    const down = k.down < 0 ? 0 : k.down + dt;
    const hold = !k.fired && down >= holdSec;
    return { key: { down, fired: k.fired || hold }, tap: false, hold };
  }
  const tap = k.down >= 0 && !k.fired;
  return { key: newUseKey(), tap, hold: false };
}

/** A repeatable hash in [0, 1). */
export const hash01 = (a: number, b: number): number => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

/** Where the acorns under one tree lie: 0 to perTree of them in a ring around the trunk, the same every time for that tree. */
export function acornsFor(tree: number, tx: number, tz: number, perTree: number, ringMin: number, ringMax: number): { x: number; z: number }[] {
  const n = Math.floor(hash01(tree, 1) * (perTree + 1));
  return Array.from({ length: n }, (_, k) => {
    const a = hash01(tree, 10 + k) * Math.PI * 2, r = ringMin + (ringMax - ringMin) * hash01(tree, 20 + k);
    return { x: tx + Math.sin(a) * r, z: tz + Math.cos(a) * r };
  });
}

/** A snack buried at (x, z). */
export interface Cache { x: number; z: number; id: string }

/** Adds a cache, forgetting the oldest past max, the way real squirrels do. */
export const addCache = (list: readonly Cache[], c: Cache, max: number): Cache[] => [...list, c].slice(-max);

/** Takes the cache at index i out. */
export const takeCache = (list: readonly Cache[], i: number): Cache[] => list.filter((_, k) => k !== i);

/** Lifetime squirrel counts, kept in the save. */
export interface SquirrelStats { bites: number; bins: number; eaten: number; buried: number; dugUp: number; begged: number }
export const newStats = (): SquirrelStats => ({ bites: 0, bins: 0, eaten: 0, buried: 0, dugUp: 0, begged: 0 });

/** Height of a hop from the ground to a rim and back: a parabola peaking a little above the higher end, u in [0, 1]. */
export function hopArc(from: number, to: number, u: number, peak = 0.15): number {
  const t = Math.min(1, Math.max(0, u));
  return from + (to - from) * t + 4 * peak * t * (1 - t);
}
