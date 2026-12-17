import type { Massing, Override, SlabTone, Volume } from "../buildingSpecs";

const slabs: NonNullable<Massing["slabs"]> = [],
  signs: NonNullable<Massing["signs"]> = [];
const doors: NonNullable<Massing["doors"]> = [],
  featureWindows: NonNullable<Massing["featureWindows"]> = [];
const shrubs: NonNullable<Massing["shrubs"]> = [];
const volumes: Volume[] = [];
function box(
  u: number,
  w: number,
  y: number,
  a: number,
  b: number,
  h: number,
  tone: SlabTone,
  facade?: string,
) {
  slabs.push({
    u: [u - a / 2, u + a / 2],
    w: [w - b / 2, w + b / 2],
    y0: y,
    h,
    tone,
    facade,
    ...(tone === "patio" ? { facadeGrade: true } : {}),
  });
}
// +u faces the promenade. The veranda returns along +w toward Vanderbilt Place.
const brick = "brick_student_center";
const beams: NonNullable<Massing["beams"]> = [];
function wing(
  u: Volume["u"],
  w: Volume["w"],
  eave: number,
  ridge = 0,
  ridgeAlong: "u" | "w" = "u",
  white = false,
  y0 = 0,
) {
  volumes.push({
    u,
    w,
    eave,
    y0,
    roof: ridge ? "gable" : "flat",
    ridge,
    ridgeAlong,
    roofColor: "slate",
    bands: [],
    plainRoof: true,
    roofSoffit: true,
    eaveOver: 0.17,
    rakeTone: "white",
    gableTone: white ? "white" : "divinityBrick",
    ...(white ? { solidWall: "white" } : { facade: brick }),
  });
}
wing([-323.45, -306.53], [104.55, 116.7], 7.85, 2.53);
wing([-315.1, -306.7], [95.7, 104.55], 4.47, 1.82, "w");
wing([-323.52, -315.1], [101.08, 104.55], 5.75, 1.25);
wing([-319.62, -314.1], [116.7, 125.83], 7.87, 1.99, "w");
wing([-314.1, -308.6], [125.83, 129.24], 9.31);
wing([-314.1, -308.65], [116.7, 122.97], 4.95);
wing([-314.1, -307.97], [116.7, 125.83], 7.86, 1.43, "u", true, 4.95);
// A smaller projecting gable steps down to the rear utility wing.
wing([-314.85, -306.27], [101.58, 104.55], 7.49, 1.02);
face(-306.27, 103.14, "u").sash(5.44, 0.8, 1.55);
face(-306.27, 103.14, "u").panel(1.68, 2.96, 0.14, "limestone");
face(-308.6, 127.52, "u").sash(3.44, 1.16, 1.95);
signs.push({
  axis: "u",
  u: -308.54,
  w: 127.52,
  y0: 6.32,
  width: 1.26,
  height: 0.88,
  text: "ΚΣ",
  bg: "transparent",
  fg: "#eeeae3",
});
// Recessed windows, stone heads and narrow horizontal courses.
function face(u: number, w: number, axis: "u" | "w", flip = false) {
  const s = flip ? -1 : 1;
  function panel(
    y: number,
    a: number,
    h: number,
    tone: SlabTone,
    d = 0.08,
    out = 0.05,
    x = 0,
  ) {
    if (axis === "u") box(u + s * out, w + x, y, d, a, h, tone);
    else box(u + x, w + s * out, y, a, d, h, tone);
  }
  function sash(y: number, a = 0.87, h = 1.72) {
    panel(y, a, h, "limestone");
    panel(y + 0.06, a - 0.12, h - 0.12, "towerGlass", 0.06, 0.104);
    panel(y + h * 0.49, a, 0.055, "white", 0.06, 0.139);
    panel(y + h, a + 0.18, 0.12, "limestone", 0.17, 0.08);
    panel(y - 0.05, a + 0.09, 0.09, "limestone", 0.18, 0.08);
  }
  function door(y: number, cream = false) {
    doors.push({
      u,
      w,
      axis,
      flip,
      y,
      height: 2.21,
      width: 1.03,
      visual: false,
    });
    panel(y, 1.14, 2.28, "iron");
    panel(y, 1.04, 2.22, cream ? "limestone" : "divinityBrick", 0.068, 0.113);
    panel(y + 2.25, 1.23, 0.13, "limestone", 0.18, 0.1);
    if (cream) panel(y + 1, 0.7, 0.91, "towerGlass", 0.04, 0.17);
    panel(y + 0.94, 0.15, 0.055, "iron", 0.13, 0.2, -0.36);
  }
  return { panel, sash, door };
}
for (const w of [106.55, 110.42, 114.29]) {
  const wall = face(-306.53, w, "u");
  wall.sash(1.82);
  wall.sash(5.54);
}
face(-306.7, 99.98, "u").sash(1.82);
for (const [u, w, length] of [
  [-306.53, 110.625, 12.15],
  [-306.7, 100.125, 8.85],
] as const)
  face(u, w, "u").panel(1.68, length, 0.14, "limestone", 0.14);
