import type { FeatureWindow, FittedBeam, Massing, Slab, Volume } from "./buildingSpecs";

// Residence 7, 1211 Stevenson Center Lane. The university campus GIS photo
// shows one tall row of windows and a steep cap above the arched doorway.
// The old OSM box includes open space behind the house. Follow the actual
// cross gables and the narrow service ell in the half-metre roof returns.
const deck = 1.49;
const eave = 5.87;
const front = -42.46;
const bay = 450.33;
const entry = 445.81;
const porch = -43.3;
const shell = {
  facade: "brick_garland_plain", roof: "gable", roofColor: "slateBlue",
  smoothRoof: true, roofSoffit: true, eaveOver: 0.29, gableTone: "divinityBrick",
  rakeTone: "bensonTrim", gableTrim: 0.17, bands: [], floors: 1,
} as const satisfies Partial<Volume>;
const arched = {
  width: 0.92, height: 2.81, y: 1.98, trim: 0.065, arch: 0.17, columns: 1,
  transomFraction: 0.48, trimTone: "buttrickBronzeCast", glassTone: "olinGlass",
} as const;
const sash: FeatureWindow[] = [];
const joinery: Slab[] = [];
const braces: FittedBeam[] = [];

// Corbels sit under the two pitched bargeboards on the street and side gables.
for (const side of [-1, 1]) {
  for (const offset of [0.51, 1.39, 2.28, 3.09]) {
    const y0 = eave + 1.86 - offset * 0.65;
    const w = bay + offset * side, u = -51.74 + offset * side;
    joinery.push(
      { u: [front - 0.04, front + 0.24], w: [w - 0.09, w + 0.09], y0, h: 0.36, tone: "bensonTrim" },
      { u: [u - 0.09, u + 0.09], w: [455.53, 455.8], y0, h: 0.36, tone: "bensonTrim" },
    );
  }
  braces.push(
    { from: [front + 0.15, bay, 8.15], to: [front + 0.15, bay + 3.38 * side, eave], width: 0.19, depth: 0.19, tone: "bensonTrim" },
    { from: [-51.74, 455.73, 8.15], to: [-51.74 + 3.38 * side, 455.73, eave], width: 0.19, depth: 0.19, tone: "bensonTrim" },
  );
  // The two side faces of the white oriel meet at a shallow angle.
  sash.push({ ...arched, u: -42.1, w: bay + side * 0.74, turn: 25.94 * side,
    width: 1.28, height: 3.12, y: 1.82, arch: 0.53, trim: 0.065, trimTone: "zerfossRust" });
}
for (const [u, w] of [[-44.24, 453.45], [-47.12, 453.45], [-52.41, 455.6], [-51.07, 455.6],
  [-57.71, 453.12], [-63.53, 453.12], [-67.31, 453.12]] as const) {
  sash.push({ ...arched, u, w, axis: "w", trimTone: "bensonTrim" });
  joinery.push({ u: [u - 0.59, u + 0.59], w: [w - 0.04, w + 0.2], y0: 1.82, h: 0.16, tone: "bensonTrim" });
}
for (const w of [439.54, 442.34]) sash.push({ ...arched, u: -46.65, w, arch: 0.43, height: 2.69 });
for (const w of [446.2, 448.92, 451.41]) sash.push({ ...arched, u: -70.36, w, flip: true, height: 2.43 });
for (const u of [-67.8, -64.58, -61.36]) sash.push({ ...arched, u, w: 444.46, axis: "w", flip: true, height: 2.43 });
for (const u of [-53.57, -50.6, -47.77]) sash.push({ ...arched, u, w: 438.05, axis: "w", flip: true });
for (const u of [-58.53, -56.15]) sash.push({ ...arched, u, w: 435.87, axis: "w", flip: true, height: 2.24 });

