import { windowFrame } from "./windowFrame";
import type { Massing, Override, SlabTone, Volume } from "../buildingSpecs";

// +w faces Vanderbilt Place. Keep the lidar ridge heights and OSM setbacks.
const brick = "brick_student_center",
  patio = 0.39,
  garden = 0.34;
const windowCuts: NonNullable<Massing["windowCuts"]> = [];
const slabs: NonNullable<Massing["slabs"]> = [],
  doors: NonNullable<Massing["doors"]> = [],
  shrubs: NonNullable<Massing["shrubs"]> = [];
function box(
  u: number,
  w: number,
  y0: number,
  a: number,
  b: number,
  h: number,
  tone: SlabTone,
) {
  slabs.push({
    u: [u - a / 2, u + a / 2],
    w: [w - b / 2, w + b / 2],
    y0,
    h,
    tone,
    ...(tone === "brick" ? { facade: brick } : {}),
    ...(tone === "patio" ? { facadeGrade: true, foundation: true } : {}),
  });
}
function wing(
  u: Volume["u"],
  w: Volume["w"],
  eave: number,
  ridge: number,
  ridgeAlong: Volume["ridgeAlong"] = "w",
): Volume {
  return {
    u,
    w,
    eave,
    ridge,
    ridgeAlong,
    roof: "gable",
    roofColor: "garlandSlate",
    facade: brick,
    bands: [],
    plainRoof: true,
    y0: 0,
    rakeTone: "limestone",
    gableTrim: 0.16,
    roofSoffit: true,
  };
}
const volumes = [
  wing([-425.4, -418.8], [90.7, 105.8], 6.04, 2.34),
  wing([-425.4, -418.8], [105.8, 112.8], 3.92, 2.46),
  wing([-418.8, -414.6], [93.9, 105.8], 6.04, 1.93, "u"),
  wing([-414.6, -409], [91, 105.8], 6.04, 2.34),
  // IMG_6090: the small central rear gable projects past both wings.
  wing([-418.8, -414.6], [89.6, 93.9], 6.04, 1.65),
];
function wall(axis: "u" | "w", plane: number, flip = false) {
  function panel(
    x: number,
    y: number,
    width: number,
    h: number,
    tone: SlabTone,
    offset = 0.04,
    depth = 0.09,
  ) {
    const p = plane + (flip ? -offset : offset);
    if (axis === "w") box(x, p, y, width, depth, h, tone);
    else box(p, x, y, depth, width, h, tone);
  }
  function pane(
    x: number,
    y: number,
    width: number,
    h: number,
    glass: SlabTone = "garlandPane",
    divided = false,
  ) {
    windowFrame(
      windowCuts,
      panel,
      axis,
      plane,
      x,
      y,
      width,
      h,
      "garlandBronze",
      glass,
      0.125,
    );
    if (divided) {
      panel(x, y + h * 0.48, width - 0.2, 0.04, "limestone", -0.098, 0.02);
      for (const s of [-1, 1])
        panel(
          x + (s * (width - 0.2)) / 6,
          y + 0.1,
          0.018,
          h - 0.2,
          "limestone",
          -0.098,
          0.02,
        );
      for (let j = 1; j < 8; j++)
        if (j !== 4)
          panel(
            x,
            y + 0.1 + (j * (h - 0.2)) / 8,
            width - 0.2,
            0.015,
            "limestone",
            -0.098,
            0.02,
          );
    }
  }
  function vent(x: number, top: number) {
    panel(x, top - 1.5, 0.31, 1.5, "limestone", 0.09);
    panel(x, top - 1.43, 0.19, 1.36, "garlandBronze", 0.16, 0.055);
    for (let j = 0; j < 15; j++)
      panel(x, top - 1.4 + j * 0.09, 0.2, 0.035, "limestone", 0.2, 0.045);
  }
  function door(x: number, y: number, main = false) {
    const width = main ? 1.33 : 1.01;
    doors.push({
      axis,
      flip,
      u: axis === "w" ? x : plane,
      w: axis === "w" ? plane : x,
      y,
      width,
      height: 2.22,
      visual: false,
    });
    panel(x, y, width + 0.1, 2.3, "garlandBronze");
    panel(x, y, width, 2.23, main ? "limestone" : "stone", 0.1);
    panel(
      x,
      y,
      width - 0.13,
      2.16,
      main ? "garlandBronze" : "limestone",
      0.16,
      0.04,
    );
    panel(
      x,
      y + 0.21,
      width - 0.24,
      1.83,
      main ? "garlandBronze" : "towerGlassPale",
      0.2,
      0.043,
    );
    panel(x + width * 0.34, y + 0.89, 0.045, 0.31, "pergolaYellow", 0.25);
  }
  return { panel, pane, vent, door };
}
const front = wall("w", 105.8),
  bay = wall("w", 112.8),
  court = wall("u", -418.8),
  east = wall("u", -409),
  west = wall("u", -425.4, true);
