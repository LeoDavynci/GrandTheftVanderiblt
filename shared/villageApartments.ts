import type { Massing, Override, SlabTone, Volume } from "./buildingSpecs";
import { garageRuns, halfAisle, stallDepth, stallWidth } from "./villageGarage";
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
    if (north) {
      for (let i = a + 3; i < b - 1; i += 7) for (let j = c + 3; j < d - 1; j += 7) {
        box(i - 0.23, i + 0.23, j - 0.23, j + 0.23, -0.3, floor - 0.27, "limestone");
        box(i + 0.6, i + 1.8, j, j + 0.19, floor - 0.62, 0.06, "white");
      }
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
  if (!north) {
    // Leave the elbows of the U clear for turning. Each structural bay spans three stalls.
    const ceiling = floor - 0.57;
    for (const { across, start, center, bays } of garageRuns) {
      const xy = (s: number, t: number): [number, number] => across ? [center + t, s] : [s, center + t];
      const rect = (s: number, t: number, length: number, width: number): [number, number, number, number] =>
        across ? [center + t - width / 2, center + t + width / 2, s - length / 2, s + length / 2]
          : [s - length / 2, s + length / 2, center + t - width / 2, center + t + width / 2];
      for (let i = 0; i <= bays * 3; i++) {
        const s = start + i * stallWidth;
        for (const dir of [-1, 1]) {
          const edge = dir * halfAisle;
          paint(...rect(s, edge + dir * stallDepth / 2, 0.1, stallDepth), "recLine", 2);
          if (i < bays * 3) {
            const mid = s + stallWidth / 2;
            box(...rect(mid, edge + dir * 4.74, 1.68, 0.19), 1, 0.21, "recBench");
            for (const end of [-0.59, 0.59])
              box(...rect(mid + end, edge + dir * 4.74, 0.19, 0.21), 1.04, 0.18, "recYellow");
          }
          if (i % 3 !== 0) continue;
          const t = edge + dir * 0.42;
          const [u, w] = xy(s, t);
          volumes.push(flat(u - 0.24, u + 0.24, w - 0.24, w + 0.24, ceiling, { solidWall: "towerConcrete", bands: [] }));
          box(...rect(s, t, 0.52, 0.52), 0.89, 0.74, "recYellow");
          box(...rect(s, t, 0.53, 0.53), 1.39, 0.1, "stadiumCharcoal");
          box(...rect(s, t, 0.8, 0.8), ceiling - 0.42, 0.42, "towerConcrete");
        }
        if (i % 3 !== 0) continue;
        box(...rect(s, 0, 0.42, 17.6), ceiling - 0.3, 0.3, "towerConcrete");
        if (i === bays * 3) continue;
        for (const offset of [2.05, 6.05]) {
          box(...rect(s + offset, 0, 1.96, 0.44), ceiling - 0.14, 0.14, "oldCentralRidge");
          box(...rect(s + offset, 0, 1.84, 0.34), ceiling - 0.18, 0.04, "white");
        }
        // Two-way directional arrows, offset from the center of the lane.
        for (const dir of [-1, 1]) {
          const t = (across ? -dir : dir) * 1.4;
          const x = s + 4.05;
          paint(...rect(x, t, 1.75, 0.16), "recLine", 2);
          groundPaint.push({ points: [point(xy(x + dir * 1.42, t)), point(xy(x + dir * 0.74, t - 0.44)),
            point(xy(x + dir * 0.74, t + 0.44))], tone: "recLine", layer: 3 });
        }
      }
      const end = start + bays * 3 * stallWidth;
      for (const side of [-1, 1]) {
        box(...rect((start + end) / 2, side * 2.96, end - start, 0.09), ceiling - 0.42, 0.11, "divinityBrick");
        paint(...rect((start + end) / 2, side * (halfAisle + stallDepth), end - start, 0.1), "recLine", 2);
      }
    }
    // Drain across the narrow exit beside the garden stairs (IMG_5954).
    box(10, 10.46, 66.48, 68.02, -0.3, floor + 0.3, "stadiumWhite");
    box(10, 10.46, 72.28, 73.36, -0.3, floor + 0.3, "stadiumWhite");
    box(10, 10.46, 68.02, 72.28, 3.51, floor - 3.51, "stadiumWhite");
    paint(10.45, 15.62, 68, 72.3, "patio");
    paint(10.14, 10.43, 68, 72.3, "iron", 2);
    for (let w = 68.04; w < 72.3; w += 0.15) paint(10.14, 10.43, w, w + 0.035, "oldCentralRidge", 3);
    // Connect the west drive to the aisle beyond the last row of wheel stops.
    for (const u of [4.05, 8.74]) {
      paint(u, u + 0.11, 46, 58.75, "recYellow", 2);
      box(u, u + 0.17, 52.85, 53.02, -0.2, 2.35, "recYellow");
    }
    for (const u of [5.48, 7.36]) {
      const dir = u < 6 ? 1 : -1;
      paint(u - 0.09, u + 0.09, 55.1, 56.9, "white", 2);
      groundPaint.push({ points: [point([u, 56 + dir * 1.55]), point([u - 0.48, 56 + dir * 0.84]),
        point([u + 0.48, 56 + dir * 0.84])], tone: "white", layer: 3 });
    }
    for (const u of [5.42, 7.42]) box(u, u + 0.05, 53, 53.05, 3.94, 0.23, "iron");
    box(5, 7.86, 52.96, 53.09, 3.43, 0.54, "garlandBronze");
    // Concrete back wall at the uphill end of the basement.
    volumes.push(flat(-39, 10.15, 144, 146.85, ceiling, { solidWall: "towerConcrete", bands: [] }));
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
      const solid = closed || (axis === "u" && s > 119) || (!inner && axis === "w" && i === bays - 1 && (north || dir > 0)) || (north && !inner && i === 0);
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
    // IMG_5960/5961 show the steel landing across the opening and a recessed door.
    // Infer paired return flights in the west half. Successive floors must never
    // reverse over the same strip of treads: the underside would cut off the turn.
    const wallU = north ? b : a, outside = north ? a : b;
    const turn = c + 1.81, start = c + 4.24, doorW = start + 0.96;
    const entry = east ? floor : base;
    const levels = east ? [floor, floor + storey, floor + 2 * storey]
      : [base, floor, floor + storey, floor + 2 * storey];
    const near = a + 0.43, far = b - 0.43;
    // Return the pier to the landing and fill the space below the first flight.
    wall(side, side + 0.36, c + 2.33, start);
    box(a, b, c + 0.43, start, -0.3, entry + 0.3, "patio");
    box(a, b, start, d - 0.43, -0.3, entry + 0.14, "towerConcrete");
    for (const w of [c, d - 0.43])
      box(mid - 0.79, mid + 0.79, w - 0.045, w + 0.475, base + 1.27, 0.075, "limestone");
    const inner = north ? b - 0.08 : a;
    box(inner, inner + 0.08, c + 0.43, d - 0.43, entry, top - entry, "stadiumWhite");
    for (const w of [start, d - 2.33]) {
      const jamb = w === start ? w - 0.13 : w;
      box(side - 0.035, side + 0.395, jamb, jamb + 0.13, entry, top - entry, "limestone");
    }
    const guard = (u: number, w: number, v: number, z: number, y: number) =>
      fences.push({ points: [point([u, w]), point([v, z])], y, height: 1.02, pitch: 0.135, tone: "garlandBronze" });
    function landing(l: number, r: number, y: number) {
      box(a, b, l, r, y - 0.16, 0.16, "slate");
      for (const w of [l, r - 0.12]) box(a, b, w, w + 0.12, y - 0.25, 0.12, "garlandBronze");
      for (let w = l + 0.32; w < r - 0.13; w += 0.34)
        box(a, b, w, w + 0.065, y - 0.21, 0.06, "garlandBronze");
    }
    function flight(left: number, right: number, from: number, to: number, low: number, high: number) {
      const count = Math.ceil((high - low) / 0.195);
      const rise = (high - low) / count, run = (to - from) / (count - 1);
      for (let t = 0; t < count - 1; t++) {
        const w = from + t * run, next = w + run;
        const y = low + (t + 1) * rise;
        box(left, right, Math.min(w, next), Math.max(w, next), y - rise - 0.025, rise + 0.025, "slate");
        const lip = w + Math.sign(run) * 0.045;
        box(left, right, Math.min(w, lip), Math.max(w, lip), y - 0.009, 0.016, "oldCentralRidge");
      }
      for (const u of [left + 0.065, right - 0.065]) {
        beam(u, from, low - 0.09, u, to, high - rise - 0.09, 0.12, 0.24, "garlandBronze");
        beam(u, from, low + 1.02, u, to, high + 1.02, 0.066, 0.066, "garlandBronze");
        for (let t = 0; t <= 2 * (count - 1); t++) {
          const w = from + t * run / 2, y = low + t * rise / 2;
          const width = t % (count - 1) === 0 ? 0.055 : 0.027;
          box(u - width / 2, u + width / 2, w - width / 2, w + width / 2, y - 0.05, 1.08, "garlandBronze");
        }
      }
    }
    for (let k = 0; k < levels.length; k++) {
      const y = levels[k]!, next = levels[k + 1];
      landing(start, d - 0.43, y);
      guard(mid - 0.77, d - 0.49, mid + 0.77, d - 0.49, y);
      if (k > 0) guard(outside, start, outside, d - 2.33, y);
      // Close only the unused half of the well on the lowest and highest floors.
      if (!k) guard(mid, start, far, start, y);
      if (next === undefined) guard(near, start, mid, start, y);
      if (next !== undefined) {
        const half = (y + next) / 2;
        landing(c + 0.43, turn, half);
        guard(mid - 0.77, c + 0.49, mid + 0.77, c + 0.49, half);
        flight(near, mid - 0.035, start, turn, y, half);
        flight(mid + 0.035, far, turn, start, half, next);
      }
      // All floors share the dark door and narrow vision panel in IMG_5961.
      {
        const face = wallU + (north ? -0.12 : 0.12);
        box(face - 0.035, face + 0.035, doorW - 0.64, doorW + 0.64, y, 2.27, "limestone");
        box(face - 0.06, face + 0.06, doorW - 0.55, doorW + 0.55, y, 2.18, "stadiumCharcoal");
        box(face - 0.071, face + 0.071, doorW - 0.34, doorW - 0.19, y + 1.17, 0.78, "garlandPane");
        box(face - 0.1, face + 0.1, doorW - 0.43, doorW - 0.33, y + 1, 0.09, "garlandMetal");
      }
    }
    // The upper east sidewalk meets the north entrance below the first floor.
    if (north && east) for (let t = 0; t < 2; t++)
      box(a - 0.64 + t * 0.32, a - 0.32 + t * 0.32, start, d - 2.33, 4.2, 0.52 + 0.16 * t, "slate");
    box(north ? b : a - 0.3, north ? b + 0.3 : a, c, d, -0.35, floor + 0.35, "brick", true);
    doors.push({ ...loc(wallU, doorW), axis: "u", flip: north, width: 1.18, height: 2.25, visual: false, y: entry });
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
      { ...loc(6.43, 53.11), axis: "w", y0: 3.46, width: 2.75, height: 0.48, text: "EXIT", bg: "#175443", fg: "#ffffff" },
      { ...loc(6.43, 52.94), axis: "w", flip: true, y0: 3.46, width: 2.75, height: 0.48, text: "PARKING", bg: "#234360", fg: "#ffffff" },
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
      [14.4, 66.9, 1.28],
      [13.8, 82, 3.18],
      [19.5, 112, 3.1],
      [14.8, 139.75, 4.66],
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
    // Timber pergola, masonry counter, benches and courtyard grill.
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
    // Freestanding grill on the masonry pad. The grate faces the pergola.
    box(5.06, 5.84, 95.08, 95.72, 3.04, 0.34, "towerConcrete");
    box(5.32, 5.58, 95.27, 95.53, 3.38, 0.59, "iron");
    box(4.81, 6.09, 95, 95.8, 3.97, 0.21, "garlandBronze");
    box(4.85, 6.05, 95.04, 95.76, 4.18, 0.05, "iron");
    box(4.81, 6.09, 95.76, 95.82, 4.18, 0.41, "iron");
    for (const x of [4.81, 6.03]) {
      box(x, x + 0.06, 95, 95.76, 4.18, 0.39, "iron");
      const left = x < 5 ? x - 0.33 : x + 0.06;
      box(left, left + 0.33, 95.05, 95.73, 4.13, 0.055, "garlandMetal");
      box(x, x + 0.06, 94.85, 95.75, 4.27, 0.044, "garlandMetal");
    }
    for (let i = 0; i < 10; i++) {
      const z = 95.02 + i * 0.079;
      box(4.84, 6.06, z, z + 0.029, 4.27, 0.032, "garlandMetal");
    }
    box(4.8, 6.1, 94.8, 94.86, 4.26, 0.065, "iron");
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