face(-310.9, 95.7, "w", true).panel(1.68, 8.4, 0.14, "limestone");
for (const w of [104.61, 116.55, 95.82])
  box(
    w === 95.82 ? -306.59 : -306.41,
    w,
    0.04,
    0.112,
    0.12,
    w === 95.82 ? 4.43 : 7.81,
    "white",
  );
for (const w of [104.58, 116.66])
  box(-315, w, 7.76, 17.25, 0.29, 0.18, "white");
for (const u of [-315.12, -306.66]) box(u, 100.12, 4.35, 0.3, 9, 0.2, "white");
for (const y of [3.94, 4.03, 4.12, 4.21])
  face(-306.53, 109.3, "u").panel(y, 0.62, 0.047, "slate");
featureWindows.push(
  {
    axis: "u",
    u: -306.52,
    w: 110.62,
    y: 8.33,
    width: 0.87,
    height: 0.87,
    round: true,
    glassTone: "limestone",
    trimTone: "white",
  },
  {
    axis: "u",
    u: -307.96,
    w: 118.06,
    y: 6,
    width: 1.05,
    height: 1.05,
    round: true,
    trimTone: "white",
    glassTone: "towerGlassPale",
  },
);
signs.push({
  axis: "w",
  u: -307.24,
  w: 116.74,
  y0: 6.4,
  width: 1.39,
  height: 0.95,
  text: "ΚΣ",
  bg: "transparent",
  fg: "#fffaf0",
});
// Shallow segmental arches support the upper storey. Fill to the soffit behind each curved edge.
function arcade(
  u: number,
  w: number,
  alongU: boolean,
  count: number,
  span: number,
) {
  function block(x: number, y: number, a: number, h: number) {
    box(
      u + (alongU ? x : 0),
      w + (alongU ? 0 : x),
      y,
      alongU ? a : 0.47,
      alongU ? 0.47 : a,
      h,
      "brick",
      brick,
    );
  }
  for (let i = 0; i <= count; i++) block(i * span, 1.81, 0.47, 3.1);
  for (let i = 0; i < count; i++) {
    const opening = span - 0.47,
      n = 16;
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) / n - 0.5,
        y = 4.61 - 0.32 * (2 * x) ** 2;
      block((i + 0.5) * span + x * opening, y, opening / n + 0.001, 4.91 - y);
    }
  }
}
arcade(-306.79, 116.96, false, 3, 2.88);
arcade(-309.27, 125.6, true, 1, 2.48);
box(-310.27, 121.26, 4.91, 7.66, 9.35, 0.18, "white");
box(-310.27, 121.26, 5.1, 7.83, 9.44, 0.09, "limestone");

for (const w of [120.06, 124.56]) face(-307.97, w, "u").sash(5.68, 0.83, 1.59);
for (const w of [116.97, 119.05, 121.24, 123.47, 125.64])
  box(-307.93, w, 5.19, 0.085, 0.071, 2.63, "limestone");
box(-311.03, 116.69, 7.72, 6.54, 0.3, 0.18, "limestone");
box(-310.32, 125.87, 7.76, 7.76, 0.31, 0.18, "white");
face(-308.65, 118.42, "u").door(1.81);
face(-308.65, 121.3, "u").door(1.81, true);
face(-310.54, 122.97, "w").sash(2.28);
face(-312.97, 122.97, "w").sash(2.28);

box(-306.45, 116.35, 1.81, 0.56, 0.58, 0.88, "slate");
signs.push({
  axis: "u",
  u: -306.13,
  w: 116.35,
  y0: 2.78,
  width: 0.47,
  height: 0.34,
  text: "FDC",
  bg: "#ae2527",
  fg: "#fff",
});
for (const w of [117.04, 125.69])
  box(-306.46, w, 1.81, 0.1, 0.1, 3.15, "white");