const rear = wall("w", 91, true),
  backBay = wall("w", 90.7, true),
  backDoor = wall("w", 89.6, true);
// Cream transom band wraps the projecting low wing.
function glazing(
  face: ReturnType<typeof wall>,
  x: number,
  width: number,
  y: number,
  divided = false,
) {
  face.pane(
    x,
    y + 0.11,
    width,
    2.08,
    divided ? "garlandGlass" : "towerGlassPale",
    divided,
  );
  if (face === bay || face === court) {
    // The front blinds stop above the lower sash.
    face.panel(x, y + 0.22, width - 0.22, 0.31, "garlandPane", -0.106, 0.015);
    for (let i = 0; i < 12; i++)
      face.panel(
        x,
        y + 0.56 + i * 0.124,
        width - 0.21,
        0.021,
        "stone",
        -0.106,
        0.018,
      );
  }
  face.pane(x, y + 2.35, width, 0.62, "garlandPane");
}
// Cream spandrels and piers fill the spaces between the window openings.
function bayTrim(
  face: typeof bay,
  center: number,
  count: number,
  spacing: number,
  width: number,
) {
  const span = count * spacing + 0.16;
  for (const [y, h] of [
    [0, 0.11],
    [2.19, 0.16],
    [2.97, 0.21],
  ] as const)
    face.panel(center, patio + y, span, h, "stone", 0, 0.026);
  for (let i = 0; i <= count; i++) {
    const edge = i === 0 || i === count;
    const x =
      center +
      (i - count / 2) * spacing +
      (edge ? Math.sign(i - count / 2) * 0.04 : 0);
    for (const [y, h] of [
      [0.11, 2.08],
      [2.35, 0.62],
    ] as const)
      face.panel(
        x,
        patio + y,
        spacing - width + (edge ? 0.08 : 0),
        h,
        "stone",
        0,
        0.026,
      );
  }
}
bayTrim(bay, -422.1, 3, 1.37, 1.22);
bayTrim(court, 109.33, 4, 1.28, 1.14);
for (const i of [-1, 0, 1]) glazing(bay, -422.1 + i * 1.37, 1.22, patio);
for (let i = 0; i < 4; i++) glazing(court, 107.41 + i * 1.28, 1.14, patio);
bay.vent(-422.1, 5.92);
front.vent(-422.1, 7.94);
front.vent(-411.8, 7.94);
for (const i of [-1, 0, 1]) {
  front.pane(-411.8 + i * 1.09, 3.81, 0.88, 1.83, "garlandPane", true);
  front.pane(-416.7 + i * 0.93, 3.91, 0.91, 1.77, "garlandPane", true);
}
for (let i = -2; i <= 2; i++) {
  const x = -411.8 + i * 1.035;
  if (Math.abs(i) === 2) {
    front.door(x, patio);
    front.pane(x, patio + 2.35, 0.92, 0.62);
  } else glazing(front, x, 0.97, patio, true);
}
front.door(-416.7, patio, true);
front.panel(-416.25, 1.29, 0.055, 0.38, "pergolaYellow", 0.26, 0.09);
front.pane(-416.7, 2.78, 1.36, 0.58);
for (const s of [-1, 1]) {
  const x = -416.7 + s * 1.19;
  front.pane(x, 0.65, 0.84, 1.93);
  front.pane(x, 2.78, 0.84, 0.58);
  box(-416.7 + s * 1.89, 107.37, 3.25, 0.28, 0.28, 0.18, "limestone");
  box(-416.7 + s * 1.89, 107.37, patio, 0.17, 0.17, 3.04, "limestone");
  box(-416.7 + s * 1.89, 107.37, patio, 0.23, 0.23, 0.21, "stone");
  front.panel(-416.7 + s * 1.76, 2.26, 0.16, 0.47, "festoon", 0.2, 0.21);
}
box(-416.7, 106.72, 3.43, 4.26, 1.98, 0.19, "limestone");
box(-416.7, 106.72, 3.62, 4.3, 2, 0.07, "slate");
front.panel(-416.7, 5.9, 4.24, 0.17, "limestone", 0.11, 0.22);
// Brick patio parapets stop on either side of the path in IMG_6171.
box(-413.9, 109.14, 0, 9.8, 6.68, patio, "patio");
function lowWall(u: number, w: number, a: number, b: number, y: number) {
  box(u, w, -0.85, a, b, y + 1.39, "brick");
  box(u, w, y + 0.54, a + 0.055, b + 0.055, 0.065, "garlandBronze");
}
lowWall(-415.76, 112.34, 6.08, 0.28, patio);
lowWall(-410.16, 112.34, 2.32, 0.28, patio);
lowWall(-409.12, 110.46, 0.24, 3.52, patio);
for (const w of [106.08, 112.56])
  court.panel(w, 0, 0.085, 3.94, "garlandBronze", 0.1);
