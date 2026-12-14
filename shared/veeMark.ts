import type { FittedSign } from "./buildingSpecs";

// The Vanderbilt V, kept in one place so every use matches. Drawn by hand from street photos, no image file.

/** Outline as fractions of the V's box: x from the left, y from the top. About 1.4 wide to 1 high in the world. */
export const VEE_OUTLINE: readonly (readonly [number, number])[] = [
  [0.02, 0.03], [0.42, 0.03], [0.42, 0.17], [0.34, 0.17], [0.5, 0.67], [0.66, 0.17], [0.58, 0.17], [0.58, 0.03],
  [0.98, 0.03], [0.98, 0.17], [0.9, 0.17], [0.62, 0.97], [0.38, 0.97], [0.1, 0.17], [0.02, 0.17],
];

export const VEE_COLORS = { fill: "#dccb93", outline: "#1d2433" } as const;
export const VEE_ASPECT = 1.4;

/** A wall mounted V for Massing.signs: (u, w) its centre on the wall face, y0 its bottom, height in meters. */
export function veeSign(at: Pick<FittedSign, "u" | "w" | "y0" | "height" | "axis" | "flip">): FittedSign {
  return { ...at, width: at.height * VEE_ASPECT, text: "", motif: "vee", bg: "transparent", fg: VEE_COLORS.fill, border: VEE_COLORS.outline };
}
