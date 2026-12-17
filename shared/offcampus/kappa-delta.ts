import type { FeatureWindow, Massing, Override, Slab, SlabTone } from "../buildingSpecs";
const slabs: Slab[] = [];
const windows: FeatureWindow[] = [];
const shrubs: NonNullable<Massing["shrubs"]> = [];

function block(u: number, w: number, y: number, width: number, depth: number, h: number, tone: SlabTone) {
  slabs.push({ u: [u - width / 2, u + width / 2], w: [w - depth / 2, w + depth / 2], y0: y, h, tone });
}
const volumes: Massing["volumes"] = [];
const ramps: NonNullable<Massing["ramps"]> = [];
const fences: NonNullable<Massing["fences"]> = [];
const floor = 3.49;

// Raised street front and exposed basement on the west courtyard.
function wing(a: number, b: number, c: number, d: number, gable: boolean) {
  volumes.push({ u: [a, b], w: [c, d], solidWall: "stadiumWhite", roof: gable ? "gable" : "flat",
    roofColor: "slate", eave: 6.44, ridge: gable ? 1.96 : 0, ridgeAlong: "u", gableTone: "white",
    gableRake: true, rakeTone: "white", plainRoof: true });
  const u = (a + b) / 2, w = (c + d) / 2;
  block(u, w, -0.22, b - a + 0.04, d - c + 0.04, 3.63, "blairBuff");
  for (const y of [3.4, 6.33]) block(u, w, y, b - a + 0.17, d - c + 0.17, 0.13, "white");
  for (const x of [a, b]) for (const z of [c, d]) block(x, z, 0, 0.13, 0.13, 6.4, "white");
}
wing(-344.9, -326.2, 37.8, 45.2, true);
wing(-340.6, -326.2, 50.1, 57.9, true);
wing(-338.4, -326.8, 45.2, 50.1, false);
wing(-336.8, -331.4, 35.4, 37.8, false);
volumes.push({ u: [-326.8, -325.34], w: [45.26, 50.04], y0: 6.01, eave: 6.2, roof: "gable",
  ridgeAlong: "u", ridge: 1.22, gableTone: "white", gableRake: true, rakeTone: "white", roofColor: "slate", solidWall: "white" });

for (const w of [41.5, 54]) {
  windows.push({ u: -326.14, w, width: 2.22, height: 3.12, y: 3.64, arch: 1.08,
    columns: 3, trimTone: "white", glassTone: "garlandCurtainDark", transomFraction: 0.65 });
  for (const z of [w - 3.18, w + 3.18]) {
    block(-326.09, z, 0, 0.32, 0.45, 3.18, "blairBuff");
    block(-326.09, z, 3.18, 0.31, 0.44, 3.21, "white");
    block(-326.09, z, 6.14, 0.47, 0.62, 0.22, "stadiumWhite");
  }
  for (const y of [4.12, 4.64, 5.16]) block(-325.958, w, y, 0.045, 1.94, 0.05, "white");
  block(-326.08, w, 7.45, 0.22, 0.46, 0.19, "recIron");
}
for (const [w, half, eave, ridge, front] of [[41.5, 3.7, 6.44, 8.4, -326.2], [54, 3.9, 6.44, 8.4, -326.2], [47.65, 2.39, 6.2, 7.42, -325.34]] as const) {
  for (const left of [true, false]) ramps.push({ axis: "w", u: [front, front + 0.25],
    w: left ? [w - half, w] : [w, w + half], y: left ? [eave, ridge] : [ridge, eave],
    tone: "blairStone", canopyThickness: 0.17 });
}
for (const w of [45.64, 49.66]) {
  block(-325.69, w, floor, 0.4, 0.4, 2.62, "white");
  for (const y of [floor, 5.8]) block(-325.69, w, y, 0.55, 0.55, 0.21, "stadiumWhite");
}
// Recessed porch, paired jamb lights and a deep white cornice (5912).
block(-325.98, 47.65, 5.99, 1.86, 4.86, 0.17, "white");
for (const w of [45.64, 49.66]) {
  block(-325.69, w, floor, 0.54, 0.54, 0.55, "stadiumWhite");
  block(-325.69, w, 5.83, 0.64, 0.64, 0.16, "white");
}
for (const w of [46.12, 49.18]) block(-326.67, w, 4.98, 0.18, 0.15, 0.32, "iron");
for (const w of [46.43, 48.87]) windows.push({ u: -326.72, w, y: 3.68, width: 0.6, height: 1.92, columns: 1, trimTone: "white", glassTone: "stadiumGlass" });
slabs.push({ u: [-326.81, -323.7], w: [44.12, 50.12], y0: 1.5, h: floor - 1.5, tone: "patio", facadeGrade: true });
// Follow the crown of the lawn and join the stair walk on a shared apron.
const approach = [[-323.7, floor], [-320.5, 3.17], [-316.4, 2.54]] as const;
for (const i of [0, 1] as const) {
  const [a, startY] = approach[i], [b, endY] = approach[i + 1]!;
  ramps.push({ u: [a, b], w: [44.12, 45.84], y: [startY, endY], tone: "patio", foundation: true });
  for (const w of [44.2, 45.76]) {
    ramps.push({ u: [a, b], w: [w - 0.08, w + 0.08], y: [startY + 0.14, endY + 0.14], tone: "white", canopyThickness: 0.17 });
  }
}
for (const w of [44.2, 45.76]) fences.push({ points: approach.map(([u]) => [u, w]),
  y: approach.map(([, y]) => y + 0.12), height: 0.86, pitch: 0.13, tone: "white" });