// Set the side returns behind the corners and keep the shared path clear.
for (const u of [-426.76, -425.47]) {
  box(u, 110.92, -0.24, 0.094, 0.094, 1.69, "iron");
  box(u, 110.92, 1.45, 0.12, 0.12, 0.04, "garlandBronze");
}
for (const w of [111.38, 112.21])
  shrubs.push({ u: -426.08, w, size: [1.15, 0.73, 0.91] });
// East chimney, exposed brick wall and garden fence.
box(-408.55, 98.9, -0.5, 0.99, 1.27, 9.95, "brick");
box(-408.55, 98.9, 9.45, 1.09, 1.37, 0.17, "brick");
box(-408.55, 98.9, 9.62, 1.14, 1.42, 0.065, "slate");
east.pane(100.47, 3.86, 0.76, 1.83);
east.panel(105.62, 0.2, 0.085, 5.86, "garlandBronze", 0.09);
east.panel(105.34, 2.96, 0.19, 0.19, "festoon", 0.19, 0.2);
west.panel(98.23, 5.9, 15.16, 0.16, "limestone", 0.09, 0.21);
west.panel(109.3, 3.79, 7.08, 0.16, "limestone", 0.09, 0.21);
east.panel(98.4, 5.9, 14.86, 0.16, "limestone", 0.09, 0.21);
for (const w of [91.2, 105.6, 112.57])
  west.panel(w, 0, 0.085, w > 106 ? 3.94 : 6.04, "garlandBronze", 0.1);
// Rear lawn and stepped terrace, IMG_6090 and IMG_6185.
rear.vent(-411.8, 7.93);
backBay.vent(-422.1, 7.93);
for (const i of [-1, 0, 1]) {
  backBay.pane(-422.1 + i * 1.32, 3.78, 0.95, 1.86);
  glazing(backBay, -422.1 + i * 1.32, 1.19, garden);
  rear.pane(-411.8 + i * 1.15, 3.78, 0.91, 1.86);
}
for (let i = -2; i <= 2; i++)
  glazing(rear, -411.8 + i * 1.025, 0.95, garden, true);
backDoor.pane(-416.7, 3.8, 1.62, 1.93);
backDoor.door(-416.7, garden, true);
backDoor.panel(-416.7, 2.74, 1.86, 0.11, "slate", 0.39, 0.8);
for (const s of [-1, 1])
  backDoor.panel(-416.7 + s * 1.08, 2.17, 0.15, 0.29, "festoon", 0.14, 0.16);
