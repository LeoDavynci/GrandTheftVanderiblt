import type { Massing, SlabTone } from "../buildingSpecs";

// Trim overlaps the cut by 1 cm to seal the joint even at grazing angles.
export function windowFrame(
  cuts: NonNullable<Massing["windowCuts"]>,
  panel: (x: number, y: number, width: number, h: number, tone: SlabTone, offset: number, depth: number) => void,
  axis: "u" | "w", plane: number, x: number, y: number, width: number, height: number,
  trim: SlabTone, glass: SlabTone, inset: number,
) {
  cuts.push({
    u: axis === "w" ? x : plane,
    w: axis === "w" ? plane : x,
    y: y + 0.01, width: width - 0.02, height: height - 0.02,
  });
  // Outer jambs return into the wall. A narrower inner sash sits just ahead of the glass.
  function surround(border: number, thickness: number, tone: SlabTone, face: number) {
    const depth = inset + face + 0.02;
    const w = width - 2 * border, h = height - 2 * border;
    for (const side of [-1, 1]) {
      panel(x + side * (w - thickness) / 2, y + border, thickness, h, tone, face - depth / 2, depth);
      panel(x, y + border + (side < 0 ? 0 : h - thickness), w - 2 * thickness, thickness, tone, face - depth / 2, depth);
    }
  }
  surround(0, 0.065, trim, 0.018);
  surround(0.065, 0.045, "white", -inset + 0.035);
  panel(x, y + 0.11, width - 0.22, height - 0.22, glass, -inset - 0.01, 0.02);
}
