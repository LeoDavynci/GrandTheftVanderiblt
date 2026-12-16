import type { FeatureWindow, Massing, Override, Slab, SlabTone } from "../buildingSpecs";
const slabs: Slab[] = [];
const windows: FeatureWindow[] = [];
const shrubs: NonNullable<Massing["shrubs"]> = [];

function block(u: number, w: number, y: number, width: number, depth: number, h: number, tone: SlabTone) {
  slabs.push({ u: [u - width / 2, u + width / 2], w: [w - depth / 2, w + depth / 2], y0: y, h, tone });
}

function sash(u: number, w: number, y: number, width: number, height: number, flip: boolean, axis: "u" | "w" = "u") {
  windows.push({ u, w, y, width, height, flip, axis, columns: width > 1.6 ? 4 : 2,
    trimTone: "stadiumWhite", glassTone: "blairGlass", transomFraction: 0.51 });
}

const volumes: Massing["volumes"] = [];
const ramps: NonNullable<Massing["ramps"]> = [];

// The roof steps up behind the glass. Each pair of white barges runs to grade.
for (const [front, rear, rise] of [[-281, -274, 7.9], [-274, -257, 9.45]] as const) {
  volumes.push({ u: [front, rear], w: [16.7, 25.3], eave: 0.68, roof: "gable", ridge: rise,
    ridgeAlong: "u", solidWall: "white", roofColor: "bronze", smoothRoof: true, gableTone: "slate", eaveOver: 0 });
  for (let i = 0; i < rear - front; i++) {
    const u = front + i;
    const tone = i ? "garlandBronze" : "white";
    const span: [number, number] = i ? [u, u + 0.035] : [u - 0.36, u + 0.06];
    const top = rise + (i ? 0.74 : 0.92);
    for (const left of [true, false]) ramps.push({ u: span, axis: "w", w: left ? [16.7, 21] : [21, 25.3],
      y: left ? [0.68, top] : [top, 0.68], tone, canopyThickness: i ? 0.055 : 0.45 });
  }
}
block(-281.33, 21, 0.56, 0.16, 0.31, 7.5, "white");
block(-281.33, 21, 5.06, 0.16, 2.72, 0.33, "white");

// Horizontal clapboard courses, corner boards and deep fascia on the flat wings.
function hall(a: number, b: number, c: number, d: number, h: number, fascia: number) {
  volumes.push({ u: [a, b], w: [c, d], eave: h, roof: "flat", plainRoof: true, solidWall: "stadiumTan", roofColor: "membrane" });
  const u = (a + b) / 2, w = (c + d) / 2;
  block(u, w, h - fascia, b - a + 0.09, d - c + 0.09, fascia, "stadiumWhite");
  block(u, w, h, b - a + 0.17, d - c + 0.17, 0.09, "white");
  for (let y = 0.55; y < h - fascia; y += 0.24) block(u, w, y, b - a + 0.035, d - c + 0.035, 0.022, "blairBuff");
  for (const x of [a, b]) for (const z of [c, d]) block(x, z, 0.18, 0.14, 0.14, h - 0.18, "white");
}
hall(-274, -253, 5, 16.9, 6.14, 0.85);
hall(-279, -274, 10, 16.9, 4.65, 0.22);
hall(-257, -243, 7.9, 25, 4.83, 0.21);
hall(-253, -243, 3, 8, 5.15, 0.18);
hall(-243, -238.6, 4, 8, 4.55, 0.14);
ramps.push({ axis: "w", u: [-243.1, -238.45], w: [7.93, 9.3], y: [4.56, 3.87], tone: "slate", canopyThickness: 0.14 });

sash(-274.06, 7.45, 1.21, 3.43, 3.78, true);
for (const u of [-270.9, -265.85, -257.25]) sash(u, 4.95, 1.26, 3.18, 3.76, true, "w");
for (const u of [-250.7, -240.85]) sash(u, u < -245 ? 2.95 : 3.95, 1.95, 2.83, 1.19, true, "w");
sash(-238.55, 6.13, 2.06, 2.77, 1.13, false);
for (const w of [14, 21.6]) sash(-242.94, w, 1.38, 2.28, 1.47, false);
for (const u of [-269, -260, -246]) block(u, u < -250 ? 4.87 : 2.87, 4.38, 0.43, 0.29, 0.19, "iron");
for (const u of [-246.3, -245.5]) block(u, 2.75, 2.08, 0.67, 0.5, 1.03, "recPole");