box(-417.2, 88.6, -0.55, 16.4, 2, garden + 0.55, "patio");
box(-422.1, 90.15, -0.55, 6.6, 1.1, garden + 0.55, "patio");
box(-411.8, 90.3, -0.55, 5.6, 1.4, garden + 0.55, "patio");
lowWall(-421.65, 87.74, 7.5, 0.28, garden);
lowWall(-412.16, 87.74, 6.32, 0.28, garden);
for (let i = 0; i < 7; i++)
  shrubs.push({ u: -424.86 + i * 0.97, w: 113.27, size: [1.28, 0.52, 0.86] });
for (let i = 0; i < 6; i++)
  shrubs.push({ u: -424.72 + i * 1.1, w: 87.06, size: [1.35, 1.2, 1.1] });
for (let i = 0; i < 9; i++)
  shrubs.push({ u: -426.09, w: 93.55 + i * 1.16, size: [1.24, 1.6, 1.12] });
for (const u of [-415, -414.3, -413.6, -410.5, -409.75])
  shrubs.push({ u, w: 112.94, size: [0.91, 0.44, 0.68] });
export const AXO: Override = {
  family: "F7",
  recipe: "greek-north",
  levels: 2,
  floorHeight: 3.1,
  wall: brick,
  trim: "limestone",
  roof: "gable",
  parapet: false,
  parts: [],
  confidence: "medium",
  needsPhoto: false,
  massing: {
    grid: 58.9,
    baseH: 0,
    volumes,
    windowCuts,
    slabs,
    doors,
    shrubs,
    signs: [
      {
        axis: "w",
        w: 112.92,
        u: -419.69,
        y0: 2.53,
        width: 1.12,
        height: 0.39,
        text: "2414",
        fg: "#211817",
        bg: "transparent",
      },
    ],
    patioTables: (
      [
        [-417.24, 108.92],
        [-416.46, 111.02],
        [-410.56, 110.85],
      ] as const
    ).map(([u, w]) => ({ u, w, y: patio, tone: "stone", cafe: true })),
    fences: [
      {
        points: [
          [-425.4, 110.92],
          [-426.76, 110.92],
          [-426.76, 91.03],
          [-425.44, 91.03],
        ],
        height: 1.38,
        pitch: 0.15,
        tone: "iron",
      },
      {
        points: [
          [-409, 104.95],
          [-407.96, 104.95],
          [-407.96, 91.1],
          [-408.97, 91.1],
        ],
        height: 1.38,
        pitch: 0.15,
        tone: "iron",
      },
    ],
    ramps: [
      {
        axis: "w",
        u: [-412.72, -411.32],
        w: [112.48, 114.14],
        y: [patio, 0.32],
        tone: "paving",
        foundation: true,
      },
      {
        axis: "u",
        u: [-409, -406.2],
        w: [106.23, 107.68],
        y: [patio, 0.32],
        tone: "paving",
        foundation: true,
      },
    ],
    walks: [
      {
        points: [
          [-412.02, 114.1],
          [-412.22, 119.24],
          [-412.7, 124.03],
        ],
        width: 1.4,
        tone: "sidewalk",
      },
    ],
    stairs: [
      {
        u: -416.61,
        w: 87.6,
        axis: "w",
        flip: true,
        width: 2.41,
        minW: 2.41,
        risers: 5,
        tread: 0.32,
        y0: -0.51,
        rise: garden + 0.51,
        rails: true,
        bare: true,
      },
    ],
    groundPaint: [
      {
        points: [
          [-418.8, 112.5],
          [-412.86, 112.5],
          [-413.22, 114.39],
          [-418.86, 114.22],
        ],
        tone: "mulch",
        layer: 1,
        paved: true,
      },
      {
        points: [
          [-411.2, 112.5],
          [-408.12, 112.3],
          [-408.24, 113.91],
          [-411.16, 114.12],
        ],
        tone: "mulch",
        layer: 1,
        paved: true,
      },
      {
        points: [
          [-425.46, 112.81],
          [-418.86, 112.81],
          [-418.86, 114.22],
          [-425.46, 114.44],
        ],
        tone: "mulch",
        layer: 1,
        paved: true,
      },
    ],
  },
};
