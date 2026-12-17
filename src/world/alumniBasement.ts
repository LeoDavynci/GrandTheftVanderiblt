import { ALUMNI_FLOORS } from "../../shared/alumniFloorsPlan";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";
import { gridSeat, type FurnitureSeat } from "../props/furnitureSeats";
import type { MeshData } from "./buildingGeometry";
import { addCylinder } from "./buildingParts";
import { addBeam, addPolygon, uwBox, type GridPoint3 } from "./interiorParts";

const A = CONFIG.alumniInterior,
  B = A.basement,
  base = A.levels.B;
type Color = readonly number[];
const tone = (name: keyof typeof A.tones, k = 1): Color => [...A.tones[name].map((v) => v * k), 1];
const black = tone("iron", 0.72),
  rubber = tone("granite"),
  steel = tone("steel"),
  grey = tone("steel", 0.58);
const white = tone("plaster"),
  oak = tone("oakTrim", 0.75),
  light = [...A.glow.panel, 1];
const mid = ([a, b]: readonly [number, number]) => (a + b) / 2;

// Geometry uses the plan grid and heights above the basement. Only broad contact surfaces
// go into the collision mesh. All fittings share the floor's existing material batches.
export function fitBasement(solid: MeshData, detail: MeshData, glow: MeshData, seats: FurnitureSeat[], h: number): void {
  function box(u: number, w: number, y: number, du: number, dw: number, dy: number, c: Color, mesh = detail): void {
    uwBox(mesh, A.grid, u - du / 2, u + du / 2, w - dw / 2, w + dw / 2, base + y, dy, c);
  }
  function rod([u, w, y]: GridPoint3, [a, b, z]: GridPoint3, r: number, c: Color): void {
    addBeam(detail, A.grid, [u, w, base + y], [a, b, base + z], r, r, c);
  }
  function round(u: number, w: number, y: number, r: number, dy: number, c: Color, mesh = detail): void {
    const [x, z] = gridPoint(A.grid, u, w);
    addCylinder(mesh, x, base + y, z, r, dy, 16, c);
    // The shared cylinder is open underneath. Close recessed lamps for views from below.
    if (mesh === glow)
      addPolygon(
        mesh,
        A.grid,
        Array.from({ length: 16 }, (_, i) => [u + r * Math.sin((i * Math.PI) / 8), w + r * Math.cos((i * Math.PI) / 8), base + y]),
        c,
      );
  }
  function vent(u: number, w: number, y: number): void {
    box(u, w, y - 0.022, 0.65, 0.65, 0.024, white);
    box(u, w, y - 0.03, 0.53, 0.53, 0.01, grey);
    box(u, w, y - 0.042, 0.43, 0.43, 0.024, tone("limestone"));
    for (let i = -3; i <= 3; i++) box(u + i * 0.048, w, y - 0.045, 0.021, 0.34, 0.006, grey);
  }
  function fountain(u: number, w: number, back = 1): void {
    box(u, w, 0.61, 0.48, 0.43, 0.27, grey, solid);
    box(u, w, 0.88, 0.51, 0.46, 0.048, steel);
    box(u, w + back * 0.18, 0.92, 0.47, 0.09, 0.67, grey);
    box(u, w + back * 0.12, 1.02, 0.34, 0.045, 0.43, black);
    box(u, w + back * 0.09, 1.46, 0.39, 0.14, 0.07, steel);
    round(u + 0.15, w - back * 0.1, 0.928, 0.035, 0.07, steel);
  }

  // 5683: staggered porcelain planks running lengthwise below a suspended grid.
  function planks(start: number, end: number, left: number, right: number): void {
    const count = Math.ceil((end - start) / B.plankWidth),
      pitch = (end - start) / count;
    box((start + end) / 2, (left + right) / 2, 0.001, end - start, right - left, 0.003, grey);
    for (let i = 0; i < count; i++) {
      for (let w = left - ((i % 3) * B.plankLength) / 3; w < right; w += B.plankLength) {
        const a = Math.max(w, left),
          b = Math.min(w + B.plankLength, right);
        if (b - a > 0.01)
          box(
            start + (i + 0.5) * pitch,
            (a + b) / 2,
            0.004,
            pitch - 0.008,
            b - a - 0.008,
            0.005,
            tone("stoneTile", 1 + 0.055 * Math.sin(37 * i + w * 7)),
          );
      }
    }
  }
  planks(-65.79, -63.6, -12.46, 11.13);
  planks(-63.6, -52.58, -15.9, -10.66);
  for (let i = 0; i < 20; i++) {
    const w = -12.4 + 1.2 * i;
    box(-64.7, w, h - 0.012, 2.23, 0.018, 0.015, steel);
    if (i % 2 === 1) round(-64.7, w + 0.6, h - 0.032, 0.106, 0.034, light, glow);
  }
  for (const u of [-65.05, -64.35]) box(u, -0.65, h - 0.011, 0.016, 23.6, 0.012, steel);

  for (const w of [-8.04, 3.61, 7.4]) {
    box(-63.61, w, 1.05, 0.04, 0.69, 1.04, grey);
    box(-63.64, w, 1.08, 0.022, 0.63, 0.98, tone("steel", 0.79));
    box(-63.67, w + 0.22, 1.51, 0.038, 0.035, 0.12, black);
  }
  for (const r of ALUMNI_FLOORS.B.walls) {
    const du = r.u[1] - r.u[0],
      dw = r.w[1] - r.w[0];
    const gym = mid(r.w) < -16.1;
    box(mid(r.u), mid(r.w), 0, du + (du < dw ? 0.044 : 0), dw + (du < dw ? 0 : 0.044), A.baseboard, gym ? grey : oak);
  }
  for (const r of [...ALUMNI_FLOORS.B.doors, ...ALUMNI_FLOORS.B.lintels]) {
    if (("steel" in r && r.steel) || ("bay" in r && r.bay)) continue;
    const u = mid(r.u),
      w = mid(r.w),
      du = r.u[1] - r.u[0],
      dw = r.w[1] - r.w[0];
    const closed = ALUMNI_FLOORS.B.doors.includes(r);
    const along = du > dw,
      trim = closed ? tone("iron", 1.75) : oak;
    for (const sign of [-1, 1])
      box(
        u + (along ? (sign * du) / 2 : 0),
        w + (along ? 0 : (sign * dw) / 2),
        0,
        along ? 0.08 : du + 0.06,
        along ? dw + 0.06 : 0.08,
        2.4,
        trim,
      );
    box(u, w, 2.36, du + 0.07, dw + 0.07, 0.095, trim);
    if (closed) {
      box(u + (along ? du * 0.32 : 0), w + (along ? 0 : dw * 0.32), 0.98, along ? 0.16 : du + 0.14, along ? dw + 0.14 : 0.16, 0.036, steel);
    }
  }

  // 5682, 5684-86, 5692: dark central tile, opposing stone niches, oak reveals.
  const center = -57.1;
  box(center, -13.28, 0.01, 4.46, 5.24, 0.006, rubber);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 8; j++)
      box(
        center + (i - 3) * 0.62,
        -13.28 + (j - 3.5) * 0.64,
        0.016,
        0.612,
        0.632,
        0.004,
        tone("stoneBorder", 0.72 + 0.07 * Math.sin(i * 42 + j)),
      );
  for (const sign of [-1, 1]) {
    const w = -13.28 + sign * 2.54;
    box(center, w + sign * 0.035, 0, 3.08, 0.044, h, grey);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 4; j++) {
        const du = 0.75;
        box(center + (j - 1.5) * du, w, i * 0.32, du - 0.009, 0.066, 0.313, tone("stoneWall", 0.76 + 0.135 * Math.sin(i * 49 + j * 34)));
      }
    for (const side of [-1, 1]) {
      box(center + side * 1.53, w, 0, 0.09, 0.17, h, oak);
      const u = center + side * 1.88;
      box(u, w, 1.75, 0.11, 0.13, 0.32, black);
      round(u, w - sign * 0.08, 1.92, 0.055, 0.39, light, glow);
    }
    box(center + sign * 2.22, -13.28, h - 0.2, 0.36, 5.27, 0.2, white);
    for (const v of [-14.85, -11.71]) round(center + sign * 1.52, v, h - 0.033, 0.105, 0.04, light, glow);
  }
  vent(center, -13.28, h);
  for (let i = -4; i <= 4; i++) box(center + i * 1.2, -13.28, h - 0.009, 0.013, 5.25, 0.01, steel);
  for (let j = -3; j <= 3; j++) box(center, -13.28 + j * 0.64, h - 0.01, 10.45, 0.012, 0.012, steel);
  box(center, -11.24, 0.18, 2.24, 0.82, 0.18, grey, solid);
  for (const side of [-1, 1]) {
    box(center + side * 1.08, -11.24, 0.32, 0.12, 0.82, 0.44, white);
    for (const w of [-11.56, -10.94]) box(center + side, w, 0.02, 0.05, 0.05, 0.18, black);
    round(center + side * 1.49, -11.21, 0.02, 0.26, 0.84, tone("bronze", 0.58), solid);
    round(center + side * 1.49, -11.21, 0.86, 0.19, 0.01, black);
  }
  for (const u of [center - 0.67, center, center + 0.67]) {
    box(u, -11.24, 0.36, 0.66, 0.8, 0.13, white);
    box(u, -10.96, 0.49, 0.66, 0.19, 0.48, white);
    seats.push(gridSeat(A.grid, u, -11.34, base, 0, -1, 0.49, "bench"));
  }
  box(center, -15.5, 0.02, 1.56, 0.56, 0.89, oak, solid);
  box(center, -15.5, 0.91, 1.58, 0.58, 0.035, steel);
  for (const u of [center - 0.49, center, center + 0.49]) round(u, -15.5, 0.945, 0.125, 0.009, black);
  fountain(-61.57, -12.23, -1);
  box(-53.27, -15.44, 0, 0.33, 0.38, 0.04, grey);
  box(-53.27, -15.44, 0, 0.06, 0.06, 1.12, grey);
  box(-53.27, -15.44, 1.08, 0.21, 0.21, 0.33, black);
  box(-53.27, -15.32, 1.15, 0.16, 0.05, 0.24, white);

  // 5687-91: from the lobby looking toward bearing 329, the treadmills are
  // on the left, the central multi-gym to the right, free weights at the back.
  const room = B.gym;
  box(mid(room.u), mid(room.w), 0.001, room.u[1] - room.u[0], room.w[1] - room.w[0], 0.01, rubber);
  // Subtle rubber mat seams and contact shadows keep the feet grounded.
  for (let i = 1; i < 14; i++) box(room.u[0] + i * 1.245, mid(room.w), 0.011, 0.02, 9.19, 0.002, tone("granite", 0.92));
  for (let i = 1; i < 7; i++) box(mid(room.u), room.w[0] + i * 1.314, 0.011, 17.42, 0.02, 0.002, tone("granite", 0.92));
  function shadow(u: number, w: number, du: number, dw: number): void {
    box(u, w, 0.014, du + 0.12, dw + 0.12, 0.002, tone("granite", 0.82));
    box(u, w, 0.016, du, dw, 0.002, tone("granite", 0.64));
  }
  for (const u of [-65.97, -48.06]) box(u, -20.92, 0.002, 0.6, 3.54, 0.008, rubber);
  for (const u of [-63, -57, -51]) {
    box(u, -20.7, h - 0.046, 4.81, 7.5, 0.05, tone("ceilingTile", 0.96));
    for (const offset of [-1.88, 0, 1.88]) {
      box(u + offset, -20.7, h - 0.074, 0.13, 6.7, 0.032, grey);
      box(u + offset, -20.7, h - 0.087, 0.09, 6.68, 0.015, light, glow);
    }
    vent(u, -16.62, h);
  }
  for (const u of [-60, -54]) box(u, -20.7, h - 0.19, 0.54, 9.2, 0.2, white);
  for (const w of [-17, -24.57]) box(-57, w, h - 0.2, 17.48, 0.79, 0.21, white);
  // Mirror panels above the back skirting, with metal joints and oblique highlights.
  // Two banks leave the opening into 001 unobstructed.
  for (const u of [-59.45, -58.15, -55.02, -53.72]) {
    box(u, -25.28, 0.53, 1.29, 0.045, 1.24, [0.41, 0.46, 0.47, 1]);
    box(u, -25.25, 0.49, 1.3, 0.068, 0.045, steel);
    const p = (x: number, y: number): GridPoint3 => [u + x, -25.253, base + y];
    addPolygon(detail, A.grid, [p(-0.58, 0.54), p(-0.39, 0.54), p(0.33, 1.76), p(0.14, 1.76)], [0.49, 0.54, 0.55, 1]);
  }
  // Deep reveals under the high windows on both short walls.
  for (const u of [-65.73, -48.27]) {
    box(u, -20.92, 1.78, 0.22, 3.64, 0.07, grey);
    for (const w of [-22.64, -21.51, -20.33, -19.2]) box(u, w, 1.84, 0.08, 0.06, 0.8, grey);
    box(u, -20.92, 2.61, 0.1, 3.55, 0.05, grey);
  }
  for (const u of B.rackCenters) {
    box(u, -24.95, 0.024, 2.51, 0.43, 0.35, black, solid);
    for (const side of [-1, 1]) {
      const a = u + side * 1.16;
      rod([a, -24.63, 0.03], [a, -25.1, 1.04], 0.07, grey);
      box(a, -24.94, 0.015, 0.09, 0.66, 0.075, black);
    }
    for (let row = 0; row < 2; row++) {
      const y = 0.42 + row * 0.42,
        w = -24.83 - row * 0.18;
      box(u, w, y, 2.54, 0.22, 0.06, black);
      for (let j = 0; j < 8; j++) {
        const a = u + (j - 3.5) * 0.31,
          size = 0.24 - j * 0.011 - row * 0.045;
        box(a, w, y + 0.13, 0.037, 0.38, 0.037, steel);
        for (const s of [-1, 1]) box(a, w + s * 0.16, y + 0.15 - size / 2, size, 0.115, size, black);
      }
    }
  }

  for (const u of B.treadmills) {
    shadow(u, -18.49, 0.97, 2.31);
    box(u, -17.68, 0.17, 0.84, 0.39, 0.23, rubber, solid);
    box(u, -18.49, 0.025, 0.91, 2.25, 0.16, black, solid);
    box(u, -18.56, 0.185, 0.67, 1.98, 0.018, tone("iron", 1.55));
    for (const s of [-1, 1]) {
      const a = u + s * 0.401;
      rod([a, -17.48, 0.18], [a, -17.81, 1.19], 0.085, grey);
      rod([a, -17.81, 1.14], [a, -18.28, 1.01], 0.068, black);
      box(a, -18.6, 0.185, 0.067, 1.95, 0.016, grey);
    }
    box(u, -17.76, 1.09, 0.92, 0.28, 0.14, black, solid);
    rod([u - 0.25, -17.82, 1.2], [u + 0.25, -17.82, 1.2], 0.18, black);
    box(u, -17.7, 1.22, 0.48, 0.096, 0.31, black);
    box(u, -17.753, 1.26, 0.39, 0.016, 0.23, tone("bookC"));
    for (const s of [-1, 0, 1]) box(u + s * 0.085, -17.908, 1.17, 0.05, 0.02, 0.03, tone(s ? "steel" : "bookA"));
  }
  for (const u of [-64.52, -62.32, -58.15, -55.91]) box(u, -16.2, 1.71, 1.03, 0.12, 0.61, black);
  box(-60.1, -16.23, 2.47, 0.44, 0.15, 0.19, [0.1, 0.85, 0.31, 1], glow);
  fountain(-56.93, -16.38);

  function bench(u: number, w: number): void {
    shadow(u, w, 1.54, 0.42);
    for (const a of [u - 0.55, u + 0.55]) {
      box(a, w, 0.018, 0.09, 0.54, 0.07, grey);
      box(a, w, 0.08, 0.07, 0.08, 0.34, steel);
    }
    box(u, w, 0.39, 1.58, 0.34, 0.098, black, solid);
  }
  bench(-56.9, -23.4);
  bench(-60.21, -21.15);
  function weights(u: number, w: number): void {
    shadow(u, w, 0.82, 0.61);
    box(u, w, 0.05, 0.52, 0.46, 1.96, grey, solid);
    box(u, w - 0.235, 0.23, 0.37, 0.02, 1.65, black);
    for (let i = 0; i < 13; i++) box(u, w - 0.261, 0.25 + i * 0.052, 0.34, 0.04, 0.043, rubber);
    for (const side of [-1, 1]) round(u + side * 0.269, w, 0.035, 0.049, 2.09, steel);
    box(u, w, 2, 0.64, 0.46, 0.12, steel);
  }
  // The radial cable station has four outriggers and independent seats.
  const x = -54.96,
    z = -20.93;
  weights(x, z);
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const) {
    const p = (d: number, y: number, side = 0): GridPoint3 => [x + a * d + b * side, z + b * d - a * side, y];
    rod(p(0, 0.08), p(1.42, 0.08), 0.1, steel);
    rod(p(1.39, 0.08, -0.33), p(1.39, 0.08, 0.33), 0.09, grey);
    rod(p(0.36, 0.09), p(0.47, 2.23), 0.079, steel);
    rod(p(0.45, 2.19), p(1.11, 2.36), 0.064, steel);
    rod(p(1.11, 2.36), p(1.11, 1.98), 0.018, black);
    rod(p(1.11, 1.98, -0.48), p(1.11, 1.98, 0.48), 0.039, black);
    rod(p(0.88, 0.08), p(0.88, 0.54), 0.077, grey);
    box(x + a * 0.88, z + b * 0.88, 0.47, 0.41, 0.41, 0.084, black, solid);
    rod(p(0.59, 0.61), p(0.54, 1.14), 0.32, black);
  }
  for (const u of [-52.07, -50.41]) {
    weights(u, -16.68);
    rod([u, -16.87, 0.15], [u, -18.27, 0.15], 0.12, steel);
    rod([u, -17.8, 0.16], [u, -17.8, 0.54], 0.096, steel);
    box(u, -17.8, 0.46, 0.49, 0.48, 0.12, black, solid);
    rod([u, -17.42, 0.55], [u, -17.26, 1.24], 0.32, black);
    for (const s of [-1, 1]) {
      rod([u, -16.86, 1.78], [u + s * 0.59, -17.2, 1.49], 0.065, steel);
      rod([u + s * 0.59, -17.2, 1.49], [u + s * 0.59, -17.79, 1.04], 0.062, black);
    }
  }
  for (const u of [-64.65, -63.26, -61.87]) {
    box(u, -22.26, 0.05, 0.57, 1.49, 0.36, black, solid);
    rod([u, -22.8, 0.28], [u, -22.48, 1.53], 0.104, grey);
    box(u, -22.48, 1.46, 0.43, 0.17, 0.32, black);
    for (const s of [-1, 1]) {
      rod([u + s * 0.26, -22.9, 0.16], [u + s * 0.26, -21.57, 0.39], 0.068, steel);
      rod([u + s * 0.26, -22.81, 0.22], [u + s * 0.26, -22.23, 1.55], 0.054, black);
      box(u + s * 0.26, -21.78, 0.36, 0.18, 0.46, 0.045, rubber);
    }
  }
}
