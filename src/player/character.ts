export type RGB = readonly [number, number, number];

// Player look chosen on the character screen. Indexes point into the palettes so a save stays tiny.
export interface Look { female: boolean; hoodie: boolean; hair: number; cloth: number }

const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

export const HAIR_COLORS: readonly RGB[] = ["#2b1d16", "#0f0f0f", "#4a2f1e", "#7a5232", "#b07a44", "#dcb868", "#8a3a1c", "#b9b9b3", "#e08aab", "#4a74c9"].map(hex);
export const CLOTH_COLORS: readonly RGB[] = ["#a3151f", "#efe9e0", "#1f2125", "#6b7580", "#26407a", "#2f7d5a", "#d9a21f", "#d4602f", "#6a4a9a", "#6fb0d8", "#e49abb", "#5a3f2b"].map(hex);

export const defaultLook = (): Look => ({ female: false, hoodie: true, hair: 0, cloth: 4 });

/** Fills gaps and clamps indexes so an old or hand-edited save can never index outside a palette. */
export function normalizeLook(raw?: Partial<Look> | null): Look {
  const d = defaultLook();
  const idx = (v: unknown, n: number, fallback: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < n ? (v as number) : fallback);
  return {
    female: typeof raw?.female === "boolean" ? raw.female : d.female,
    hoodie: typeof raw?.hoodie === "boolean" ? raw.hoodie : d.hoodie,
    hair: idx(raw?.hair, HAIR_COLORS.length, d.hair),
    cloth: idx(raw?.cloth, CLOTH_COLORS.length, d.cloth),
  };
}