// Clerestory wraps all four sides of the brick tower.
box(-311.35, 127.535, 8.02, 5.71, 3.58, 1.24, "towerGlassPale");
for (const u of [-314.18, -308.52])
  for (let i = 0; i <= 3; i++)
    box(u, 125.78 + i * 1.17, 8, 0.105, 0.1, 1.31, "white");
for (const w of [125.74, 129.34])
  for (let i = 0; i <= 5; i++)
    box(-314.17 + i * 1.13, w, 8, 0.1, 0.11, 1.3, "white");
for (const y of [7.96, 9.24, 9.44])
  box(
    -311.35,
    127.535,
    y,
    y > 9 ? 6.09 : 5.83,
    y > 9 ? 3.96 : 3.7,
    0.16,
    "limestone",
  );
face(-311.35, 129.24, "w").sash(4.02, 1.13, 1.92);
face(-319.62, 120.4, "u", true).door(1.55);
face(-319.62, 121.33, "u", true).panel(1.99, 9.22, 0.13, "limestone");
box(-319.74, 122.58, 1.3, 0.13, 0.13, 6.7, "white");
for (const w of [106.9, 111.4, 114.7]) face(-323.45, w, "u", true).sash(5.51);
face(-323.45, 114.7, "u", true).door(1.56);
face(-323.45, 110.62, "u", true).panel(1.93, 12.13, 0.14, "limestone");
// Low brick terrace and stairs with a continuous walking surface.
box(-309.42, 121.27, 0.74, 9.42, 9.14, 0.95, "brick", brick);
box(-309.42, 121.27, 1.69, 9.42, 9.14, 0.12, "patio");
box(-307.15, 127.26, 0.65, 2.94, 2.84, 1.04, "brick", brick);
box(-307.15, 127.26, 1.69, 2.94, 2.84, 0.12, "patio");
for (const [u, w, a, b] of [
  [-304.81, 122.68, 0.24, 6.32],
  [-305.8, 127.26, 0.24, 2.84],
  [-307.15, 128.55, 2.94, 0.24],
] as const) {
  box(u, w, 1.81, a, b, 0.26, "brick", brick);
  box(u, w, 2.07, a + 0.08, b + 0.08, 0.09, "stone");
}
for (const w of [119.97, 124.15]) {
  for (const z of [-0.67, 0.67])
    box(-307.49, w + z, 1.81, 0.49, 0.11, 0.46, "deck");
  box(-307.49, w, 2.27, 0.57, 1.71, 0.085, "deck");
  for (let i = 0; i < 4; i++)
    box(-307.74, w, 2.37 + i * 0.115, 0.08, 1.72, 0.087, "deck");
}
for (let i = 0; i < 5; i++)
  shrubs.push({ u: -304.15, w: 120.9 + 1.27 * i, size: [1.04, 0.79, 1.25] });
for (const w of [98.8, 105.4, 113.55])
  shrubs.push({ u: -305.56, w, size: [1.27, 0.82, 1.34] });
// Enclosed rear yard at the lower grade.
for (const [u, w, a, b] of [
  [-319.32, 95.84, 8.5, 0.29],
  [-323.42, 98.49, 0.3, 5.28],
] as const) {
  box(u, w, -0.23, a, b, 1.94, "brick", brick);
  box(u, w, 1.71, a + 0.08, b + 0.08, 0.09, "stone");
}
box(-319.25, 98.49, -0.18, 8.4, 5.26, 0.32, "patio");
box(-310.61, 93.31, -0.24, 1.52, 0.81, 1.47, "garlandMetal");
box(-310.61, 93.31, 1.23, 1.57, 0.86, 0.07, "slate");
box(-310.61, 92.89, 0.01, 0.043, 0.04, 1.22, "iron");
for (const u of [-322, -320, -318])
  box(u, 98.6, 0.14, 0.12, 0.12, 3.02, "deck");
