import type { FeatureWindow, Slab, SlabTone, Volume } from "./buildingSpecs";

const windows: FeatureWindow[] = [], slabs: Slab[] = [], volumes: Volume[] = [];

// A horizontal strip tangent to a wall. Turn is measured clockwise from +u.
function strip(u: number, w: number, turn: number, span: number, y0: number, h: number, depth: number, tone: SlabTone = "limestone") {
  slabs.push({ u: [u - depth / 2, u + depth / 2], w: [w - span / 2, w + span / 2], turn, y0, h, tone });
}

// IMG_5628–30. The dining windows continue around the three exposed faces of
// the octagon. Retain the open bell chamber, lantern and narrower return light.
for (const [u, w, turn, width] of [
  [-90.45, -47.58, 90, 3.6], [-93.485, -48.815, 135, 3.49], [-94.72, -52.04, 180, 3.98],
] as const) {
  const angle = turn * Math.PI / 180;
  const pane = width * 0.7;
  windows.push({ u, w, turn, y: 4.12, width: pane, height: 7.32, columns: 2, profile: "oriel", trimTone: "limestone" });
  strip(u, w, turn, pane, 9.54, 0.15, 0.42);
  strip(u, w, turn, width, 11.54, 0.19, 0.43);
  strip(u, w, turn, width, 13.66, 0.27, 0.46);
  strip(u, w, turn, 2.1, 2.53, 1.04, 0.43);
  strip(u, w, turn, 1.8, 2.67, 0.76, 0.46, "stone");
  for (const sign of [-1, 1]) {
    const offset = sign * width * 0.423;
    for (let i = 0; i < 22; i++) {
      const tone = (["calhounOchre", "stone", "paving", "limestone", "patio"] as const)[(i * 3 + sign + 1) % 5]!;
      strip(u - Math.sin(angle) * offset, w + Math.cos(angle) * offset, turn,
        width * 0.15 + (i > 16 && i % 2 ? 0.17 : 0), 4.03 + i * 0.435, 0.43, 0.34, tone);
    }
  }
}

// IMG_5631–32. On 23rd Avenue the lower windows are triplets. The oriel
// to their right has a wider projecting base, dark transom and three lights above.
for (const w of [-62.75, -59.63]) {
  windows.push({ u: -93.15, w, y: 5.05, width: 2.76, height: 5, flip: true, arch: 1.38,
    columns: 3, profile: "tracery", lancets: true, diamondLights: true });
}
for (const w of [-80.46, -76.5]) {
  windows.push({ u: -95.03, w, y: 5.35, width: 2.19, height: 2.32, flip: true, arch: 0.65,
    columns: 3, profile: "tracery", lancets: true });
  windows.push({ u: -95.03, w, y: 9.03, width: 1.29, height: 2.6, flip: true, columns: 1, profile: "sash" });
}
strip(-95.03, -78.48, 180, 1.07, 9.01, 2.64, 0.32);
strip(-95.03, -78.48, 180, 0.85, 9.2, 2.26, 0.39, "stone");
for (const w of [-71.25, -68.7, -66.15]) {
  windows.push({ u: -95.15, w, y: 12.65, width: 1.34, height: 2.52, flip: true, columns: 1, profile: "sash" });
}
for (const [y, span, depth] of [[4.47, 2.9, 0.78], [4.79, 3.37, 1.23], [5.1, 3.89, 1.8],
  [10.66, 3.65, 1.83], [12.3, 3.9, 1.88], [12.54, 3.7, 1.61], [16.06, 7.2, 0.22]] as const) {
  strip(-95.15, -68.7, 180, span, y, 0.25, depth);
}
for (const w of [-73.24, -64.02, -57.76]) strip(-95.03 + (w > -64.3 ? 1.88 : 0), w, 180, 0.13, 3, 11.9, 0.29, "iron");

// IMG_5615–17. The historic red brick continues around Kirkland Circle.
// Skin just the exposed wall to keep the contrasting courtyard masonry.
for (const [u, left, right] of [[23.43, -107.4, -95.67], [22.45, -95.67, -70.55], [23.57, -70.55, -61.37]] as const) {
  slabs.push({ u: [u - 0.02, u + 0.084], w: [left, right], y0: 2.34, h: 18.11, facade: "brick_peabody_plain" });
  for (const y of [3.09, 7.85, 12.05, 20.22]) strip(u, (left + right) / 2, 0, right - left, y, 0.14, 0.24, "terracotta");
  const stations = u === 22.45 ? [-94.48, -90.04, -88.58, -86.1, -84.62, -82.1, -80.67, -75.15, -73.66, -71.65]
    : u === 23.43 ? [-105.85, -103.45, -101.99, -100.53, -99.07, -97.21] : [-69.48, -67.18, -65.76, -63.32];
  for (const w of stations) {
    for (const y of [8.34, 12.56, 16.91]) {
      windows.push({ u: u + 0.08, w, y, width: 0.96, height: 2.45, arch: y === 12.56 ? 0.52 : 0,
        columns: 1, trimTone: "iron", transomFraction: 0.48 });
      strip(u, w, 0, 1.11, y - 0.11, 0.11, 0.32, "terracotta");
    }
    if (u !== 22.45) windows.push({ u: u + 0.08, w, y: 3.84, width: 0.95, height: 2.73,
      arch: 0.48, columns: 1, trimTone: "iron", transomFraction: 0.48 });
  }
}
for (const w of [-92.2, -77.55]) {
  volumes.push({ u: [19.3, 23.05], w: [w - 2.06, w + 2.06], y0: 19.84, eave: 20.55,
    roof: "gable", ridgeAlong: "u", ridge: 2.82, facade: "brick_peabody_plain", gableTone: "divinityBrick", gableRake: true });
  strip(23.01, w, 0, 2.63, 20.12, 0.17, 0.37, "iron");
}
export const ebiPerimeter = { windows, slabs, volumes };