const posts = [438.34, 441.12, 443.82];
for (const w of posts) {
  joinery.push(
    { u: [porch - 0.13, porch + 0.13], w: [w - 0.13, w + 0.13], y0: deck, h: 3.03, tone: "bensonTrim" },
    { u: [porch - 0.19, porch + 0.19], w: [w - 0.19, w + 0.19], y0: deck, h: 1.1, tone: "bensonTrim" },
    { u: [porch - 0.23, porch + 0.23], w: [w - 0.23, w + 0.23], y0: 4.35, h: 0.16, tone: "bensonTrim" },
  );
  for (const d of [-1, 1]) {
    if ((w === posts[0] && d < 0) || (w === posts[2] && d > 0)) continue;
    braces.push({ from: [porch, w, 3.79], to: [porch, w + d * 0.64, 4.55], width: 0.105, depth: 0.11, tone: "bensonTrim" });
  }
}
// Criss-cross grille below the porch. Short rails are part of the fascia.
for (let i = 0; i < 17; i++) {
  const w = 438.43 + 0.303 * i;
  for (const side of [-1, 1]) {
    braces.push({ from: [-43.01, w + side * 0.29, 0.56], to: [-43.01, w - side * 0.29, 1.22],
      width: 0.043, depth: 0.05, tone: "bensonTrim" });
  }
}
for (const y0 of [deck + 0.12, deck + 0.98]) {
  joinery.push({ u: [porch - 0.1, porch + 0.1], w: [438.3, 443.82], y0, h: 0.115, tone: "bensonTrim" });
}
for (let i = 1; i < 31; i++) {
  const w = 438.32 + i * 0.177;
  joinery.push({ u: [porch - 0.043, porch + 0.043], w: [w - 0.043, w + 0.043], y0: deck + 0.23, h: 0.76, tone: "bensonTrim" });
}