box(-320, 98.6, 3.16, 4.13, 0.15, 0.13, "deck");
// White rakes and short cornice returns visible from the promenade.
for (const [u, w, height, rise, half] of [
  [-306.52, 110.625, 7.85, 2.53, 6.075],
  [-307.96, 121.265, 7.86, 1.43, 4.565],
  [-306.26, 103.065, 7.49, 1.02, 1.485],
] as const) {
  for (const side of [-1, 1]) {
    beams.push({
      from: [u + 0.12, w, height + rise],
      to: [u + 0.12, w + side * (half + 0.13), height - 0.06],
      width: 0.22,
      depth: 0.24,
      tone: "white",
    });
    box(
      u + 0.08,
      w + side * (half - 0.42),
      height - 0.13,
      0.33,
      1.08,
      0.17,
      "limestone",
    );
  }
}
for (const side of [-1, 1])
  beams.push({
    from: [-310.9, 95.56, 6.29],
    to: [-310.9 + side * 4.32, 95.56, 4.42],
    width: 0.22,
    depth: 0.22,
    tone: "white",
  });
// The far wall and rear yard are partly hidden. Carry the sash spacing around the return.
for (const u of [-318.32, -315.63]) {
  face(u, 125.83, "w").sash(5.55);
  face(u, 125.83, "w").sash(2.13);
}
face(-316.86, 125.83, "w").panel(1.96, 5.52, 0.14, "limestone");
face(-319.62, 123.85, "u", true).sash(5.48);
face(-319.62, 118.06, "u", true).sash(5.48);
for (const u of [-321.58, -317.44]) face(u, 101.08, "w", true).sash(2.33);
face(-319.4, 101.08, "w", true).door(0.14);
for (const u of [-322, -318]) {
  box(u, 98.58, 0.14, 0.29, 0.32, 0.31, "stone");
}
for (const w of [118.5, 122.8, 124])
  shrubs.push({ u: -320.46, w, size: [1.23, 0.88, 1.41] });
for (const w of [121.23, 122.37, 123.51, 124.65])
  shrubs.push({ u: -304.03, w, size: [1.06, 1.21, 1.27] });
box(-306.74, 121.22, 4.91, 0.56, 9.17, 0.41, "white");
box(-306.73, 121.22, 5.32, 0.65, 9.23, 0.08, "limestone");
box(-307.43, 125.67, 4.91, 1.97, 0.39, 0.4, "white");
box(-307.44, 116.87, 4.91, 1.97, 0.39, 0.4, "white");
box(-307.97, 121.265, 7.75, 0.3, 9.33, 0.16, "white");
box(-306.39, 116.12, 1.41, 0.47, 0.61, 0.4, "slate");
box(-306.31, 125.37, 1.81, 0.85, 2.08, 0.75, "iron");
box(-306.31, 125.37, 2.56, 0.9, 2.13, 0.11, "slate");
export const KAPPA_SIGMA: Override = {
  family: "F7",
  recipe: "greek-east",
  levels: 2,
  floorHeight: 3.2,
  wall: brick,
  trim: "white_column",
  roof: "gable",
  parapet: false,
  parts: [],
  confidence: "medium",
  needsPhoto: false,
  massing: {
    grid: 60.2,
    baseH: 0,
    volumes,
    doors,
    slabs,
    signs,
    shrubs,
    featureWindows,
    beams,
    stairs: [
      {
        u: -304.71,
        w: 118.38,
        axis: "u",
        y0: 0.55,
        rise: 1.26,
        width: 1.82,
        minW: 1.82,
        risers: 7,
        tread: 0.31,
        landing: 0.52,
        rails: true,
        brickCheeks: true,
        slopedCheeks: true,
        cheekWidth: 0.34,
        cheekHeight: 0.25,
        tone: "patio",
      },
    ],
    // IMG_6030 looks down a level walk to the fence. Span the terrain
    // transition on the high side only, following the angled AEPi coping.
    pavements: [
      {
        points: [
          [-342.61, 96.86],
          [-323.48, 96.16],
          [-323.48, 105],
          [-329.6, 105],
          [-342.61, 101],
        ],
        y: 1.41,
        tone: "lawn",
        skirt: "lawn",
        foundation: true,
      },
      {
        points: [
          [-326.765, 96.43],
          [-325.235, 96.38],
          [-325.235, 104.75],
          [-326.765, 104.75],
        ],
        y: 1.49,
        tone: "paving",
        foundation: true,
      },
    ],
    walks: [
      {
        points: [
          [-302.35, 118.38],
          [-297.28, 118.38],
        ],
        width: 2.44,
        tone: "sidewalk",
      },
      {
        points: [
          [-326, 104.75],
          [-326, 132.2],
        ],
        width: 1.53,
      },
      {
        points: [
          [-326, 120.4],
          [-319.62, 120.4],
        ],
        width: 1.28,
      },
    ],
  },
};
