import type { Massing, Override, Volume } from "../buildingSpecs";
import { houseDetails } from "./houseDetails";
const { box, wall, beam, slabs, beams, doors, windowCuts } = houseDetails();
const brick = "brick_student_center",
  deck = 0.44,
  court = 1.22;
const front = wall("w", 17.2, true),
  rear = wall("w", 49.4);
const volumes: Volume[] = [];
function wing(u: Volume["u"], w: Volume["w"], eave: number) {
  volumes.push({
    u,
    w,
    eave,
    roof: "flat",
    roofColor: "gravel",
    facade: brick,
    bands: [],
    y0: 0,
  });
  const edge = w[0] === 17.2 ? 14.35 : w[0];
  box(
    (u[0] + u[1]) / 2,
    (edge + w[1]) / 2,
    eave - 0.27,
    u[1] - u[0] + 1.08,
    w[1] - edge + 1.08,
    0.24,
    "white",
  );
  box(
    (u[0] + u[1]) / 2,
    (edge + w[1]) / 2,
    eave - 0.04,
    u[1] - u[0] + 1.12,
    w[1] - edge + 1.12,
    0.075,
    "terracotta",
  );
}
wing([-453.2, -435.5], [17.2, 28.6], 6.9);
wing([-453.2, -443.2], [28.6, 49.4], 4.7);
wing([-443.2, -435.9], [42.5, 49.4], 4.7);
// Small mechanical housings visible above the low wing in ZBT-001.
for (const [u, w] of [
  [-446.1, 32.6],
  [-445.9, 38.7],
  [-450.4, 44.6],
] as const) {
  box(u, w, 4.73, 1.22, 1.04, 0.48, "towerConcrete");
  box(u, w, 5.21, 0.87, 0.87, 0.045, "slate");
  for (let j = -3; j <= 3; j++)
    box(u + 0.11 * j, w, 5.255, 0.032, 0.8, 0.023, "garlandMetal");
}
function masonry(
  u: number,
  w: number,
  y: number,
  a: number,
  b: number,
  h: number,
) {
  box(u, w, y, a, b, h, "brick").facade = brick;
}
function light(face: typeof front, x: number, y: number) {
  face.panel(x, y, 0.37, 0.12, "festoon", 0.135, 0.22);
  face.panel(x, y + 0.12, 0.41, 0.07, "iron", 0.135, 0.25);
}
// IMG_6111–12. White mullions on the wall sit behind the freestanding square piers.
const doorU = -447.77;
for (let i = 0; i < 6; i++) {
  const x = -452.9 + i * 3.42;
  box(x, 15.22, deck, 0.33, 0.33, 6.64 - deck);
  front.panel(x, deck, 0.21, 6.2, "white", 0.06, 0.135);
  if (i === 5) break;
  const c = x + 1.71;
  box(c, 15.58, 6.605, 0.29, 0.31, 0.035, "garlandMetal");
  front.window(c, 4.73, 3.24, 1.55, "garlandPane");
  front.panel(c, 4.82, 0.055, 1.37, "white", -0.053, 0.064);
  if (i !== 1) {
    front.window(c, 2.01, 3.24, 0.99, "towerGlassPale");
    for (const dx of [-0.54, 0.54])
      front.panel(c + dx, 2.08, 0.044, 0.85, "white", -0.053, 0.064);
  }
  if (i === 0 || i === 2 || i === 4) light(front, c, 4.19);
}
front.panel(-444.35, 6.31, 17.72, 0.16, "white");
// A single painted door with side panels and a numbered header.
doors.push({
  u: doorU,
  w: 17.2,
  y: deck,
  width: 1.2,
  height: 2.32,
  axis: "w",
  flip: true,
  visual: false,
});
front.panel(doorU, deck, 3.22, 2.61, "white", 0.048, 0.12);
for (const dx of [-1.17, 0, 1.17]) {
  const a = dx === 0 ? 1.31 : 0.55;
  front.panel(doorU + dx, deck, a, 2.24, "limestone", 0.12, 0.04);
  front.panel(doorU + dx, deck + 0.035, a - 0.066, 2.17, "white", 0.145, 0.025);
  for (const y of [0.63, 1.32, 2.01]) {
    front.panel(doorU + dx, y, a - 0.2, 0.51, "limestone", 0.16, 0.018);
    front.panel(doorU + dx, y + 0.034, a - 0.27, 0.44, "white", 0.175, 0.019);
  }
}
front.panel(doorU + 0.5, 1.41, 0.08, 0.17, "garlandMetal", 0.218, 0.12);
front.panel(doorU, 3.47, 1.76, 0.075, "iron", 0.15, 0.32);
front.panel(doorU + 2, 1.46, 0.35, 0.24, "iron", 0.14, 0.22);
for (const x of [-452.97, -435.73])
  front.panel(x, deck, 0.085, 6.18, "white", 0.16, 0.09);