// Entry canopy, sidelights and porch.
for (const w of [10.69, 11.75, 15.25, 16.31]) sash(-279.05, w, 0.65, 0.86, 2.45, true);
ramps.push({ u: [-280.47, -278.95], w: [9.88, 16.88], y: [3.19, 3.68], tone: "garlandBronze", canopyThickness: 0.15 });
block(-280.45, 13.38, 3.02, 0.14, 7, 0.19, "white");
block(-280.28, 13.5, 0, 2.58, 6.94, 0.56, "paving");
for (const w of [10.12, 16.65]) block(-280.35, w, 0.56, 0.14, 0.14, 2.52, "white");
block(-242.4, 10.69, 3.36, 1.39, 2.58, 0.15, "slate");

// Break the limestone bank at the stair. The side handrail climbs with the path.
for (const [a, b] of [[3, 6.1], [8.4, 24]] as const) slabs.push({ u: [-289.6, -289.16], w: [a, b], y0: -1.55, h: 1.46, facade: "stone_kirkland_plain", cap: true });
for (const w of [10.67, 12.93]) block(-288, w, -0.34, 0.14, 0.14, 2.46, "iron");
for (let w = 10.65; w < 22; w += 1.09) shrubs.push({ u: -288.63, w, size: [1.19, 0.89, 1.22] });
for (let u = -283; u < -275; u += 1.36) shrubs.push({ u, w: 5.6, size: [1.36, 0.96, 1.54] });
for (let u = -273; u < -255; u += 1.2) shrubs.push({ u, w: 4.32, size: [1.36, 0.59, 1.03] });

const groundPaint: NonNullable<Massing["groundPaint"]> = [
  { points: [[-242, 9], [-230, 9], [-230, 25], [-242, 25]], tone: "paving", layer: 1, paved: true },
];
for (const w of [12.4, 15.2, 18, 20.8, 24.4]) groundPaint.push({
  points: [[-241, w], [-235.8, w], [-235.8, w + 0.11], [-241, w + 0.11]], tone: "white", layer: 2, paved: true,
});
for (const w of [14, 19, 23]) block(-242.88, w, 3.97, 0.26, 0.44, 0.21, "iron");

export const ST_AUGUSTINE = {
  family: "F11", recipe: "greek-vandy", levels: 1, floorHeight: 5, trim: "white_column",
  roof: "gable", parapet: false, confidence: "medium", needsPhoto: false, parts: [],
  massing: {
    grid: 59.2, baseH: 0.2, slabs, shrubs, featureWindows: windows, volumes, ramps,
    curtainGables: [{ u: -281.23, w: 21, flip: true, width: 8.6, y0: 0.49, eave: 0.68, ridge: 7.9,
      col: 1.41, row: 2.29, glass: "blairGlass", frame: "white" }],
    doors: [
      { u: -279, w: 13.5, flip: true, y: 0.56, width: 2.16, height: 2.54, paint: "cream", glazed: true },
      { u: -243, w: 10.69, y: 1, width: 1.35, height: 2.35, paint: "cream" },
    ],
    signs: [{ u: -288.1, w: 11.8, flip: true, y0: 1.05, width: 2.65, height: 1.07,
      text: "ST. AUGUSTINE’S", bg: "#17345b", fg: "#fff4ce" }],
    stairs: [{ u: -287.9, w: 7.25, flip: true, width: 2.3, minW: 2.3, y0: -1.47, rise: 1.32, tread: 0.31,
      risers: 8, rails: true, bare: true, tone: "paving" }],
    walks: [
      { points: [[-243, 26.05], [-235, 26.05], [-235, 24]], width: 1.8, tone: "sidewalk" },
      { points: [[-295, 7.25], [-290.38, 7.25]], width: 2.3, tone: "sidewalk" },
      { points: [[-287.9, 7.25], [-285.6, 7.25], [-282.7, 13.5], [-281, 13.5]], width: 2, tone: "sidewalk" },
      { points: [[-292, 2], [-267, 2], [-252, 0.6], [-241, 1], [-236, 4]], width: 1.88, tone: "sidewalk" },
    ],
    fences: [
      { points: [[-242, 25.2], [-236, 25.2]], height: 0.89, pitch: 1.5, y: [1.8, 2.1] },
      { points: [[-242, 26.9], [-236, 26.9]], height: 0.89, pitch: 1.5, y: [1.83, 2.1] },
      { points: [[-289, 3], [-280, 3], [-265, 3], [-252, 1.6]], height: 0.88, pitch: 1.7, y: [-0.8, 0.1, 0.55, 1.18] },
      { points: [[-241.8, 12], [-241.8, 24.8], [-243, 24.8]], height: 1, pitch: 0.16, y: 1.52 },
    ],
    groundPaint,
  },
} satisfies Override;
