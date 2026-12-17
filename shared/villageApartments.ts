import type { Massing, Override, SlabTone, Volume } from "./buildingSpecs";
import { site } from "./siteFit";

// Same survey origin as Village Main. Local north follows 21st, east crosses the courtyard.
const grid = 7.1;
const { point, bounds, flat, plant } = site(grid, -938, 358);
function loc(a: number, b: number) {
  const [u, w] = point([a, b]);
  return { u, w };
}

// The narrow mapped structure behind the shops is a bank below the parking bays (IMG_6010).
export const westBank: Override = {
  recipe: "village-parking-bank",
  family: "F6",
  wall: "concrete",
  roof: "flat",
  levels: 1,
  parts: [],
  confidence: "medium",
  needsPhoto: false,
  massing: {
    grid,
    baseH: 0,
    volumes: [flat(-31.8, 2.5, 39.6, 40.05, 0.65, { solidWall: "towerConcrete", roofColor: "gravel" })],
    // Open approach around the north end of the railing.
    doors: [{ ...loc(3.6, 39.8), axis: "w", flip: true, width: 2.1, height: 2.4, y: 0.04, visual: false }],
    fences: [{ points: [point([-31.8, 39.8]), point([2.5, 39.8])], height: 0.95, y: 0.65, pitch: 0.2, tone: "garlandMetal" }],
  },
};

