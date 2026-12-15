// Small builders shared by the Medical Center North massing files. Grid 6.3: u runs north, w runs east.
// Heights are above the building base, which is the low ground at the north east corner. Ground over the base (terrain bins):
// about 13 at the Round Wing, 11 along the south west wing and drive circle, 7 in the courts, 2 to 5 along 21st Ave S.
import type { FeatureWindow, Massing, Slab, SlabTone, Volume } from "./buildingSpecs";

export const MCN_GRID = 6.3;
/** One part of the complex: the Massing fields it adds. */
export type Part = Pick<Massing, "volumes" | "slabs" | "canted" | "featureWindows" | "doors" | "signs" | "walks" | "finials" | "pavements" | "shrubs">;

type Span = [number, number];
export type Face = "n" | "s" | "e" | "w";

/** Doubles each stone band upward: the photos show courses about 0.4 m tall, more than the shared band height. */
const thick = (v: Volume): Volume => ({ ...v, bands: v.bands?.flatMap((y) => [y, y + 0.15]) });

/** A 1920s brick block: white framed windows, stone coping, brick to grade, stone bands at the given heights. */
export function brick(u: Span, w: Span, eave: number, floors: number, extra: Partial<Volume> = {}): Volume {
  return thick({ u, w, eave, floors, roof: "flat", bayWidth: 2.8, blankFacade: "brick_mcn_plain", bands: [eave - 0.45], coping: true, ...extra });
}

/** Brick with no window tile: blank walls, or walls that carry fitted windows. */
export const plain = (u: Span, w: Span, eave: number, extra: Partial<Volume> = {}): Volume =>
  thick({ u, w, eave, roof: "flat", facade: "brick_mcn_plain", blankFacade: "brick_mcn_plain", bands: [eave - 0.45], unbrokenBands: true, coping: true, ...extra });

export const box = (u: Span, w: Span, y0: number, h: number, tone: SlabTone, turn?: number): Slab =>
  ({ u, w, y0, h, tone, ...(turn === undefined ? {} : { turn }) });

/** A slab standing proud of a wall face: `at` is the wall line, [a, b] the run along it. */
export function onFace(face: Face, at: number, [a, b]: Span, y0: number, h: number, depth: number, tone: SlabTone): Slab {
  const out: Span = face === "n" || face === "e" ? [at, at + depth] : [at - depth, at];
  return face === "n" || face === "s" ? box(out, [a, b], y0, h, tone) : box([a, b], out, y0, h, tone);
}

/** A fitted white framed window centred at `c` along a wall face. */
export function win(face: Face, at: number, c: number, y: number, width: number, height: number, extra: Partial<FeatureWindow> = {}): FeatureWindow {
  const along = face === "n" || face === "s";
  return { u: along ? at : c, w: along ? c : at, axis: along ? "u" : "w", flip: face === "s" || face === "w", y, width, height,
    trimTone: "white", columns: 2, depth: 0.08, ...extra };
}

/** Rooftop plant: a grey cabinet with a darker louvre cap. Estimated sizes, read off the Google Earth frames. */
export const unit = (u: number, w: number, du: number, dw: number, roof: number, h = 1.3): Slab[] => [
  box([u - du / 2, u + du / 2], [w - dw / 2, w + dw / 2], roof, h, "recUnit"),
  box([u - du / 2 + 0.3, u + du / 2 - 0.3], [w - dw / 2 + 0.3, w + dw / 2 - 0.3], roof + h, 0.15, "recSlot"),
];

/** A sheet metal duct run on a roof. */
export const duct = (u: Span, w: Span, roof: number): Slab => box(u, w, roof + 0.35, 0.7, "ingramMetal");
