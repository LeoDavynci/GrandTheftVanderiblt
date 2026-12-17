import type { Massing, Override, SlabTone, Volume } from "../buildingSpecs";

const slabs: NonNullable<Massing["slabs"]> = [],
  signs: NonNullable<Massing["signs"]> = [];
const doors: NonNullable<Massing["doors"]> = [],
  fences: NonNullable<Massing["fences"]> = [];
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
// Survey grid runs ENE. The entrance faces +u, the court +w.
const brick = "brick_student_center";
const beams: NonNullable<Massing["beams"]> = [];
function wing(u: Volume["u"], w: Volume["w"], eave: number, ridge = 0) {
  volumes.push({
    u,
    w,
    eave,
    roof: ridge ? "hip" : "flat",
    ridge,
    ridgeAlong: "u",
    roofColor: "slate",
    bands: [],
    facade: brick,
    ...(ridge
      ? { roofSoffit: true, seamedHip: true, fineSeams: true }
      : { plainRoof: true }),
  });
}
wing([-346.5, -326], [64.3, 73.8], 6.8, 1.35);
wing([-326, -319.4], [62.8, 73.6], 6.05);
wing([-332.7, -326], [62.5, 64.3], 4);
wing([-340.4, -325.95], [73.8, 77.7], 4.55, 0.83);
wing([-345.85, -340.4], [73.8, 77.64], 7.03);
function panes(
  u: number,
  w: number,
  axis: "u" | "w",
  flip: boolean,
  y: number,
  width: number,
  height: number,
  cols: number,
  rows: number,
  entry = false,
) {
  const s = flip ? -1 : 1;
  function piece(
    x: number,
    out: number,
    bottom: number,
    a: number,
    d: number,
    h: number,
    tone: SlabTone,
  ) {
    if (axis === "u") box(u + s * out, w + x, bottom, d, a, h, tone);
    else box(u + x, w + s * out, bottom, a, d, h, tone);
  }
  piece(0, 0.025, y, width, 0.06, height, "towerGlass");
  const frame = entry ? "white" : "limestone";
  for (let i = 0; i <= cols; i++)
    piece((i / cols - 0.5) * width, 0.08, y, 0.061, 0.09, height, frame);
  for (let i = 0; i <= rows; i++)
    piece(
      0,
      0.085,
      y + (i * height) / rows - 0.035,
      width + 0.08,
      0.11,
      0.07,
      frame,
    );
  if (entry) {
    doors.push({ u, w, y, width, height, axis, flip, visual: false });
    piece(0, 0.09, y, width, 0.11, 0.21, "white");
    for (const side of [-1, 1])
      piece(
        cols === 1 ? width * 0.38 : side * 0.095,
        0.17,
        y + 0.85,
        0.036,
        0.055,
        0.32,
        "iron",
      );
  }
}
// Stepped parapet and deep stone return around the central pair.
box(-322.7, 68.2, 6.05, 6.78, 10.97, 0.13, "limestone");
box(-319.08, 68.25, 4.92, 0.68, 3.72, 1.93, "brick", brick);
box(-319.08, 68.25, 6.85, 0.83, 3.88, 0.14, "limestone");
for (const s of [-1, 1]) {
  box(-319.08, 68.25 + s * 1.54, 1.72, 0.68, 0.64, 3.2, "brick", brick);
  box(-319.08, 68.25 + s * 1.22, 1.72, 0.73, 0.095, 3.2, "limestone");
  box(-319.26, 68.25 + s * 4.96, 4.04, 0.25, 0.28, 0.34, "iron");
  box(-319.1, 68.25 + s * 4.96, 4.21, 0.27, 0.32, 0.16, "white");
  box(-318.64, 68.25 + s * 1.55, 4.52, 0.21, 0.16, 0.17, "white");
}
box(-319.04, 68.25, 4.85, 0.8, 2.63, 0.15, "limestone");
for (const w of [64.88, 68.25, 71.63]) {
  panes(-319.4, w, "u", false, 1.75, 1.96, 2.15, 2, 1, true);
  panes(-319.4, w, "u", false, 3.93, 1.96, 0.84, 4, 2);
}
signs.push({
  axis: "u",
  u: -318.71,
  w: 68.25,
  y0: 5.12,
  width: 1.61,
  height: 1.61,
  text: "ΑΕΠ",
  motif: "medallion",
  bg: "transparent",
  fg: "#715942",
});
signs.push({
  axis: "u",
  u: -318.7,
  w: 69.78,
  y0: 3.7,
  width: 0.46,
  height: 0.51,
  text: "✡",
  bg: "transparent",
  fg: "#fff9ec",
});
box(-317.83, 68.22, 0.5, 3.38, 10.92, 1.12, "brick", brick);
box(-317.83, 68.22, 1.62, 3.4, 11, 0.13, "patio");
for (const w of [70.43, 72.31])
  box(-317.47, w, 1.75, 0.5, 0.13, 0.48, "woodOrange");
