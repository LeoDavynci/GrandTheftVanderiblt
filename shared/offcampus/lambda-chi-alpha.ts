import type { FeatureWindow, FittedBeam, Massing, Override, Slab, SlabTone } from "../buildingSpecs";

const slabs: Slab[] = [];
const windows: FeatureWindow[] = [];
const volumes: Massing["volumes"] = [];
const shrubs: NonNullable<Massing["shrubs"]> = [];
function box(u: number, w: number, y: number, du: number, dw: number, h: number, tone: SlabTone) {
  slabs.push({ u: [u - du / 2, u + du / 2], w: [w - dw / 2, w + dw / 2], y0: y, h, tone });
}
function wing(u: [number, number], w: [number, number], eave: number, ridge: number, ridgeAlong: "u" | "w" = "u") {
  volumes.push({ u, w, eave, ridge, ridgeAlong, roof: ridge ? "gable" : "flat", plainRoof: true, eaveOver: 0.04,
    roofColor: "slate", solidWall: "brick", gableTone: "divinityBrick" });
}
function light(u: number, w: number, y: number, axis: "u" | "w", flip: boolean, width = 0.8, height = 1.86) {
  windows.push({ u, w, axis, flip, width, height, y, columns: 2, trimTone: "limestone", glassTone: "stadiumGlass" });
  box(u, w, y + height, axis === "u" ? 0.17 : width + 0.2, axis === "u" ? width + 0.2 : 0.17, 0.14, "stone");
}

// The west-facing pair breaks forward of the main cross ridge.
wing([-283.2, -273], [63.7, 83.6], 7.2, 2.65, "w");
wing([-273, -270.3], [68.5, 78.5], 6.96, 2.05);
for (const [a, b] of [[63.7, 69.3], [77.7, 83.6]] as const) {
  const mid = (a + b) / 2;
  wing([-285.5, -283.2], [a, b], 7.45, 1.43);
  box(-285.55, mid, 7.32, 0.15, b - a, 0.18, "brick");
  for (const offset of [-1.15, 0, 1.15]) {
    for (const y of [0.72, 4.62]) light(-285.56, mid + offset, y, "u", true, 1.01, 1.94);
    for (const y of [3.05, 3.55, 4.05]) box(-285.56, mid + offset, y, 0.09, 0.065, 0.12, "iron");
  }
  for (const offset of [-1.73, -0.575, 0.575, 1.73]) box(-285.59, mid + offset, 0.57, 0.16, 0.12, 6.1, "stone");
  for (const y of [0.55, 2.66, 4.51, 6.65]) box(-285.59, mid, y, 0.18, 3.66, 0.12, "limestone");
  box(-285.55, mid, 7.12, 0.14, 0.2, 1.04, "stone");
  for (const w of [a, b]) box(-285.46, w, 0, 0.28, 0.16, 7.64, "brick");
}
for (const w of [70.45, 71.76, 75.24, 76.55]) light(-283.26, w, 4.55, "u", true, 0.71, 1.69);
for (const w of [70.54, 76.46]) light(-283.26, w, 0.58, "u", true);
box(-283.31, 73.5, 6.91, 0.36, 8.43, 0.21, "limestone");

// Three open bays, stone plinths and wall lights.
box(-285.28, 73.5, -0.24, 4.16, 8.4, 0.34, "patio");
box(-285.12, 73.5, 3.18, 3.84, 8.42, 0.96, "brick");
box(-285.12, 73.5, 4.14, 4.03, 8.56, 0.1, "limestone");
for (const w of [69.59, 72.2, 74.8, 77.41]) {
  box(-286.66, w, 0.1, 0.76, 0.58, 3.09, "brick");
  box(-286.66, w, 0.1, 0.84, 0.67, 0.6, "stone");
  box(-287.08, w, 2.35, 0.15, 0.13, 0.34, "iron");
}
for (const w of [70.9, 73.5, 76.1]) box(-287.04, w, 3.14, 0.12, 2.06, 0.12, "stone");
box(-283.33, 73.5, 2.51, 0.28, 2, 0.23, "limestone");

// IMG_5824 and 5828: offset pairs and a service door on each gable end.
for (const [w, flip] of [[63.64, true], [83.66, false]] as const) {
  box(-278.1, w, 7.07, 10.2, 0.16, 0.19, "brick");
  for (const u of [-282.08, -276.54, -275.22]) light(u, w, 4.56, "w", flip);
  light(-282.08, w, 0.72, "w", flip, 0.74, 1.53);
  box(-278.1, w, 7.56, 0.19, 0.14, 1.15, "limestone");
  box(-283.31, w, 0, 0.09, 0.15, 7.06, "limestone");
  box(flip ? -279 : -281, w, 2.35, 1.3, 0.22, 0.18, "stone");
}
for (const u of [-279.3, -278.12, -276.94, -275.76]) {
  box(u, 84.24, 0, 0.94, 0.9, 1.19, "recPole");
  box(u, 84.24, 1.19, 1, 0.98, 0.08, "limestone");
}
// Low capped garden wall between the higher north path and the service walk.
slabs.push({ u: [-285.5, -271.2], w: [60.66, 61.02], y0: -0.15, h: 1.02, tone: "brick" });
box(-278.35, 60.84, 0.87, 14.46, 0.44, 0.1, "stone");
light(-271.72, 63.64, 0.96, "w", true, 0.58, 1.18);
// Rear service wings and sectional garage door.
for (const [a, b] of [[63.7, 68.5], [78.5, 83.6]] as const) {
  wing([-273, -270.3], [a, b], 3.58, 0);
  box(-271.65, (a + b) / 2, 3.58, 2.96, b - a + 0.16, 0.16, "limestone");
  for (const w of [a + 1.62, a + 3]) light(-272.93, w, 4.47, "u", false);
  light(-270.23, b - 0.91, 0.91, "u", false, 0.66, 1.34);
}
for (const w of [69.4, 70.58, 71.76, 75.24, 76.42, 77.6]) light(-270.23, w, 4.6, "u", false);
box(-270.23, 73.5, 0, 0.15, 4.72, 2.98, "recApron");
for (let i = 1; i < 6; i++) box(-270.14, 73.5, i * 0.49, 0.04, 4.72, 0.045, "limestone");
for (const w of [71.72, 72.91, 74.09, 75.28]) box(-270.13, w, 1.99, 0.05, 1.06, 0.4, "stadiumGlass");