// Front terrace, low parapet with drain openings and a clear stair opening.
for (const [a, b] of [
  [-453.3, -448.98],
  [-446.56, -435.4],
] as const) {
  masonry((a + b) / 2, 11.62, -0.65, b - a, 0.31, 1.44);
  box((a + b) / 2, 11.62, 0.79, b - a + 0.04, 0.38, 0.083, "limestone");
  for (let x = a + 0.8; x < b - 0.32; x += 1.83)
    box(x, 11.45, 0.3, 0.24, 0.052, 0.095, "iron");
}
for (const x of [-453.14, -435.56]) {
  masonry(x, 14.46, -0.67, 0.31, 5.46, 1.46);
  box(x, 14.46, 0.79, 0.39, 5.47, 0.083, "limestone");
}
function table(u: number, w: number, y: number) {
  for (const x of [-0.74, 0.74]) {
    box(u + x, w, y, 0.11, 0.62, 0.76, "garlandMetal");
    box(u + x, w, y + 0.32, 0.11, 1.71, 0.1, "garlandMetal");
  }
  for (const s of [-1, 1])
    box(u, w + s * 0.76, y + 0.42, 2.05, 0.33, 0.08, "deck").sit = {
      face: s < 0 ? "+w" : "-w",
      height: 0.5,
    };
  for (let i = -2; i <= 2; i++)
    box(u, w + 0.165 * i, y + 0.76, 2.11, 0.153, 0.065, "deck");
}
table(-450.88, 13.56, deck);
table(-438.93, 13.55, deck);
for (const x of [-443.21, -442.29]) {
  for (const a of [-0.26, 0.26])
    for (const b of [-0.22, 0.22])
      box(x + a, 12.71 + b, deck, 0.06, 0.06, 0.43);
  box(x, 12.71, 0.87, 0.65, 0.61, 0.067).sit = { face: "+w", height: 0.497 };
  for (let j = -2; j <= 2; j++)
    box(x + j * 0.127, 12.46, 0.93, 0.093, 0.075, 0.62);
}
// Promenade retaining wall and steps west of the lawn, IMG_6110.
box(-446.82, 7.44, -1.88, 24.39, 0.43, 1.48, "stone");
box(-446.82, 7.44, -0.4, 24.47, 0.51, 0.084, "limestone");
for (let i = 0; i < 3; i++)
  for (let j = -6; j < 23; j++) {
    const x = -453.62 + j * 0.84 + (i % 2) * 0.28;
    box(
      x,
      7.215,
      -0.74 - i * 0.346,
      0.823,
      0.07,
      0.327,
      (i + j) % 3 ? "stone" : "towerConcrete",
    );
  }
for (const x of [-451.7, -446.37, -439.91])
  box(x, 7.17, -0.95, 0.17, 0.045, 0.16, "iron");
// Blank side returns, chimney, service lines and long low wing.
const west = wall("u", -453.2, true),
  east = wall("u", -435.5);
masonry(-435.17, 23.5, 0.03, 0.83, 1.8, 7.29);
box(-435.17, 23.5, 7.32, 0.92, 1.9, 0.105, "stone");
for (const x of [17.55, 28.17, 29.51, 39.76, 48.95])
  west.panel(x, 0.02, 0.096, x < 29 ? 6.62 : 4.45, "white", 0.1, 0.12);
light(west, 18.52, 4.15);
for (const w of [30.45, 46.7]) light(west, w, 3.92);
east.panel(17.48, 0.18, 0.09, 6.47, "white", 0.09, 0.11);
east.panel(28, 0.18, 0.09, 6.47, "white", 0.09, 0.11);
// IMG_6092 shows the utility door, high sash, condenser and electrical cabinets.
rear.door(-449.48, 1.39, 1.07, false);
rear.panel(-449.48, 2.21, 1.01, 1.42, "white", 0.17, 0.05);
rear.window(-445.8, 3.27, 2.12, 0.88, "towerGlassPale");
rear.panel(-445.8, 3.35, 0.047, 0.72, "white", -0.04, 0.07);
for (const x of [-452.52, -448.28, -436.42]) {
  rear.panel(x, 1.04, 0.094, 3.4, "white", 0.08, 0.12);
}
for (const x of [-452.04, -436.88]) light(rear, x, 4.02);
for (const x of [-451.3, -450.66]) {
  rear.panel(x, 2.22, 0.57, 0.76, "towerConcrete", 0.18, 0.32);
  for (const dx of [-0.17, 0.17])
    rear.panel(x + dx, 1.12, 0.054, 1.12, "garlandMetal", 0.15, 0.06);
}
box(-447.4, 50.1, 1.18, 1.1, 1.08, 1.02, "towerConcrete");
for (let i = 0; i < 11; i++)
  box(-447.4, 50.65, 1.42 + i * 0.065, 0.89, 0.045, 0.031, "garlandMetal");
box(-452.04, 52.68, 1.06, 2, 1.25, 1.62, "garlandMetal");
box(-452.04, 53.32, 1.37, 0.03, 0.06, 1.3, "iron");
// East courtyard is enclosed in the aerial. Interior openings are estimates.
const inside = wall("u", -443.2);
inside.door(35.61, court, 1.77);
for (const w of [31.4, 39.88])
  inside.window(w, 2.11, 2.31, 1.56, "towerGlassPale");