box(-317.47, 71.37, 2.23, 0.54, 2.26, 0.09, "woodOrange");
for (let i = 0; i < 4; i++)
  box(-317.72, 71.37, 2.33 + i * 0.13, 0.08, 2.26, 0.11, "woodOrange");
for (let i = 0; i < 5; i++)
  shrubs.push({ u: -315.55, w: 63.15 + i * 0.84, size: [1.55, 1.26, 1.45] });
// South service wing and steel-framed stairwell, IMG_6023 and IMG_6038.
panes(-322, 73.6, "w", false, 2.09, 1.72, 1.78, 3, 1);
panes(-325.95, 75.59, "u", false, 1.2, 1.12, 2.21, 1, 1, true);
panes(-325.95, 75.59, "u", false, 3.45, 1.12, 0.43, 2, 1);
for (const u of [-337.4, -333, -328.6])
  panes(u, 77.7, "w", false, 1.69, 2.25, 1.97, 3, 2);
for (const u of [-343, -338, -334, -330])
  panes(u, 73.8, "w", false, 5.45, 1.66, 1.04, 2, 1);
box(-343.12, 75.74, 6.46, 5.64, 4.05, 0.69, "limestone");
box(-343.12, 75.74, 7.15, 5.78, 4.17, 0.1, "white");
panes(-343.12, 77.64, "w", false, 3.77, 5.11, 2.63, 7, 3);
panes(-345.85, 76.62, "u", true, 4.59, 1.93, 1.81, 3, 3);
box(-343.12, 77.72, 3.28, 5.24, 0.18, 0.47, "limestone");
panes(-343.12, 77.64, "w", false, 1.15, 1.93, 2.12, 2, 1, true);
for (const s of [-1, 1])
  panes(-343.12 + s * 1.77, 77.64, "w", false, 1.15, 1.48, 2.12, 2, 2);
// Western landing, return windows and mechanical equipment.
panes(-346.5, 68.81, "u", true, 1.24, 1, 2.08, 1, 1, true);
panes(-346.5, 69.2, "u", true, 4.67, 2.07, 1.36, 3, 1);
for (let i = 0; i < 6; i++)
  box(-346.56, 69, 3.54 + 0.065 * i, 0.12, 0.64, 0.04, "slate");
box(-347.17, 68.83, 0.03, 1.36, 2.1, 1.21, "patio");
fences.push({
  points: [
    [-346.52, 69.84],
    [-347.83, 69.84],
    [-347.83, 67.8],
  ],
  y: 1.24,
  height: 0.96,
  pitch: 0.13,
  tone: "iron",
});
for (const u of [-343.76, -339.75, -335.4, -331.55, -328.12]) {
  panes(u, 64.3, "w", true, 4.7, 1.51, 1.29, 3, 1);
  panes(u, u < -332.7 ? 64.3 : 62.5, "w", true, 1.41, 1.83, 1.55, 3, 1);
}
for (const u of [-345.6, -344.2]) {
  box(u, 63.56, 0.08, 1.28, 1.14, 1.16, "garlandMetal");
  box(u, 63.56, 1.24, 1.36, 1.21, 0.08, "slate");
  for (let j = 0; j < 8; j++)
    box(u, 62.96, 0.23 + j * 0.11, 1.09, 0.07, 0.046, "iron");
}
box(-350, 62, -0.3, 0.29, 0.29, 3.1, "signBlue");
box(-350, 62, 2.8, 0.18, 0.18, 0.19, "sky");
box(-350, 61.84, 1.12, 0.21, 0.05, 0.32, "iron");
// Raised playing surface with an open gate aligned to the west walk.
const courtY = 1.15;
const wallTop = 2.48;
const wallW = 84.19;
const wallFace = wallW - 0.12;
const west = -345.9, east = -327.3;
box(-336.6, 80.93, 0.63, 18.64, 6.44, courtY - 0.63, "patio");
box(-336.6, wallW, 0.7, 19, 0.24, 1.69, "brick", brick);
box(-336.6, wallW, 2.39, 19.06, 0.31, wallTop - 2.39, "limestone");

// Each run sits on one level. The raised panel starts on the coping,
// while both end panels meet the inner brick face at court grade.
const iron = { height: 1.84, pitch: 0.135, tone: "iron" } as const;
fences.push(
  { ...iron, points: [[west, 81.6], [west, 77.69]], y: courtY },
  { ...iron, points: [[west, 83.08], [west, wallFace]], y: courtY },
  { ...iron, points: [[west, wallW], [east, wallW]], y: wallTop },
  { ...iron, points: [[east, wallFace], [east, 77.71]], y: courtY },
);
shrubs.push({ u: -346.6, w: 83.87, size: [1.53, 1.7, 1.46] });
for (let i = 0; i < 5; i++)
  shrubs.push({ u: -346.58, w: 77.88 + i * 0.81, size: [1.32, 1.39, 1.31] });