function apartments(north: boolean): Override {
  const volumes: Volume[] = [],
    slabs: NonNullable<Massing["slabs"]> = [],
    beams: NonNullable<Massing["beams"]> = [],
    featureWindows: NonNullable<Massing["featureWindows"]> = [],
    fences: NonNullable<Massing["fences"]> = [],
    doors: NonNullable<Massing["doors"]> = [],
    groundPaint: NonNullable<Massing["groundPaint"]> = [],
    shrubs: NonNullable<Massing["shrubs"]> = [];
  const mass: Massing = { grid, volumes, baseH: 0, slabs, beams, featureWindows, fences, doors, groundPaint, shrubs };
  const floor = north ? 5.04 : 4.74,
    storey = 3.02,
    top = floor + 3 * storey;
  function box(a: number, b: number, c: number, d: number, y: number, h: number, tone: SlabTone, brick = false) {
    slabs.push({ ...bounds(a, b, c, d), y0: y, h, tone, ...(brick ? { facade: "brick_student_center" } : {}) });
  }
  function paint(a: number, b: number, c: number, d: number, tone: SlabTone, layer = 0) {
    groundPaint.push({ points: [point([a, c]), point([b, c]), point([b, d]), point([a, d])], tone, layer, paved: layer === 0 });
  }
  function beam(a: number, b: number, y: number, c: number, d: number, z: number, width: number, depth: number, tone: SlabTone = "iron") {
    beams.push({ from: [...point([a, b]), y], to: [...point([c, d]), z], width, depth, tone });
  }
  // Raised apartments span the parking aisles. Close the uphill ends into grade.
  function wing(a: number, b: number, c: number, d: number) {
    volumes.push(flat(a, b, c, d, top, { y0: floor, bands: [], roofColor: "slate", roofSoffit: true }));
    box(a, b, c, d, floor - 0.57, 0.57, "stadiumWhite");
    paint(a, b, c, d, "deck");
    for (let i = a + 3; i < b - 1; i += 7)
      for (let j = c + 3; j < d - 1; j += 7) {
        box(i - 0.23, i + 0.23, j - 0.23, j + 0.23, -0.3, floor - 0.27, "limestone");
        box(i + 0.6, i + 1.8, j, j + 0.19, floor - 0.62, 0.06, "white");
      }
    for (let i = a + 6; i < b - 2; i += 13)
      for (let j = c + 6; j < d - 3; j += 13) {
        volumes.push(plant(i, i + 1.2, j, j + 1.2, top, top + 0.56), plant(i + 1.7, i + 2.5, j, j + 0.8, top, top + 0.39));
      }
  }
  if (north) wing(22.55, 42.75, 52.4, 147.4);
  else {
    wing(-39, 10.45, 52.25, 74.2);
    wing(-39, -19.5, 74.2, 124.2);
    wing(-39, 10.15, 124.2, 146.85);
  }
  // Build in facade coordinates: s runs along the wall, r projects out from it.
  function face(axis: "u" | "w", edge: number, dir: number, start: number, end: number, bays: number, inner = false, closed = false) {
    const xy = (s: number, r: number): [number, number] => (axis === "u" ? [edge + dir * r, s] : [s, edge + dir * r]);
    function panel(s: number, t: number, r: number, q: number, y: number, h: number, tone: SlabTone, brick = false) {
      const [a, c] = xy(s, r),
        [b, d] = xy(t, q);
      box(Math.min(a, b), Math.max(a, b), Math.min(c, d), Math.max(c, d), y, h, tone, brick);
    }
    const step = (end - start) / bays;
    if (inner) {
      panel(start, end, 0, 0.085, floor - 0.02, top - floor + 0.02, "stadiumWhite");
      for (let y = floor + 0.27; y < top; y += 0.29) panel(start, end, 0.084, 0.103, y, 0.023, "limestone");
    } else {
      const [a, c] = xy(start, -4),
        [b, d] = xy(end, 0.23);
      volumes.push(
        flat(Math.min(a, b), Math.max(a, b), Math.min(c, d), Math.max(c, d), top + 0.06, {
          y0: top - 0.2,
          roof: "hip",
          ridge: 0.92,
          ridgeAlong: axis === "u" ? "w" : "u",
          smoothRoof: true,
          roofColor: "slate",
          solidWall: "stadiumCharcoal",
        }),
      );
    }
    panel(start, end, 0.01, 0.24, top - 0.17, 0.18, "slate");
    for (let i = 0; i < bays; i++) {
      const s = start + i * step,
        m = s + step / 2;
      const solid = closed || (axis === "u" && s > 119) || (!inner && axis === "w" && i === bays - 1) || (north && !inner && i === 0);
      if (solid) for (let y = 0.42; y < floor; y += 0.47) panel(s, s + step, 0.009, 0.055, y, 0.036, "limestone");
      if (solid) panel(s, s + step, -0.36, 0.01, -0.4, floor + 0.4, "stadiumWhite");
      else panel(s, s + 1.48, -0.5, 0.02, -0.4, floor + 0.4, "stadiumWhite");
      if (axis === "w" && !inner && (i === 0 || i === bays - 1)) {
        const x = i === 0 ? s + 0.64 : s + step - 0.64;
        panel(x - 0.6, x + 0.6, -0.11, 1.06, -0.3, top + 2, "limestone");
        panel(x - 0.64, x + 0.64, -0.12, 1.1, top + 1.69, 0.15, "stadiumWhite");
      }
      if (!inner && axis === "w" && i % 2 === 1) {
        const [a, b] = xy(s, -0.13);
        (mass.parapetGables ??= []).push({
          ...loc(a, b + dir * 0.39),
          axis,
          flip: dir < 0,
          eave: top,
          width: step * 1.03,
          rise: 1.6,
          above: 0.12,
          apex: 0.13,
          kneeler: [0.15, 0.08],
          tone: "divinityBrick",
        });
      }
      if (i % 2 === 1 && (inner || axis === "u")) {
        panel(s - 0.68, s + 0.68, -0.08, 1.05, -0.3, top + 2, "limestone");
        panel(s - 0.73, s + 0.73, -0.11, 1.1, top + 1.7, 0.14, "stadiumWhite");
        for (const x of [-0.32, 0.32]) panel(s + x - 0.17, s + x + 0.17, 0.29, 0.64, top + 1.84, 0.28, "slate");
      } else if (!inner && i > 0) {
        panel(s - 0.23, s + 0.23, 0, 0.28, floor, top - floor, "brick", true);
      }
      const side = i % 2 === 0 ? 1 : -1,
        center = m + side * step * 0.135;
      for (let k = 0; k < 3; k++) {
        const y = floor + storey * k;
        for (const balcony of [false, true]) {
          const pos = balcony ? center : m - side * step * 0.265;
          featureWindows.push({
            ...loc(...xy(pos, inner ? 0.125 : 0.04)),
            axis,
            flip: dir < 0,
            y: y + (balcony ? 0.05 : 0.91),
            width: balcony ? 1.95 : 1.48,
            height: balcony ? 2.25 : 1.37,
            columns: 2,
            depth: 0.055,
            trimTone: balcony ? "garlandMetal" : "white",
            glassTone: "garlandPane",
            transomFraction: balcony ? 0.95 : 0.52,
          });
        }
        const l = center - 1.46,
          r = center + 1.46;
        panel(l, r, 0, 1.38, y - 0.16, 0.19, "stadiumCharcoal");
        fences.push({
          points: [point(xy(l, 0.1)), point(xy(l, 1.33)), point(xy(r, 1.33)), point(xy(r, 0.1))],
          y: y + 0.03,
          height: 0.96,
          pitch: 0.16,
          tone: "iron",
        });
      }
    }
    panel(end - 0.85, end, -0.5, 0.018, -0.4, floor + 0.4, "stadiumWhite");
  }
  if (north) {
    face("u", 42.75, 1, 52.4, 147.4, 12);
    face("u", 22.55, -1, 65, 132, 8, true);
    face("w", 52.4, -1, 22.55, 42.75, 2, false, true);
    face("w", 147.4, 1, 22.55, 42.75, 2, false, true);
  } else {
    face("u", -39, -1, 52.25, 146.85, 12, false, true);
    face("w", 52.25, -1, -39, 10.45, 6);
    face("w", 146.85, 1, -39, 10.15, 6, false, true);
    face("u", -19.5, 1, 74.2, 124.2, 6, true);
    face("w", 74.2, 1, -19.5, 10.45, 4, true);
    face("w", 124.2, -1, -19.5, 10.15, 4, true);
    face("u", 10.45, 1, 65, 74.2, 1, true);
    face("u", 10.15, 1, 124.2, 132, 1, true);
  }
  // Open brick stair lanterns flanking the cross-site walk, IMG_5934 and 5960.
  for (const east of [false, true]) {
    const a = north ? (east ? 18.4 : 19.1) : east ? 10.15 : 10.45,
      b = north ? 22.55 : east ? 13.9 : 14.2;
    const c = east ? 132.2 : 56.6,
      d = east ? 140.7 : 64.7,
      mid = (a + b) / 2,
      base = east ? 4.62 : north ? 1.16 : 1.25;
    for (const w of [c, d - 0.43]) {
      for (const u of [a, mid + 0.77]) wall(u, u === a ? mid - 0.77 : b, w, w + 0.43);
      box(mid - 0.77, mid + 0.77, w, w + 0.43, -0.2, base + 1.47, "brick", true);
      box(mid - 0.77, mid + 0.77, w, w + 0.43, top - 1.62, 1.62, "brick", true);
    }
    function wall(x: number, z: number, l: number, r: number) {
      volumes.push(flat(x, z, l, r, top, { bands: [], roofColor: "slate" }));
    }
    const side = north ? a : b - 0.36;
    wall(side, side + 0.36, c + 0.43, c + 2.33);
    wall(side, side + 0.36, d - 2.33, d - 0.43);
    volumes.push(
      flat(a, b, c, d, top + 0.01, {
        y0: top - 0.14,
        roof: "gable",
        ridge: 1.47,
        ridgeAlong: "w",
        gableTone: "divinityBrick",
        gableRake: true,
        rakeTone: "limestone",
        roofColor: "slate",
        bands: [],
      }),
    );
    for (let k = 0; k < 3; k++) {
      const y = floor + k * storey;
      // Landings at the ends leave a stairwell between them. East doors open at deck level.
      if (k === 0) {
        box(a, b, c + 0.44, d - 0.44, y - 0.19, 0.19, "slate");
      } else {
        box(a, b, c + 0.44, c + 2.35, y - 0.19, 0.19, "slate");
        box(a, b, c + 6.19, d - 0.44, y - 0.19, 0.19, "slate");
        box(a, mid - 0.65, c + 2.35, c + 6.19, y - 0.19, 0.19, "slate");
        box(mid + 0.65, b, c + 2.35, c + 6.19, y - 0.19, 0.19, "slate");
      }
      for (const w of [c + 0.49, d - 0.49])
        fences.push({ points: [point([a, w]), point([b, w])], y, height: 0.98, pitch: 0.15, tone: "iron" });
      const x = north ? a + 0.04 : b - 0.04;
      if (!east || k > 0) fences.push({ points: [point([x, c + 2.33]), point([x, d - 2.33])], y, height: 1, pitch: 0.15, tone: "iron" });
      if (k < 2)
        for (let j = 0; j < 16; j++)
          box(mid - 0.65, mid + 0.65, c + 2.35 + j * 0.24, c + 2.6 + j * 0.24, y + ((k ? 15 - j : j) * storey) / 16, 0.13, "slate");
    }
    const wallU = north ? b : a;
    box(north ? b : a - 0.3, north ? b + 0.3 : a, c, d, -0.35, floor + 0.35, "brick", true);
    doors.push({ ...loc(wallU, (c + d) / 2), axis: "u", flip: north, width: 1.18, height: 2.25, y: east ? floor : base });
  }
  if (!north) {
    paint(3, 30, 39.32, 52.2, "deck");
    paint(11, 22, 52.2, 56.6, "patio");
    paint(-44, 46, 147.42, 155.1, "deck");
    paint(-44, 46, 158.85, 164.6, "deck");
    for (let a = -43; a < 45; a += 2.75) {
      if (a < 13 || a > 20) paint(a, a + 0.09, 149.55, 155.05, "white", 2);
      paint(a, a + 0.09, 159, 164.5, "white", 2);
    }
    fences.push({ points: [point([-53, 64]), point([-53, 147]), point([-41, 147])], height: 1.48, pitch: 0.16, tone: "iron" });
    // Entry monument and brick borders to the central garden.
    box(9.58, 15.25, 50.84, 52.58, -0.34, 2.36, "brick", true);
    box(9.51, 15.32, 50.78, 52.64, 2.02, 0.11, "divinityBrick");
    mass.signs = [
      {
        ...loc(12.46, 50.79),
        turn: -90,
        y0: 1.18,
        width: 5.42,
        height: 0.55,
        text: "THE VILLAGE AT VANDERBILT",
        bg: "#873f32",
        fg: "#fffbee",
      },
    ];
    for (const a of [14.65, 18.62]) for (let i = 0; i < 5; i++) shrubs.push({ ...loc(a, 53.2 + i * 0.8), size: [1, 0.84, 0.91] });
    mass.walks = [
      { points: [point([16.72, 49]), point([16.72, 58.5])], width: 2.17, tone: "sidewalk" },
      { points: [point([16.75, 92]), point([5, 92]), point([5, 88])], width: 1.95, tone: "sidewalk" },
    ];
    for (const a of [15.52, 17.8]) paint(a, a + 0.16, 53, 143, "divinityBrick", 2);
    for (const b of [90.9, 92.95]) paint(5, 14, b, b + 0.15, "divinityBrick", 2);
    mass.stairs = [
      { ...loc(16.72, 56), axis: "w", flip: true, y0: 0.15, rise: 1.04, width: 2.24, risers: 6, tread: 0.34, rails: true, bare: true },
      { ...loc(16.75, 78), axis: "w", flip: true, y0: 1.8, rise: 1.05, width: 2.26, risers: 6, tread: 0.34, rails: true, bare: true },
    ];
    mass.stairs.push({
      ...loc(16.76, 130.18),
      axis: "w",
      flip: true,
      y0: 3.13,
      rise: 1.56,
      width: 2.36,
      risers: 9,
      tread: 0.37,
      rails: true,
      bare: true,
    });
    mass.ramps = [{ ...bounds(15.62, 17.88, 78, 87), axis: "w", y: [2.85, 2.97], foundation: true, tone: "patio" }];
    // Brick ring set into the path at the bench junction (IMG_5958).
    for (const [radius, tone, layer] of [
      [3.24, "patio", 3],
      [2.45, "divinityBrick", 4],
      [1.95, "patio", 5],
    ] as const) {
      groundPaint.push({
        points: Array.from({ length: 32 }, (_, i) =>
          point([16.75 + radius * Math.cos((i * Math.PI) / 16), 92 + radius * Math.sin((i * Math.PI) / 16)]),
        ),
        tone,
        layer,
      });
    }
    for (const a of [14.5, 18.08]) {
      box(a, a + 0.9, 123, 132, 1.35, 3.35, "limestone");
      box(a - 0.05, a + 0.95, 122.95, 132, 4.7, 0.14, "stadiumWhite");
    }
    for (const [a, b, y] of [
      [14.4, 69, 1.5],
      [13.8, 82, 3.18],
      [19.5, 112, 3.1],
      [14.8, 138, 4.66],
    ] as const) {
      beam(a, b, y - 0.42, a, b, y + 3.72, 0.085, 0.085);
      for (let j = 0; j < 8; j++) {
        const arc = (i: number): [number, number, number] => [
          a + 0.43 * (1 - Math.cos((i * Math.PI) / 8)),
          b,
          y + 3.72 + 0.43 * Math.sin((i * Math.PI) / 8),
        ];
        beam(...arc(j), ...arc(j + 1), 0.056, 0.056);
      }
      box(a + 0.65, a + 1.07, b - 0.21, b + 0.21, y + 3.55, 0.17, "iron");
      box(a + 0.72, a + 1, b - 0.14, b + 0.14, y + 3.45, 0.11, "stadiumWhite");
    }
    // Timber pergola, masonry counter, benches and fire ring.
    paint(3.1, 8.9, 85, 91, "patio");
    for (const a of [3.5, 8.5]) for (const b of [85.5, 90.5]) box(a - 0.13, a + 0.13, b - 0.13, b + 0.13, 3.08, 3.05, "woodOrange");
    for (const a of [3.5, 8.5]) box(a - 0.14, a + 0.14, 85, 91, 6.04, 0.26, "garlandBronze");
    for (let i = 0; i < 16; i++) box(3, 9, 85 + i * 0.39, 85.14 + i * 0.39, 6.29, 0.21, "garlandBronze");
    box(3.5, 4.3, 85.6, 90.4, 3.15, 1.17, "cobble");
    box(3.4, 4.43, 85.53, 90.47, 4.32, 0.09, "slate");
    for (const b of [86.4, 87.5, 88.6, 89.7]) {
      for (const a of [4.76, 5.13])
        for (const w of [b - 0.17, b + 0.17]) box(a - 0.025, a + 0.025, w - 0.025, w + 0.025, 3.28, 0.76, "iron");
      box(4.7, 5.19, b - 0.23, b + 0.23, 4.04, 0.08, "woodOrange");
      for (const y of [4.18, 4.31, 4.44]) box(5.13, 5.19, b - 0.22, b + 0.22, y, 0.08, "iron");
      for (const w of [b - 0.18, b + 0.18]) box(5.13, 5.19, w - 0.025, w + 0.025, 4.09, 0.41, "iron");
    }
    for (const a of [13.97, 19.55]) {
      for (const b of [91.15, 92.85]) box(a - 0.19, a + 0.19, b - 0.05, b + 0.05, 2.78, 0.81, "iron");
      for (let j = 0; j < 5; j++) {
        box(a - 0.25 + j * 0.11, a - 0.16 + j * 0.11, 91, 93, 3.59, 0.065, "iron");
        const x = a + (a < 16 ? -1 : 1) * 0.26;
        box(x - 0.035, x + 0.035, 91, 93, 3.65 + 0.11 * j, 0.085, "iron");
      }
    }
    paint(3, 8, 93.1, 98, "patio");
    box(3, 3.44, 93.1, 98, 3.18, 1.23, "cobble");
    box(3.44, 8, 97.56, 98, 3.18, 1.23, "cobble");
    for (let i = 0; i < 16; i++) {
      const at = (k: number): [number, number, number] => [
        5.45 + 0.83 * Math.cos((k * Math.PI) / 8),
        95.4 + 0.83 * Math.sin((k * Math.PI) / 8),
        3.55,
      ];
      beam(...at(i), ...at(i + 1), 0.25, 0.55, "cobble");
    }
  } else {
    paint(43, 47, 53, 144, "deck");
    for (const w of [55, 63, 71, 79, 87, 95, 103, 111]) paint(38, 43, w, w + 0.09, "white", 2);
    beam(43, 150, 4.46, 43, 150, 7.67, 0.23, 0.23);
    beam(43, 150, 7.67, 43, 154, 7.67, 0.24, 0.24);
  }
  return {
    recipe: north ? "village-north-tower" : "village-south-tower",
    family: "F7",
    wall: "brick_student_center",
    roof: "flat",
    levels: 3,
    floorHeight: storey,
    parts: [],
    parapet: false,
    confidence: "medium",
    needsPhoto: false,
    massing: mass,
  };
}

export const southTower = apartments(false);
export const northTower = apartments(true);