fences.push({ points: [[-326.2, 44.2], [-323.7, 44.2]], y: floor, height: 0.98, pitch: 0.13, tone: "white" });
ramps.push(
  { u: [-320.65, -316.4], w: [45.84, 49.6], y: [3.01, 2.54], tone: "patio" },
  { u: [-316.4, -314.4], w: [44.12, 49.6], y: [2.54, 2.35], tone: "patio" },
  { u: [-314.4, -312], w: [46.36, 49.16], y: [2.35, 2.12], tone: "patio" },
);

// The west bay has a shallow faceted front with windows on both floors.
for (const [u, w, turn] of [[-338.77, 45.83, 30], [-339.1, 47.08, 0], [-339.1, 48.31, 0], [-338.77, 49.52, -30]] as const) {
  slabs.push({ u: [u, u + 0.83], w: [w - 0.74, w + 0.74], turn, y0: 0, h: 6.31, tone: "stadiumTan" });
  for (const y of [0.51, 3.65]) windows.push({ u: u - 0.18, w, turn, flip: true, y, width: 1.13, height: 2.4, columns: 2,
    trimTone: "white", glassTone: "garlandCurtainDark" });
}
block(-338.84, 47.65, 6.25, 1.28, 4.83, 0.17, "white");
for (const [u, w] of [[-344.96, 41.5], [-340.66, 52.12]] as const) {
  for (const y of [1.06, 3.95]) windows.push({ u, w, y, width: 1.64, height: y > 3 ? 1.93 : 1.28,
    flip: true, columns: 2, trimTone: "white", glassTone: "stadiumGlass" });
  block(u, w, 5.98, 0.32, 0.47, 0.16, "recIron");
}
for (const [u, w] of [[-345.7, 40], [-339.68, 58.5], [-335, 34.7]] as const) {
  slabs.push({ u: [u - 0.51, u + 0.51], w: [w - 0.52, w + 0.52], onGround: true, tone: "recPole", h: 0.96, cap: true });
}