const inner = wall("w", 28.6);
for (const x of [-441.48, -438.21]) {
  inner.window(x, 4.72, 3.1, 1.56);
  inner.window(x, 2.04, 3.1, 1);
}
table(-438.88, 32.06, court);
table(-438.88, 39.18, court);
for (const [u, w, a, b] of [
  [-435.91, 35.55, 0.11, 13.94],
  [-435.5, 16.3, 0.11, 1.82],
  [-433.95, 15.39, 3.07, 0.11],
  [-432.46, 22.05, 0.11, 13.37],
  [-434.16, 28.66, 3.49, 0.11],
] as const) {
  box(u, w, w === 35.55 ? 1.19 : 0.04, a, b, w === 35.55 ? 1.91 : 2.16, "iron");
}
// Low masonry returns cover the height difference below the screen.
masonry(-435.91, 35.55, 0.18, 0.16, 13.94, 1.04);
for (const x of [-448.87, -446.67]) {
  beam([x, 10.05, 0.57], [x, 11.65, 1.29], 0.05);
  box(x, 10.05, -0.36, 0.055, 0.055, 0.93, "iron");
  box(x, 11.65, 0.44, 0.055, 0.055, 0.85, "iron");
}
const shrubs: NonNullable<Massing["shrubs"]> = [];
for (const x of [-454.65, -445, -443.65, -438.51, -437.14, -435.47])
  shrubs.push({ u: x, w: 54.07, size: [1.66, 2.86, 1.59] });
export const ZBT: Override = {
  family: "F3",
  recipe: "greek-west",
  levels: 2,
  floorHeight: 3.45,
  wall: brick,
  trim: "glass",
  roof: "flat",
  parapet: false,
  parts: [],
  confidence: "medium",
  needsPhoto: false,
  massing: {
    grid: 59,
    baseH: 0,
    volumes,
    doors,
    slabs,
    windowCuts,
    beams,
    shrubs,
    signs: [
      {
        u: doorU,
        w: 16.96,
        axis: "w",
        flip: true,
        y0: 3.54,
        width: 1.86,
        height: 0.89,
        text: "ΖΒΤ",
        bg: "transparent",
        fg: "#cfb079",
      },
      {
        u: doorU,
        w: 17.04,
        axis: "w",
        flip: true,
        y0: 2.7,
        width: 0.76,
        height: 0.28,
        text: "200B",
        bg: "transparent",
        fg: "#312924",
      },
    ],
    pavements: [
      {
        points: [
          [-453.2, 11.6],
          [-435.5, 11.6],
          [-435.5, 17.2],
          [-453.2, 17.2],
        ],
        tone: "patio",
        foundation: true,
        y: deck,
      },
      {
        points: [
          [-443.2, 28.6],
          [-435.9, 28.6],
          [-435.9, 42.5],
          [-443.2, 42.5],
        ],
        tone: "patio",
        foundation: true,
        y: court,
      },
      {
        points: [
          [-450.26, 49.4],
          [-448.7, 49.4],
          [-448.7, 51],
          [-450.26, 51],
        ],
        tone: "paving",
        foundation: true,
        y: 1.39,
      },
    ],
    stairs: [
      {
        axis: "w",
        flip: true,
        u: doorU,
        w: 11.61,
        width: 2.37,
        minW: 2.37,
        y0: -0.4,
        rise: 0.84,
        risers: 5,
        landing: 0.26,
        tread: 0.33,
        bare: true,
      },
      {
        axis: "w",
        flip: true,
        u: -460.35,
        w: 7.78,
        width: 2.69,
        minW: 2.69,
        y0: -1.74,
        rise: 1.32,
        risers: 8,
        landing: 0.47,
        tread: 0.33,
        rails: true,
        bare: true,
      },
    ],
    walks: [
      {
        points: [
          [-449.48, 50.95],
          [-449.48, 52.5],
          [-446.3, 52.7],
          [-438, 52.9],
          [-433.3, 51.6],
          [-430.93, 47.34],
          [-430.93, 15.33],
          [-432.33, 10.4],
        ],
        width: 1.33,
        tone: "sidewalk",
      },
    ],
    ramps: [
      {
        u: [-461.69, -459.01],
        w: [7.78, 10.72],
        axis: "w",
        y: [-0.42, -0.51],
        tone: "paving",
        foundation: true,
      },
    ],
    fences: [
      {
        points: [
          [-435.91, 28.6],
          [-435.91, 42.5],
        ],
        height: 2.04,
        y: court,
        pitch: 0.15,
        tone: "iron",
      },
      {
        points: [
          [-435.5, 17.2],
          [-435.5, 15.39],
          [-432.46, 15.39],
          [-432.46, 28.66],
          [-435.91, 28.66],
        ],
        height: 2.29,
        y: 0.12,
        pitch: 0.16,
        tone: "iron",
      },
    ],
  },
};
