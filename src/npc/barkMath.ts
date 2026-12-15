// Pure: where a line sits in the atlas, which pool slot a new bark takes, and how a bark fades. No Babylon imports so Vitest can run it.

/** Texture coordinates of cell index in an atlas of cols columns and rows rows, filled left to right then top to bottom. v runs up from the bottom of the texture. */
export function atlasCell(index: number, cols: number, rows: number): { u0: number; v0: number; u1: number; v1: number } {
  const c = index % cols, r = Math.floor(index / cols);
  return { u0: c / cols, u1: (c + 1) / cols, v1: 1 - r / rows, v0: 1 - (r + 1) / rows };
}

/** Rows an atlas needs for count lines. */
export const atlasRows = (count: number, cols: number): number => Math.max(1, Math.ceil(count / cols));

/** Which pool slot a new bark at camera distance d takes. A free slot first; with none free the farthest one, but only if it is farther than d. -1 drops the bark. */
export function chooseSlot(busy: readonly boolean[], dist: readonly number[], d: number): number {
  let far = -1, farD = d;
  for (let i = 0; i < busy.length; i++) {
    if (!busy[i]) return i;
    if (dist[i]! > farD) { far = i; farD = dist[i]!; }
  }
  return far;
}

/** Opacity 0..1 at age seconds of a bark that lives life seconds: up over fadeIn, held, then down over fadeOut. */
export function barkAlpha(age: number, life: number, fadeIn: number, fadeOut: number): number {
  if (age <= 0 || age >= life) return 0;
  return Math.min(1, age / fadeIn, (life - age) / fadeOut);
}

/** World width of a bark's plate: base up close, wider with distance so the text stays readable. */
export const plateWidth = (dist: number, base: number, from: number, grow: number): number => base + Math.max(0, dist - from) * grow;
