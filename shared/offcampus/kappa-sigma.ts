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
  turn?: number,
) {
  slabs.push({
    u: [u - a / 2, u + a / 2],
    w: [w - b / 2, w + b / 2],
    y0: y,
    h,
    tone,
    facade,
    ...(turn ? { turn } : {}),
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
wing([-314.1, -308.6], [125.83, 130.6], 8.52);
// Darker brick in the shade behind the arches.
volumes.push({
  u: [-314.1, -308.65], w: [116.7, 125.83], eave: 4.95,
  roof: "flat", facade: "brick_nphc_brown", bands: [], y0: 0,
});
// IMG_6025 and IMG_6028: the two end arches turn back at 45 degrees.
const porch: [number, number][] = [
  [-314.1, 116.7], [-308.5, 116.7], [-306, 119.2],
  [-306, 126.7], [-308.5, 129.2], [-308.5, 125.83], [-314.1, 125.83],
];
volumes.push({
  u: [-314.1, -306], w: [116.7, 129.2], outline: porch,
  y0: 4.95, eave: 7.86, roof: "flat", solidWall: "white", bands: [],
});
wing([-314.1, -306], [119.2, 126.7], 7.86, 0.94, "u", true, 7.8);
// A smaller projecting gable steps down to the rear utility wing.
wing([-314.85, -306.27], [101.58, 104.55], 7.49, 1.02);
face(-306.27, 103.14, "u").sash(5.44, 0.8, 1.55);
face(-306.27, 103.14, "u").panel(1.68, 2.96, 0.14, "limestone");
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
  function door(y: number, cream = false, tone: SlabTone = "divinityBrick") {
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
    panel(y, 1.04, 2.22, cream ? "limestone" : tone, 0.068, 0.113);
    panel(y + 2.25, 1.23, 0.13, "limestone", 0.18, 0.1);
    if (cream) panel(y + 1, 0.7, 0.91, "towerGlass", 0.04, 0.17);
    panel(y + 0.94, 0.15, 0.055, tone === "garlandCoralDeep" ? "towerGlassPale" : "iron", 0.13, 0.2, -0.36);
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
    u: -307.23,
    w: 117.93,
    turn: -45,
    y: 6.03,
    width: 0.86,
    height: 0.86,
    trim: 0.055,
    clearGlass: true,
    round: true,
    trimTone: "white",
    glassTone: "garlandGlass",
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
// Run the arch soffits, cornice and fascia in the same frame as each bay.
function bay(u: number, w: number, turn: number, span: number) {
  const c = Math.cos(turn * Math.PI / 180);
  const s = Math.sin(turn * Math.PI / 180);
  function piece(x: number, out: number, y: number, length: number, depth: number, h: number, tone: SlabTone) {
    box(u + c * out - s * x, w + s * out + c * x, y, depth, length, h, tone,
      tone === "brick" ? brick : undefined, turn);
  }
  if (turn > 0) piece(0, 0.015, 5.19, span, 0.06, 2.66, "brick");
  const opening = span - 0.44;
  const n = 24;
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n - 0.5;
    const y = 4.55 - 0.19 * (2 * t) ** 2;
    piece(t * opening, -0.21, y, opening / n + 0.002, 0.42, 4.96 - y, "brick");
    // Textured masonry has vertical faces only. Close the underside.
    piece(t * opening, -0.21, y - 0.015, opening / n + 0.003, 0.423, 0.04, "divinityBrick");
    piece(t * opening, 0.008, y, opening / n - 0.014, 0.025, 0.19, "divinityBrick");
  }
  piece(0, -0.14, 4.92, span + 0.12, 0.49, 0.14, "white");
  piece(0, 0, 5.06, span + 0.16, 0.35, 0.055, "slate");
  piece(0, 0, 5.115, span + 0.16, 0.39, 0.08, "white");
  piece(0, 0, 7.68, span + 0.15, 0.24, 0.1, "limestone");
  piece(0, 0, 7.78, span + 0.19, 0.38, 0.14, "white");
}
for (const w of [120.45, 122.95, 125.45]) bay(-306, w, 0, 2.5);
for (const w of [119.2, 121.7, 124.2, 126.7])
  box(-306.21, w, 1.81, 0.42, 0.44, 3.14, "brick", brick);
for (const side of [-1, 1]) {
  bay(-307.25, 122.95 + side * 5, side * 45, 2.5 * Math.SQRT2);
  box(-308.48, 122.95 + side * 6, 1.81, 0.44, 0.44, 3.14, "brick", brick);
  box(-306.13, 122.95 + side * 3.76, 1.81, 0.26, 0.3, 3.13, "brick", brick, side * 45);
  box(-305.96, 122.95 + side * 3.79, 1.81, 0.09, 0.09, 3.13, "white");
}
// Recessed porch wall, door and flanking windows.
for (const w of [120.7, 125.2]) {
  face(-306, w, "u").sash(5.83, 0.77, 1.43);
  face(-308.65, w, "u").sash(2.39, 0.72, 1.69);
}
for (let i = -5; i <= 5; i++)
  box(-305.98, 122.95 + i * 0.72, 5.2, 0.044, 0.047, 2.48, "limestone");
face(-308.65, 118.42, "u").door(1.81);
face(-308.65, 122.95, "u").door(1.81, true);
for (const w of [118.99, 121.87, 124.11])
  face(-308.65, w, "u").panel(2.49, 1.18, 0.09, "limestone", 0.07, 0.037);
// Two recessed panels below the glazed half of the cream door.
for (const w of [122.74, 123.16]) {
  const panel = face(-308.65, w, "u").panel;
  panel(1.98, 0.34, 0.67, "stone", 0.035, 0.161);
  panel(2.02, 0.28, 0.59, "limestone", 0.03, 0.18);
}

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
// Clerestory wraps the tower above the lower porch roof.
box(-311.35, 128.215, 8.52, 5.57, 4.84, 0.86, "towerGlassPale");
for (const u of [-314.14, -308.56])
  for (let i = 0; i <= 4; i++)
    box(u, 125.81 + i * 1.2, 8.5, 0.105, 0.09, 0.93, "white");
for (const w of [125.78, 130.65])
  for (let i = 0; i <= 5; i++)
    box(-314.14 + i * 1.116, w, 8.5, 0.09, 0.11, 0.93, "white");
box(-311.35, 128.215, 9.51, 6.04, 5.3, 0.055, "slate");
for (const y of [8.46, 9.36, 9.55])
  box(-311.35, 128.215, y, y > 9.5 ? 6.17 : 5.83, y > 9.5 ? 5.44 : 5.07, 0.16, "limestone");
face(-311.35, 130.6, "w").sash(4.02, 1.13, 1.92);
signs.push({
  axis: "w", u: -311.35, w: 130.66, y0: 6.32, width: 1.26, height: 0.88,
  text: "ΚΣ", bg: "transparent", fg: "#eeeae3",
});
// IMG_6030: the fire door faces the approach on the short return.
// The separate alley door is around the corner on the long wall.
const fireU = -321.86, fireW = 116.7, fireY = 1.51;
const fire = face(fireU, fireW, "w");
fire.door(fireY, false, "garlandCoralDeep");
signs.push({
  axis: "w", u: fireU, w: fireW + 0.16, y0: fireY + 1.38,
  width: 0.31, height: 0.33, text: "FIRE\nSPRINKLER\nROOM",
  bg: "#a32931", fg: "#ffffff",
});
for (const y of [0.18, 1.04, 1.94])
  fire.panel(fireY + y, 0.036, 0.12, "garlandMetal", 0.044, 0.15, 0.5);
fire.panel(fireY + 1.04, 0.046, 0.046, "towerGlassPale", 0.045, 0.16, -0.41);
fire.panel(3.61, 0.15, 0.15, "garlandCoralDeep", 0.14, 0.1, -0.99);
fire.panel(3.68, 0.11, 0.04, "white", 0.04, 0.18, -0.99);
box(-322.95, fireW, 2.04, 1, 0.12, 0.12, "limestone");
box(-320.46, fireW, 2.04, 1.68, 0.12, 0.12, "limestone");
box(-321.54, 116.82, 7.68, 4.05, 0.26, 0.17, "white");
box(-323.43, 116.81, 1.4, 0.11, 0.13, 6.39, "white");
box(-319.74, 118.11, 1.36, 0.13, 0.13, 6.58, "white");
face(-319.62, 121.33, "u", true).panel(2.04, 9.22, 0.12, "limestone");
for (const w of [106.9, 111.4, 114.7]) face(-323.45, w, "u", true).sash(5.51);
face(-323.45, 112.5, "u", true).door(1.5);
face(-323.45, 110.62, "u", true).panel(2.04, 12.13, 0.12, "limestone");
box(fireU, 118.87, fireY - 0.18, 1.28, 4.34, 0.18, "patio");
box(-323.87, 120.4, fireY - 0.18, 2.74, 1.28, 0.18, "patio");
for (const u of [-322.98, -323.92, -324.72])
  shrubs.push({ u, w: 117.62, size: [1.08, 1.17, 1.12] });
// Low brick terrace and stairs with a continuous walking surface.
box(-309.42, 121.27, 0.74, 9.42, 9.14, 0.95, "brick", brick);
box(-309.42, 121.27, 1.69, 9.42, 9.14, 0.12, "patio");
box(-307.15, 127.26, 0.65, 2.94, 2.84, 1.04, "brick", brick);
box(-307.15, 127.26, 1.69, 2.94, 2.84, 0.12, "patio");
for (const [u, w, a, b] of [
  [-304.81, 122.68, 0.24, 6.32],
  [-305.3, 125.84, 1, 0.24],
  [-305.8, 127.26, 0.24, 2.84],
  [-307.15, 128.55, 2.94, 0.24],
] as const) {
  box(u, w, 1.81, a, b, 0.26, "brick", brick);
  box(u, w, 2.07, a + 0.08, b + 0.08, 0.09, "stone");
}
for (const w of [120.04, 125.12]) {
  for (const z of [-0.67, 0.67])
    box(-307.49, w + z, 1.81, 0.49, 0.11, 0.46, "deck");
  box(-307.49, w, 2.27, 0.57, 1.71, 0.085, "deck");
  for (let i = 0; i < 4; i++)
    box(-307.74, w, 2.37 + i * 0.115, 0.08, 1.72, 0.087, "deck");
}
for (let i = 0; i < 5; i++)
  shrubs.push({ u: -304.15, w: 120.9 + 1.27 * i, size: [1.04, 0.79, 1.25] });
// Slatted porch seat on the low terrace, below the line of the windows.
for (const w of [121.55, 123.24])
  box(-305.52, w, 1.81, 0.5, 0.09, 0.45, "slate");
box(-305.52, 122.395, 2.26, 0.54, 1.93, 0.07, "slate");
for (let i = 0; i <= 12; i++)
  box(-305.28, 121.495 + 0.15 * i, 2.32, 0.06, 0.075, 0.44, "slate");
box(-305.28, 122.395, 2.76, 0.08, 1.93, 0.08, "stone");
for (const w of [98.8, 105.4, 113.55])
  shrubs.push({ u: -305.56, w, size: [1.27, 0.82, 1.34] });
// IMG_6022: the brick base carries a balcony level with the stone course.
const balconyY = 1.8;
// KSig-001: the west walk widens into the deck above the AEPi court.
// Keep the outside edge clear of the neighboring fence as it turns.
const walkLeft = -326.765, walkRight = -325.235;
const entryW = 101.08, courtCorner = -323.42;
const railing = { height: 1.08, pitch: 0.12, y: balconyY, tone: "iron" } as const;
const fences: NonNullable<Massing["fences"]> = [
  {
    ...railing,
    points: [
      [-315.1, 95.84], [courtCorner, 95.84], [courtCorner, 96.81],
      [walkLeft + 0.1, 96.81], [walkLeft + 0.1, entryW],
    ],
  },
  {
    ...railing,
    points: [[walkRight, entryW - 0.1], [-323.52, entryW - 0.1]],
  },
];
for (const [u, w, a, b] of [
  [-319.32, 95.84, 8.5, 0.29],
  [courtCorner, 96.325, 0.3, 0.97],
  [-325.04, 96.81, 3.28, 0.18],
  [walkLeft + 0.12, 98.945, 0.18, 4.27],
  [-324.38, entryW - 0.12, 1.72, 0.18],
] as const) {
  box(u, w, -0.23, a, b, 1.94, "brick", brick);
}
box(-319.355, 98.37, balconyY - 0.10, 8.51, 5.42, 0.10, "patio");
const extension = -323.61 - walkLeft;
box(walkLeft + extension / 2, 98.89, balconyY - 0.1, extension, 4.38, 0.1, "patio");
box(-310.61, 93.31, -0.24, 1.52, 0.81, 1.47, "garlandMetal");
box(-310.61, 93.31, 1.23, 1.57, 0.86, 0.07, "slate");
box(-310.61, 92.89, 0.01, 0.043, 0.04, 1.22, "iron");
// Timber frame and slatted counter at the gable end. Leave the door clear.
for (const u of [-317.88, -315.6]) {
  for (const w of [96.55, 97.65])
    box(u, w, balconyY, 0.095, 0.095, 2.03, "limestone");
  box(u, 97.1, balconyY + 2.03, 0.1, 1.21, 0.12, "paving");
}
for (const w of [96.55, 97.65])
  box(-316.74, w, balconyY + 2.03, 2.28, 0.095, 0.12, "paving");
for (let i = 0; i < 13; i++)
  box(-317.76 + i * 0.17, 96.56, balconyY, 0.155, 0.08, 0.94, "terracotta");
box(-316.74, 96.75, balconyY + 0.94, 2.46, 0.61, 0.085, "paving");
// White rakes and short cornice returns visible from the promenade.
for (const [u, w, height, rise, half] of [
  [-306.52, 110.625, 7.85, 2.53, 6.075],
  [-305.99, 122.95, 7.86, 0.94, 3.75],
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
// The far wall and balcony are partly hidden. Carry the sash spacing around the return.
for (const u of [-318.32, -315.63]) {
  face(u, 125.83, "w").sash(5.55);
  face(u, 125.83, "w").sash(2.13);
}
face(-316.86, 125.83, "w").panel(1.96, 5.52, 0.14, "limestone");
face(-319.62, 123.85, "u", true).sash(5.48);
face(-319.62, 118.06, "u", true).sash(5.48);
for (const u of [-321.58, -317.44]) face(u, 101.08, "w", true).sash(2.33);
face(-319.4, 101.08, "w", true).door(balconyY);
// Small table and benches on the far side of the balcony.
for (const u of [-322.15, -321.05]) {
  box(u, 97.96, balconyY, 0.09, 0.72, 0.74, "iron");
  for (const w of [97.22, 98.7])
    box(u, w, balconyY, 0.09, 0.32, 0.42, "iron");
}
box(-321.6, 97.96, balconyY + 0.74, 1.79, 0.83, 0.08, "deck");
for (const w of [97.22, 98.7])
  box(-321.6, w, balconyY + 0.42, 1.79, 0.34, 0.075, "deck");
for (const w of [118.5, 122.8, 124])
  shrubs.push({ u: -320.46, w, size: [1.23, 0.88, 1.41] });
for (const w of [121.23, 122.37, 123.51, 124.65, 125.55])
  shrubs.push({ u: -304.03, w, size: [1.42, 1.95, 1.66] });
box(-306.39, 116.12, 1.41, 0.47, 0.61, 0.4, "slate");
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
    fences,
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
    // Carry the walk up the last 31 cm to the open side of the balcony.
    ramps: [{
      u: [walkLeft, walkRight],
      w: [entryW, 104.75],
      axis: "w",
      y: [balconyY, 1.49],
      foundation: true,
      tone: "paving",
    }],
    // Keep the lawn on the high side of the AEPi retaining wall.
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
        points: [[-325.235, 112.5], [-323.45, 112.5]],
        width: 1.1,
      },
    ],
  },
};