// West terrace bench, paired armchairs and low table beside the clear central walk.
function seat(u: number, w: number, width: number, side: number) {
  box(u, w, 0.4, 0.6, width, 0.1, "garlandBronze");
  for (const z of [-1, 1]) for (const x of [-1, 1]) box(u + x * 0.25, w + z * (width / 2 - 0.05), -0.12, 0.07, 0.07, 0.6, "iron");
  if (side) for (let i = 0; i < 4; i++) box(u + side * 0.27, w, 0.52 + i * 0.13, 0.07, width, 0.1, "garlandBronze");
}
// A level terrace keeps all chair feet seated across the falling grade.
box(-288.86, 76.21, -0.29, 3.12, 3, 0.33, "patio");
seat(-287.79, 76.6, 1.78, 1);
for (const w of [75.96, 77.22]) seat(-289.72, w, 0.72, -1);
seat(-288.75, 76.6, 1.15, 0);
// Grill and shelf inside the rear railing.
box(-267.1, 67.85, 0.03, 0.52, 0.84, 0.74, "recPole");
box(-267.1, 67.85, 0.77, 0.72, 1.42, 0.08, "iron");
box(-267.1, 67.85, 0.85, 0.62, 0.86, 0.33, "recIron");
for (const w of [64.7, 68.3, 78.58, 82.6]) shrubs.push({ u: -286.36, w, size: [1.34, 1.1, 1.48] });
for (let u = -284; u <= -274; u += 1.35) shrubs.push({ u, w: 61.75, size: [1.48, 1.37, 1.3] });

// IMG_5826: raised cross and tapered crescent, open to the upper left.
const crescent: FittedBeam[] = [];
box(-283.31, 73.5, 5.22, 0.1, 0.23, 1.02, "limestone");
box(-283.32, 73.5, 5.64, 0.1, 1.04, 0.21, "limestone");
const curve = (t: number): FittedBeam["from"] => {
  const angle = (65 - 222 * t) * Math.PI / 180;
  return [-283.29, 73.5 + 0.42 * Math.cos(angle), 5.75 + 0.42 * Math.sin(angle)];
};
for (let i = 0; i < 24; i++) {
  const thickness = 0.018 + 0.135 * Math.sin(Math.PI * (i + 0.5) / 24);
  crescent.push({ from: curve((i - 0.1) / 24), to: curve((i + 1.1) / 24),
    width: thickness, depth: thickness, tone: "limestone" });
}

export const LAMBDA_CHI = {
  family: "F7", recipe: "greek-east", levels: 2, floorHeight: 3.2, wall: "brick_peabody",
  trim: "white_column", roof: "gable", parapet: false, parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 59.1, baseH: 0, volumes, slabs, beams: crescent, featureWindows: windows, shrubs,
    signs: [
      { u: -287.09, w: 73.5, y0: 3.27, width: 2.48, height: 0.82, flip: true, text: "ΛΧΑ", fontScale: 1.42, fg: "#fff8df", bg: "#823e2e" },
    ],
    doors: [
      { u: -283.2, w: 73.5, flip: true, width: 1.64, height: 2.41, y: 0.1, glazed: true, storefront: "ivory" },
      { u: -279, w: 63.7, axis: "w", flip: true, width: 1.04, height: 2.35, y: 0, glazed: true },
      { u: -281, w: 83.6, axis: "w", width: 1.04, height: 2.35, y: 0, glazed: true },
      { u: -270.3, w: 65.4, width: 1.06, height: 2.35, y: 0, glazed: true },
      { u: -270.3, w: 69.56, width: 1.06, height: 2.35, y: 0, glazed: true },
    ],
    walks: [
      { points: [[-298, 73.5], [-287.28, 73.5]], width: 1.85, tone: "sidewalk" },
      { points: [[-279, 63.7], [-279, 62.92], [-270, 62.92]], width: 1.18, tone: "sidewalk" },
      { points: [[-281, 83.6], [-281, 85.5], [-268, 85.5], [-268, 84]], width: 1.22, tone: "sidewalk" },
    ],
    pavements: [
      { points: [[-290.4, 69.3], [-287.31, 69.3], [-287.31, 77.7], [-290.4, 77.7]], tone: "patio" },
      { points: [[-270.3, 62.4], [-263, 62.4], [-263, 84.4], [-270.3, 84.4]], tone: "patio" },
    ],
    fences: [{ points: [[-270.3, 67], [-266, 67], [-266, 68.7]], height: 1.22, pitch: 0.14, tone: "iron" },
      { points: [[-266, 70.4], [-266, 79.9], [-270.3, 79.9]], height: 1.22, pitch: 0.14, tone: "iron" }],
  },
} satisfies Override;