for (const s of [-1, 1]) {
  const u = -336.6 + s * 7.45;
  box(u, 80.93, 1.15, 0.12, 0.12, 3.41, "iron");
  box(u - s * 0.36, 80.93, 4.4, 0.76, 0.09, 0.09, "iron");
  box(u - s * 0.72, 80.93, 4.03, 0.07, 1.64, 1, "towerGlassPale");
  for (const side of [-1, 1]) {
    box(u - s * 0.72, 80.93 + side * 0.82, 4.03, 0.085, 0.05, 1, "iron");
    box(u - s * 0.72, 80.93, 4.53 + side * 0.48, 0.085, 1.66, 0.05, "iron");
  }
  for (let i = 0; i < 12; i++) {
    const pt = (n: number): [number, number, number] => [
      u - s * 0.99 + 0.23 * Math.cos((n * Math.PI) / 6),
      80.93 + 0.23 * Math.sin((n * Math.PI) / 6),
      4.2,
    ];
    if (i % 2 === 0) {
      const [x, z, y] = pt(i);
      beams.push({
        from: [x, z, y],
        to: [
          x * 0.65 + (u - s * 0.99) * 0.35,
          80.93 + (z - 80.93) * 0.65,
          y - 0.37,
        ],
        width: 0.016,
        depth: 0.016,
        tone: "white",
      });
    }
    beams.push({
      from: pt(i),
      to: pt(i + 1),
      width: 0.034,
      depth: 0.034,
      tone: "terracotta",
    });
  }
}
// Coping, gutters and downspouts follow the roof breaks.
box(-346.51, 69.05, 6.68, 0.22, 9.71, 0.16, "limestone");
box(-336.25, 64.25, 6.68, 20.61, 0.19, 0.16, "limestone");
box(-333.17, 77.76, 4.44, 14.62, 0.23, 0.15, "limestone");
box(-325.94, 75.75, 4.43, 0.18, 4.07, 0.16, "limestone");
for (const [u, w, h] of [
  [-346.54, 64.36, 6.7],
  [-326.17, 77.82, 4.45],
  [-319.68, 73.68, 6.08],
  [-332.6, 62.41, 4],
] as const)
  box(u, w, 0, 0.1, 0.11, h, "white");
for (const side of [-1, 1]) {
  beams.push({
    from: [-318.76, 68.25, 7.19],
    to: [-318.76, 68.25 + 1.9 * side, 6.92],
    width: 0.18,
    depth: 0.13,
    tone: "limestone",
  });
}
for (let i = 0; i < 5; i++)
  box(
    -319.09,
    68.25,
    6.98 + i * 0.04,
    0.7,
    3.13 - i * 0.62,
    0.042,
    "brick",
    brick,
  );

box(-325.23, 75.59, 0.64, 1.45, 2.04, 0.56, "patio");
box(-322.94, 75.7, 0.68, 1.68, 1.11, 1.52, "garlandMetal");
box(-322.94, 75.7, 2.2, 1.76, 1.18, 0.085, "slate");
box(-322.07, 75.7, 1, 0.09, 0.067, 1.15, "iron");
box(-350, 61.88, 2.55, 0.06, 0.43, 0.052, "signBlue");
box(-350, 61.69, 2.43, 0.09, 0.08, 0.13, "iron");
signs.push({
  axis: "w",
  flip: true,
  u: -350,
  w: 61.84,
  y0: 1.58,
  width: 0.16,
  height: 0.83,
  text: "EMERGENCY",
  layout: "stacked",
  bg: "transparent",
  fg: "#ffffff",
});
export const AEPI: Override = {
  family: "F7",
  recipe: "greek-east",
  levels: 2,
  floorHeight: 3.2,
  wall: brick,
  trim: "white_column",
  roof: "hip",
  parapet: false,
  parts: [],
  confidence: "medium",
  needsPhoto: false,
  massing: {
    grid: 58.1,
    baseH: 0,
    volumes,
    slabs,
    signs,
    shrubs,
    doors,
    fences,
    beams,
    stairs: [
      {
        axis: "w",
        flip: true,
        u: -347.17,
        w: 67.8,
        y0: 0.22,
        rise: 1.02,
        width: 1.31,
        minW: 1.31,
        landing: 0.25,
        tread: 0.3,
        risers: 6,
        rails: true,
        bare: true,
      },
    ],
    ramps: [
      {
        u: [-316.13, -310],
        w: [67, 73.7],
        y: [1.75, 1.06],
        axis: "u",
        tone: "patio",
        foundation: true,
      },
      {
        u: [-347.8, -345.92],
        w: [81.65, 83.03],
        y: [0.99, 1.15],
        axis: "u",
        tone: "patio",
        foundation: true,
      },
    ],
    walks: [
      {
        points: [
          [-310.1, 70.35],
          [-300, 70.35],
        ],
        width: 5,
        tone: "sidewalk",
      },
      {
        points: [
          [-354.6, 82.33],
          [-347.7, 82.33],
        ],
        width: 1.42,
        tone: "sidewalk",
      },
    ],
  },
};