// Open steel switchback with a shared half landing and a pitched canopy.
function landing(a: number, b: number, c: number, d: number, top: number) {
  slabs.push({ u: [a, b], w: [c, d], y0: top - 0.12, h: 0.12, tone: "stadiumWhite", facadeGrade: true });
}
landing(-345.45, -344.04, 54.12, 57.46, 1.99);
landing(-341.8, -340.6, 54.12, 57.46, floor);
for (const u of [-345.36, -341.73, -340.75]) for (const w of [54.2, 57.38]) block(u, w, 0.25, 0.11, 0.11, 6.13, "white");
for (const lower of [true, false]) {
  const w = lower ? 54.96 : 56.62;
  const start = 1.99, end = lower ? 0.57 : floor;
  for (let i = 0; i < 8; i++) {
    const a = -344.04 + i * 0.28;
    landing(a, a + 0.28, w - 0.79, w + 0.79, start + (end - start) * (i + 1) / 9);
  }
  for (const z of [w - 0.73, w + 0.73]) {
    ramps.push({ u: [-344.04, -341.8], w: [z - 0.06, z + 0.06], y: [start, end], canopyThickness: 0.22, tone: "stadiumWhite" });
    fences.push({ points: [[-344.04, z], [-341.8, z]], y: [start, end], height: 0.94, pitch: 0.14, tone: "white" });
  }
}
fences.push({ points: [[-344.04, 54.2], [-345.38, 54.2], [-345.38, 57.38], [-344.04, 57.38]], height: 0.94, pitch: 0.14, tone: "white", y: 1.99 });
for (const left of [true, false]) ramps.push({ axis: "w", u: [-345.7, -340.6], w: left ? [53.88, 55.8] : [55.8, 57.72],
  y: left ? [6.36, 7.19] : [7.19, 6.36], canopyThickness: 0.15, tone: "slate" });
for (const w of [54.2, 57.38]) block(-343.08, w, 6.07, 5.02, 0.14, 0.18, "white");

// Courtyard doors, corner downspouts and service meters.
for (const u of [-343.92, -342.75, -341.58, -340.41]) {
  windows.push({ u, w: 45.29, axis: "w", width: 0.88, height: 2.27,
    y: 0.47, columns: 2, trimTone: "white", glassTone: "stadiumGlass" });
}
for (const w of [37.84, 45.11]) block(-345.06, w, 0.07, 0.14, 0.14, 6.32, "white");
for (const u of [-338.8, -337.97]) {
  block(u, 37.5, 0, 0.09, 0.1, 2.45, "recPole");
  block(u, 37.53, 1.24, 0.46, 0.34, 0.84, "recApron");
}
block(-342.21, 37.62, 2.44, 0.6, 0.37, 0.55, "recApron");
block(-344.99, 41.5, 5.99, 0.22, 0.48, 0.19, "recIron");
for (const w of [54.18, 57.4]) block(-345.4, w, 0.03, 0.16, 0.16, 0.58, "recApron");
fences.push({ points: [[-341.8, 57.38], [-340.6, 57.38]], height: 0.93, pitch: 0.14, tone: "white", y: floor });

// Patio tables and slatted chairs beside the garden path.
for (const w of [46.28, 51.4]) {
  block(-342.47, w, 0.31, 0.14, 0.14, 0.71, "iron");
  block(-342.47, w, 1.02, 0.82, 0.84, 0.07, "recIron");
  for (const side of [-1, 1]) {
    const u = -342.47 + side * 0.91;
    const tone = side < 0 ? "calhounOlive" : "recPole";
    block(u, w, 0.71, 0.58, 0.64, 0.09, tone);
    for (const z of [-0.25, 0.25]) for (const x of [-0.23, 0.23]) block(u + x, w + z, 0.31, 0.06, 0.06, 0.4, tone);
    for (let i = -2; i <= 2; i++) block(u + side * 0.28, w + i * 0.124, 0.8, 0.07, 0.09, 0.56, tone);
  }
}
slabs.push({ u: [-344.9, -338.4], w: [45.21, 53.44], y0: -0.13, h: 0.44, tone: "paving", facadeGrade: true });
for (const w of [40.5, 42, 43.5]) shrubs.push({ u: -346.6, w, size: [1.55, 1.13, 1.64] });
for (let u = -345; u < -329; u += 1.4) shrubs.push({ u, w: 59, size: [1.52, 1.04, 1.36] });
// Two low borders and a deeper, curved bed on the flagpole side.
for (const center of [40.92, 53.52]) {
  for (let i = -3; i <= 3; i++) shrubs.push({ u: -322.55, w: center + i * 0.89, size: [1.02, 0.52, 1.06] });
}
for (let i = 0; i < 8; i++) shrubs.push({ u: -317.9 - i * 0.12, w: 50.45 + i * 0.83, size: [1.19, 0.68, 1.08] });
for (const w of [40.75, 53.12]) slabs.push({ u: [-317, -316.49], w: [w - 3.02, w + 3.02], y0: 1.85, h: 0.92, cap: true, facade: "stone_kirkland_plain" });