for (const [a, b] of [[436.39, 444.54], [447.08, 455.84]] as const) {
  const count = Math.round((b - a) / 0.16);
  for (let i = 0; i <= count; i++) {
    const w = a + i * (b - a) / count;
    joinery.push({ u: [-38.47, -38.43], w: [w - 0.02, w + 0.02], h: 0.18, onGround: true, rise: 0.765, tone: "iron" });
  }
}
export const STUDENT_WELLBEING: Massing = {
  grid: 83.9, baseH: 1.28, baseTone: "stone", baseWarm: true, closedEaves: true,
  volumes: [
    { ...shell, u: [-70.36, -54.9], w: [444.46, 453.12], eave: 5.58, ridge: 2.29, ridgeAlong: "u" },
    { ...shell, u: [-54.9, -48.58], w: [438.05, 455.6], eave, ridge: 2.28, ridgeAlong: "w" },
    { ...shell, u: [-48.58, front], w: [447.21, 453.45], eave, ridge: 2.25, ridgeAlong: "u" },
    { ...shell, u: [-48.58, -46.65], w: [438.05, 444.2], eave: 5.27, ridge: 1.43, ridgeAlong: "w", roof: "hip" },
    { ...shell, u: [-60.26, -54.9], w: [435.87, 444.46], eave: 4.9, ridge: 1.5, ridgeAlong: "w" },
    // Square vestibule and four-sided slate spire with a pinched finial.
    { ...shell, u: [-48.58, -43.77], w: [444.2, 447.21], eave: 7.15, roof: "flat",
      turretRoof: [[0.11, 1.18, "bensonTrim"], [0.28, 1.18, "white"], [0.39, 0.95, "bensonTrim"],
        [4.05, 0.055, "stadiumCharcoal"], [4.22, 0.055, "iron"], [4.27, 0.16, "iron"],
        [4.4, 0.06, "iron"], [4.46, 0.085, "iron"], [4.66, 0, "iron"]] },
    // Projecting two-light bay. Its two panes meet at the central stile.
    { u: [front, -41.74], w: [448.85, 451.81], eave: 1.28, roof: "flat", solidWall: "stone",
      outline: [[front, 448.85], [-41.74, bay], [front, 451.81]] },
    { u: [front, -41.74], w: [448.85, 451.81], y0: 1.28, eave: 1.68, roof: "flat", solidWall: "brick",
      outline: [[front, 448.85], [-41.74, bay], [front, 451.81]] },
    { u: [front, -41.74], w: [448.85, 451.81], y0: 1.68, eave: 5.24, roof: "flat", solidWall: "white",
      outline: [[front, 448.85], [-41.74, bay], [front, 451.81]],
      turretRoof: [[0.12, 1.12, "bensonTrim"], [0.23, 1.14, "white"], [0.57, 0.18, "buttrickBronze"], [0.59, 0, "buttrickBronze"]] },
  ],
  featureWindows: [
    ...sash,
    { u: front + 0.1, w: bay, y: 6.03, width: 0.62, height: 0.62, round: true, trimTone: "bensonTrim", glassTone: "stone" },
    { u: -51.74, w: 455.7, axis: "w", y: 6.03, width: 0.62, height: 0.62, round: true, trimTone: "bensonTrim", glassTone: "stone" },
  ],
  doors: [
    { name: "Center for Student Wellbeing", u: -43.77, w: entry, y: deck, width: 1.93, height: 3.61, arch: 0.95, glazed: true },
    { u: -60.62, w: 453.12, axis: "w", y: 0.61, width: 1.16, height: 2.49, glazed: true, paint: "cream" },
  ],
  hoods: [{
    u: -43.77, w: entry, y: deck, width: 2.57, height: 3.94, frameTone: "bensonTrim",
    opening: { width: 1.94, height: 3.62, spring: 2.66, orders: 3, step: 0.096, depthStep: 0.045 },
  }],
  slabs: [
    ...joinery,
    { u: [-61.71, -59.53], w: [453.12, 454.38], y0: 0, h: 0.61, tone: "stone", foundation: true, facadeGrade: true },
    { u: [-46.65, -43.06], w: [438.04, 444.2], y0: -0.18, h: deck - 0.07, tone: "divinityBrick", foundation: true, facadeGrade: true },
    { u: [-46.65, -42.95], w: [437.98, 444.2], y0: deck - 0.25, h: 0.25, tone: "bensonTrim", facadeGrade: true },
    { u: [-43.54, -42.85], w: [437.84, 444.2], y0: 4.49, h: 0.32, tone: "bensonTrim" },
    { u: [-43.61, -42.79], w: [437.8, 444.2], y0: 4.81, h: 0.1, tone: "white" },
    { u: [-43.1, -42.99], w: [441.48, 443.73], y0: 1.59, h: 0.88, tone: "stone" },
    { u: [-43.89, -43.66], w: [444.18, 447.22], y0: 5.54, h: 0.18, tone: "bensonTrim" },
    { u: [-43.8, -43.66], w: [444.15, 447.27], y0: 5.72, h: 0.075, tone: "buttrickBronze" },
  ],
  beams: braces,
  ramps: [
    { u: [-61.71, -59.53], w: [454.38, 457.65], axis: "w", y: [0.61, 0.23], foundation: true, tone: "stone" },
    { u: [-46.65, -42.79], w: [437.8, 444.24], y: [5.72, 4.92], canopyThickness: 0.15, tone: "stadiumCharcoal" },
    { u: [-62.32, -59.02], w: [453.12, 454.68], axis: "w", y: [3.92, 3.63], canopyThickness: 0.13, tone: "slate" },
  ],
  stairs: [{ u: -43.77, w: entry, width: 2.19, minW: 2.19, y0: 0.35, rise: deck - 0.35, landing: 1.13, risers: 7, light: true, rails: true, bare: true }],
  fences: [
    { points: [[-38.45, 455.84], [-38.45, 447.08]], pitch: 0.16, height: 0.84, ornament: 0.5, scroll: true },
    { points: [[-38.45, 444.54], [-38.45, 436.39]], pitch: 0.16, height: 0.84, ornament: 0.5, scroll: true },
    { points: [[porch, 438.34], [-46.65, 438.34]], pitch: 0.15, y: deck, height: 1.06, tone: "bensonTrim" },
  ],
  walks: [
    { points: [[-40.99, entry], [-34.47, entry]], width: 2.05, tone: "sidewalk" },
    { points: [[-40.04, entry], [-40.04, 456.91], [-42.13, 460.56], [-45.71, 465.39]], width: 1.49, tone: "sidewalk" },
    { points: [[-60.62, 457.65], [-60.62, 461.98]], width: 1.48, tone: "sidewalk" },
  ],
  signs: [{ u: -42.96, w: 442.605, y0: 1.61, width: 2.19, height: 0.84,
    text: "Center for", subtitle: "Student Wellbeing", bg: "#e3cd92", fg: "#382718", border: "#b8a06a" }],
};