// Low masonry edges frame the approach without crossing the step or ramp.
for (const w of [40.75, 53.12]) block(-316.74, w, 2.77, 0.61, 6.12, 0.12, "limestone");
// Slatted seat and pole on the south wall, clear of the stair approach.
block(-316.68, 50.65, 2.83, 0.65, 0.65, 0.28, "recTrack");
block(-316.68, 50.65, 3.11, 0.085, 0.085, 7.6, "recPole");
block(-315.98, 53.12, 1.94, 1.05, 6.04, 0.57, "recTrack");
for (let i = 0; i < 40; i++) block(-315.98, 50.2 + 0.15 * i, 2.51, 1.08, 0.139, 0.09, "blairBuff");

export const KD_PLANTERS: { u: number; w: number; y: number }[] = [];
const soil = 3.18;
// Sink all three walls below the lowest corner of each bed.
function retainingWall(u: number, w: number, width: number, depth: number) {
  block(u, w, 0.16, width, depth, 3.16, "stadiumTan");
  block(u, w, 3.32, width + 0.07, depth + 0.07, 0.11, "white");
}
for (const center of [40.92, 53.52]) {
  retainingWall(-323.36, center, 0.34, 6.1);
  for (const side of [-1, 1]) retainingWall(-324.865, center + side * 2.93, 2.67, 0.24);
  slabs.push({ u: [-326.2, -323.53], w: [center - 2.81, center + 2.81],
    y0: soil - 0.22, h: 0.22, tone: "mulch", facadeGrade: true });
  for (let i = -2; i <= 2; i++) {
    KD_PLANTERS.push({ u: -324.37, w: center + i * 1.06, y: soil });
  }
}

export const KD = {
  family: "F9", recipe: "greek-vandy", levels: 2, floorHeight: 3.2, wall: "greek_vandy_paint",
  trim: "white_column", roof: "gable", parapet: false, confidence: "medium", needsPhoto: false, parts: [],
  massing: {
    grid: 58.9, baseH: 0.18, volumes, slabs, ramps, fences, shrubs, featureWindows: windows,
    doors: [
      { u: -326.8, w: 47.65, y: floor, width: 1.78, height: 2.43, glazed: true, arch: 0.68, fanlight: true },
      { u: -340.6, w: 56.62, flip: true, y: floor, width: 1.14, height: 2.38, paint: "cream" },
      { u: -344.9, w: 39.35, flip: true, y: 0.1, width: 1, height: 2.27, paint: "cream" },
    ],
    signs: ["Κ", "Δ"].map((text, i) => ({ u: -326.08, w: 44.27 - i * 0.5, y0: 5.35 - i * 0.5,
      width: 0.53, height: 0.54, text, fg: "#193c32", bg: "#e4e1d9" })),
    stairs: [{ u: -323.7, w: 47.76, width: 3.68, minW: 3.68, y0: 3.01, rise: floor - 3.01, risers: 4, tread: 0.35, bare: true, tone: "paving" }],
    walks: [
      { points: [[-312, 47.76], [-300.55, 47.76]], width: 2.8, tone: "sidewalk" },
      { points: [[-352, 48.9], [-344.7, 48.9]], width: 1.56, tone: "sidewalk" },
      { points: [[-350, 39.33], [-344.9, 39.33]], width: 1.54, tone: "sidewalk" },
    ],
    groundPaint: [
      { points: [[-323.3, 37.9], [-321.9, 38.1], [-321.9, 43.9], [-323.3, 43.9]], layer: 1, tone: "mulch" },
      { points: [[-323.3, 50.48], [-322, 50.48], [-321.7, 56.6], [-323.3, 56.6]], layer: 1, tone: "mulch" },
      { points: [[-317.05, 50], [-317.3, 56.7], [-319.5, 56.7], [-318.37, 50]], layer: 1, tone: "mulch" },
      { points: [[-346, 58], [-326, 58], [-326, 60.7], [-346, 60.7]], layer: 1, tone: "mulch" },
      { points: [[-348, 38], [-345, 38], [-345, 44], [-348, 44]], layer: 1, tone: "mulch" },
    ],
  },
} satisfies Override;
