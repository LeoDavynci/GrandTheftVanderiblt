import { toGrid } from "../../shared/grid";
import { CONFIG } from "../core/config";
import { gridSeat, type FurnitureSeat } from "../props/furnitureSeats";
import type { BuildingEntrance } from "./buildingEntrances";
import { emptyMesh } from "./buildingGeometry";
import { addBox, addCylinder } from "./buildingParts";
import { addBeam, addPolygon, type GridPoint3, type InteriorBuild, type InteriorLight } from "./interiorParts";

const R = CONFIG.rothschildInterior;
const H = R.hallHeight;
type Zone = "dining" | "great" | "lobby";
// Door stations on the Facilities plot, using the registration in rothschildFit.
// Each wing loads independently. Local x runs down the long axis, w to its right.
const portals = [
  ["great", 834, 474, 10, 0, -1, 0],
  ["dining", 631, 594, -8.55, -5.25, 0, 1],
  ["dining", 800, 594, 8.55, -5.25, 0, 1],
  ["lobby", 523, 528, -6, 0, 1, 0],
  ["dining", 570, 588, -18, -5.25, 0, 1],
  ["lobby", 864, 528, 0, 4, 0, -1],
  ["dining", 913, 588, 18, -5.25, 0, 1],
] as const;
function station(d: BuildingEntrance) {
  const [u, w] = toGrid(58.9, d.x, d.z);
  const distance = (p: (typeof portals)[number]) => Math.hypot(u + 382.65 - (p[1] - 170) * 0.101, w + 115.6 - (p[2] - 25) * 0.103);
  return portals.reduce((a, b) => (distance(a) < distance(b) ? a : b));
}
const wood = 0x713523,
  trim = 0x984d31,
  dark = 0x401e19,
  brass = 0xbb9151,
  iron = 0x332b28,
  cream = 0xf4e4cc,
  milk = 0xffedc7,
  stone = 0xd4c4ae,
  steel = 0x999995;
const rgb = (n: number) => [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];

export function buildRothschildInterior(door: BuildingEntrance): InteriorBuild {
  const entry = station(door),
    zone: Zone = entry[0];
  const solid = emptyMesh(),
    detail = emptyMesh(),
    glow = emptyMesh(),
    glass = emptyMesh();
  const seats: FurnitureSeat[] = [],
    lights: InteriorLight[] = [];
  const box = (x: number, w: number, y: number, a: number, b: number, h: number, c: number, m = detail) =>
    addBox(m, x, y, -w, a, h, b, 0, rgb(c));
  const beam = (a: GridPoint3, b: GridPoint3, r: number, c: number, d = r) => addBeam(detail, 90, a, b, r, d, rgb(c));
  const cyl = (x: number, w: number, y: number, r: number, h: number, c: number, m = detail) =>
    addCylinder(m, x, y, -w, r, h, 16, rgb(c));
  const light = (x: number, w: number, h: number, intensity: number, range = 11) =>
    lights.push({ x, z: -w, y: R.elevation + h, intensity, range });
  function chandelier(x: number, w: number, ceiling: number, y: number, r: number) {
    const pt = (i: number, h: number, s = 1): GridPoint3 => [
      x + r * s * Math.cos((i * Math.PI) / 12),
      w + r * s * Math.sin((i * Math.PI) / 12),
      h,
    ];
    cyl(x, w, y + 0.68, 0.024, ceiling - y - 0.68, iron);
    for (let i = 0; i < 24; i++) {
      for (const dy of [0, 0.16]) beam(pt(i, y + dy), pt(i + 1, y + dy), 0.048, iron);
      if (i % 2 === 0) {
        const [a, b] = pt(i, y);
        cyl(a, b, y, 0.063, 0.23, brass);
        cyl(a, b, y + 0.22, 0.072, 0.19, milk, glow);
      }
      if (i % 6 === 0) beam(pt(i, y + 0.16), pt(i, y + 0.76, 0), 0.026, iron);
    }
  }
  // Wall painters work along either axis. Positive offset projects into the room.
  function wall(cross: boolean, pos: number, side: number) {
    const at = (t: number, d: number, y: number): GridPoint3 => (cross ? [pos + d * side, t, y] : [t, pos + d * side, y]);
    function band(t: number, y: number, len: number, h: number, c: number, d = 0.03, b = 0.05, m = detail) {
      const [x, w] = at(t, d, y);
      box(x, w, y, cross ? b : len, cross ? len : b, h, c, m);
    }
    function panels(a: number, b: number, h: number, top = Math.min(4.8, h)) {
      const len = b - a,
        t = (a + b) / 2;
      band(t, 0, len, top, wood, -0.1, 0.2, solid);
      if (h > top) band(t, top, len, h - top, cream, -0.1, 0.2, solid);
      const n = Math.ceil(len / 1.15);
      for (let i = 0; i <= n; i++) band(a + (i * len) / n, 0, 0.075, top, trim);
      for (const y of [0, 0.88, top - 0.18, ...(top > 3 ? [2.9] : [])]) {
        band(t, y, len, 0.12, dark, 0.045, 0.09);
        band(t, y + 0.085, len, 0.045, trim, 0.065, 0.1);
      }
    }
    function sconce(t: number) {
      band(t, 2.05, 0.3, 0.48, iron, 0.09, 0.115);
      for (const s of [-1, 1]) band(t + s * 0.09, 2.12, 0.115, 0.34, milk, 0.17, 0.14, glow);
      band(t, 2.04, 0.37, 0.065, brass, 0.16, 0.2);
    }
    function window(t: number, len: number, sill: number, top: number, rise: number, cols: number, lattice = false) {
      const spring = top - rise;
      band(t, sill, len, spring - sill, 0x152128, 0.112, 0.045);
      for (let i = 0; i < cols; i++) {
        const u = t - len / 2 + ((i + 0.5) * len) / cols;
        band(u, sill + 0.05, len / cols - 0.08, spring - sill - 0.08, i % 2 ? 0x354044 : 0x263339, 0.14, 0.02);
      }
      const arch = (q: number, d: number) => at(t + (q * len) / 2, d, top - rise * (0.58 * Math.abs(q) + 0.42 * q * q));
      for (let i = -10; i < 10; i++) {
        const a = i / 10,
          b = (i + 1) / 10;
        if (rise) addPolygon(detail, 90, [at(t, 0.14, spring), arch(a, 0.14), arch(b, 0.14)], rgb(0x263339));
        for (const d of [0.16, 0.22]) beam(arch(a, d), arch(b, d), 0.108, d === 0.16 ? dark : trim, 0.135);
      }
      for (let i = 0; i <= cols * 2; i++) {
        const q = i / cols - 1;
        band(t + (len * q) / 2, sill, i % 2 ? 0.025 : 0.105, arch(q, 0)[2] - sill, i % 2 ? iron : dark, 0.176, 0.075);
      }
      for (let y = sill; y < spring; y += 0.52) band(t, y, len, 0.032, iron, 0.176, 0.033);
      for (const y of [sill, spring]) band(t, y, len + 0.18, 0.105, dark, 0.18, 0.13);
      if (lattice)
        for (const s of [-1, 1])
          for (let k = 0; k < 6; k++)
            for (let i = 0; i < cols; i++) {
              const x = t - len / 2 + ((i + 0.5) * len) / cols;
              beam(
                at(x - (s * len) / cols / 2, 0.223, sill + (k * (spring - sill)) / 6),
                at(x + (s * len) / cols / 2, 0.223, sill + ((k + 1) * (spring - sill)) / 6),
                0.026,
                iron,
              );
            }
    }
    function handles(t: number) {
      for (const s of [-1, 1]) {
        band(t + s * 0.128, 0.87, 0.037, 0.46, brass, 0.325, 0.055);
        for (const y of [0.87, 1.29]) band(t + s * 0.128, y, 0.04, 0.04, brass, 0.272, 0.112);
      }
    }
    return { band, panels, sconce, window, at, handles };
  }
  function ceiling(a: number, b: number, r: number, h: number, n: number, m: number) {
    const x = (a + b) / 2;
    box(x, 0, h, b - a, 2 * r, 0.15, cream);
    for (let i = 0; i <= n; i++) box(a + (i * (b - a)) / n, 0, h - 0.19, 0.16, 2 * r, 0.19, wood);
    for (let i = 0; i <= m; i++) box(x, -r + (i * 2 * r) / m, h - 0.145, b - a, 0.15, 0.145, wood);
    for (const s of [-1, 1]) box(x, s * (r - 0.13), h - 0.35, b - a, 0.26, 0.24, dark);
  }
  function chair(x: number, w: number, s: number, fabric = 0) {
    const a = fabric ? 0.86 : 0.48,
      b = fabric ? 0.8 : 0.46;
    box(x, w, 0.37, a, b, 0.105, fabric || wood, solid);
    seats.push(gridSeat(90, x, w, 0, 0, -s, 0.475));
    for (const p of [-1, 1]) {
      for (const q of [-1, 1]) box(x + p * (a / 2 - 0.045), w + q * (b / 2 - 0.04), 0, 0.055, 0.055, 0.38, dark);
      if (fabric) box(x + p * 0.39, w, 0.32, 0.115, b, 0.36, fabric);
    }
    if (fabric) {
      box(x, w, 0.115, a, b, 0.25, fabric);
      box(x, w + s * 0.34, 0.45, a, 0.18, 0.57, fabric);
    } else {
      for (let i = -2; i <= 2; i++) box(x + i * 0.1, w + s * 0.2, 0.47, 0.038, 0.048, 0.36, wood);
      box(x, w + s * 0.2, 0.82, 0.49, 0.06, 0.11, trim);
    }
  }
  function table(x: number, w: number, n: number) {
    const len = n * 0.74;
    box(x, w, 0.697, len, 1, 0.075, trim, solid);
    box(x, w, 0.62, len - 0.1, 0.85, 0.075, wood);
    for (const s of [-1, 1]) {
      box(x + s * len * 0.34, w, 0, 0.18, 0.66, 0.08, dark);
      box(x + s * len * 0.34, w, 0.075, 0.15, 0.37, 0.56, wood, solid);
      for (let i = 0; i < n; i++) chair(x + (i - (n - 1) / 2) * 0.74, w + s * 0.79, s);
    }
    box(x, w, 0.772, 0.18, 0.14, 0.135, iron);
    box(x, w, 0.907, 0.12, 0.04, 0.035, cream);
    for (const s of [-1, 1]) cyl(x + 0.16 * s, w, 0.772, 0.033, 0.115, s > 0 ? cream : dark);
  }
  function tiles(a: number, b: number, r: number, p: number, kitchen = false) {
    const base = kitchen ? 0xdacbb5 : 0xb76e4d;
    box((a + b) / 2, 0, -0.16, b - a, 2 * r, 0.16, base, solid);
    // Diagonal bands clipped at the perimeter.
    for (let i = 0; i <= (b - a + 2 * r) / p; i++)
      for (const s of [-1, 1]) {
        const x = a + i * p;
        const lo = Math.max(a, x - 2 * r),
          hi = Math.min(b, x);
        if (hi <= lo) continue;
        const at = (u: number): GridPoint3 => [u, s * (x - u - r), 0.003];
        beam(at(lo), at(hi), kitchen ? 0.035 : 0.139, kitchen ? 0x837563 : 0x797365, 0.004);
        if (s === 1)
          for (let u = lo; u < hi; u += p / 2) {
            const [cx, cw] = at(u);
            if (Math.abs(cw) > r - 0.12 || cx < a + 0.12 || cx > b - 0.12) continue;
            box(cx, cw, 0.006, kitchen ? 0.115 : 0.21, kitchen ? 0.115 : 0.21, 0.004, kitchen ? 0x58473c : 0xf3d598);
          }
      }
  }
  if (zone === "dining") {
    tiles(-12, 21, 5.25, 1.95);
    ceiling(-12, 12, 5.25, H, 12, 6);
    for (const s of [-1, 1]) {
      const face = wall(false, s * 5.25, -s);
      face.panels(-12, 12, H);
      for (const x of [-8.55, -2.85, 2.85, 8.55]) {
        const exit = s < 0 && Math.abs(x) > 8;
        face.window(x, 3.95, exit ? 0.025 : 0.58, 6.39, 1.18, 3);
        if (exit) {
          face.handles(x);
          face.band(x, 2.49, 1.95, 0.14, wood, 0.235, 0.13);
          face.band(x, 2.66, 0.4, 0.15, 0x46ffa3, 0.25, 0.06, glow);
          box(x, -4.48, 0.012, 1.95, 1.18, 0.012, 0x372f29);
        }
        table(x, s * (exit ? 2.06 : 2.42), 5);
        chandelier(x, s * 2.5, H, 4.94, 0.82);
      }
      for (const x of [-11.35, -5.7, 0, 5.7, 11.35]) {
        face.band(x, 0, 0.62, 4.91, wood, 0.115, 0.18);
        face.band(x, 4.68, 0.77, 0.25, trim, 0.145, 0.23);
        face.sconce(x);
        if (Math.abs(x) < 10) light(x, s * 2.38, 4.34, R.lights.high, 10);
      }
      // Curved timber lintels between the hall and its two lower wings.
      const end = wall(true, s * 12, -s),
        r = s < 0 ? 2.94 : 1.85;
      end.panels(-5.25, -r, H);
      end.panels(r, 5.25, H);
      end.band(0, 3.65, 2 * r, H - 3.65, cream, -0.1, 0.2, solid);
      end.band(0, 3.64, 2 * r, 1.16, wood, 0.02, 0.08);
      end.band(0, 4.68, 2 * r, 0.12, trim, 0.08, 0.08);
      for (let i = -12; i < 12; i++) {
        const arch = (j: number, d: number) => end.at((r * j) / 12, d, 3.56 - 0.69 * (j / 12) ** 2);
        for (const d of [-0.21, 0.11]) {
          addPolygon(
            detail,
            90,
            [arch(i, d), arch(i + 1, d), end.at((r * (i + 1)) / 12, d, 3.68), end.at((r * i) / 12, d, 3.68)],
            rgb(wood),
          );
          beam(arch(i, d), arch(i + 1, d), 0.16, trim, 0.15);
        }
        addPolygon(detail, 90, [arch(i, -0.21), arch(i + 1, -0.21), arch(i + 1, 0.11), arch(i, 0.11)], rgb(dark));
      }
      for (const k of [-1, 1]) end.band(r * k, 0, 0.19, 2.94, trim, 0, 0.52);
    }
    ceiling(12, 21, 5.25, 4.1, 3, 2);
    wall(true, 21, -1).panels(-5.25, 5.25, 4.1);
    for (const s of [-1, 1]) {
      wall(false, s * 5.25, -s).panels(12, 21, 4.1);
      chandelier(16.6, s * 2.5, 4.1, 3.04, 0.48);
    }
    wall(false, -5.25, 1).window(18, 2.1, 0.03, 3.12, 0.64, 2, true);
    wall(false, -5.25, 1).handles(18);
    light(16, 0, 3, R.lights.low);
    box(18, -4.18, 0.015, 2.2, 1.55, 0.015, iron);
    box(13.3, -2.45, 0, 0.5, 1.24, 0.18, iron, solid);
    box(13.3, -2.45, 0.16, 0.08, 1.05, 1.98, iron);
    box(13.36, -2.45, 0.61, 0.052, 0.95, 1.49, 0x1454be, glow);
    for (let i = 0; i < 10; i++) box(13.393, -2.45, 0.78 + i * 0.12, 0.02, 0.66, 0.014, 0x96dbff, glow);
    box(11, 2.6, 0, 0.87, 1.57, 1.06, wood, solid);
    box(11, 2.6, 1.06, 1, 1.7, 0.07, dark);
    box(11, 2.6, 1.13, 0.12, 0.53, 0.32, iron);
    // Servery, with the window wall behind the hot line and beverage station.
    tiles(-23, -12, 5.25, 0.85, true);
    ceiling(-23, -12, 5.25, 4.9, 4, 4);
    for (const x of [-20.5, -15.5]) {
      light(x, 0, 3.6, R.lights.kitchen, 10);
      chandelier(x, 0, 4.9, 3.59, 0.68);
    }
    const back = wall(true, -23, 1);
    back.band(0, 0, 10.5, 4.9, stone, -0.1, 0.2, solid);
    back.window(0, 3.66, 0.67, 4.59, 0, 3);
    for (const s of [-1, 1]) {
      const side = wall(false, s * 5.25, -s);
      if (s < 0) side.handles(-18);
      side.band(-17.5, 0, 11, 4.9, stone, -0.1, 0.2, solid);
      if (s < 0) side.window(-18, 2.85, 0.03, 4.35, 0.38, 3);
      for (const x of [-20.8, -14.93]) {
        box(x, s * 3.61, 0, 3.92, 1.16, 0.95, steel, solid);
        box(x, s * 3.61, 0.95, 4, 1.27, 0.08, iron);
        for (let i = -2; i <= 2; i++) {
          const u = x + i * 0.736;
          box(u, s * 3.013, 0.11, 0.69, 0.025, 0.74, 0xbcb7ac);
          box(u, s * 3.55, 1.03, 0.65, 0.61, 0.04, steel);
          box(u, s * 3.55, 1.07, 0.56, 0.53, 0.022, [0xcd873e, 0x667e37, 0xd4bb80][(i + 3) % 3]!);
        }
        for (const k of [-1, 1]) box(x + k * 1.72, s * 3.21, 1.03, 0.045, 0.045, 0.58, steel);
        box(x, s * 3.24, 1.58, 3.62, 0.56, 0.035, 0xdce7e6, glass);
        box(x, s * 3.02, 1.59, 3.68, 0.05, 0.05, steel);
        box(x, s * 4.58, 0, 3.64, 0.85, 1.04, steel, solid);
        box(x, s * 4.58, 1.03, 3.64, 0.85, 1.03, steel);
        box(x, s * 4.12, 1.2, 3.37, 0.09, 0.59, iron);
        box(x, s * 4.63, 2.91, 3.86, 1.07, 1.99, 0xbeb8ac);
        for (let i = -8; i <= 8; i++) box(x + i * 0.209, s * 4.08, 3.02, 0.056, 0.034, 1.69, steel);
        box(x, s * 4.28, 2.27, 4.16, 1.88, 0.64, steel);
        box(x, s * 4.28, 2.23, 4.15, 1.82, 0.045, milk, glow);
      }
    }
    box(-21.67, 0, 0, 1.34, 6.05, 0.97, steel, solid);
    box(-21.67, 0, 0.97, 1.46, 6.1, 0.08, iron);
    for (const w of [-2, -1, 1, 2]) {
      box(-21.75, w, 1.05, 0.67, 0.76, 1, iron);
      box(-21.4, w, 1.54, 0.06, 0.66, 0.44, w > 0 ? 0xa32825 : 0x328ec3, glow);
      for (const k of [-1, 1]) cyl(-21.29, w + k * 0.16, 1.42, 0.035, 0.12, steel);
    }
  } else if (zone === "great") {
    box(0, 0, -0.15, 20, 10.5, 0.15, 0xd49657, solid);
    for (let i = 0; i < 70; i++) box(0, -5.175 + i * 0.15, 0.001, 20, 0.146, 0.003, [0xe6ae6f, 0xdca264, 0xe0aa68][i % 3]!);
    ceiling(-10, 10, 5.25, H, 10, 6);
    const g = R.galleryHeight;
    for (const s of [-1, 1]) {
      const side = wall(false, s * 5.25, -s);
      side.panels(-10, 10, H, g);
      const end = wall(true, 10 * s, -s);
      end.panels(-5.25, 5.25, H, g);
      end.window(0, 5.13, g + 0.18, 6.9, 0.98, 5);
      if (s > 0) {
        end.window(0, 1.74, 0.025, 3.27, 0.78, 2, true);
        end.handles(0);
      } else {
        end.band(0, 0.66, 3.5, 2.16, dark, 0.16, 0.2);
        end.band(0, 0.79, 3.23, 1.9, 0x222324, 0.28, 0.05);
        end.band(0, 0.55, 4, 0.14, trim, 0.21, 0.42);
      }
      for (const x of [-6.5, 0, 6.5]) {
        side.window(x, 3.74, 0.32, 3.39, 0.38, 3);
        if (x === 0 || s > 0) {
          for (const k of [-1, 1]) chair(x + k * 0.58, s * 4.02, s, x === 0 ? 0xd5c5ae : 0xb97e65);
          box(x, s * 3.13, 0, 1.13, 0.61, 0.46, wood, solid);
          box(x, s * 3.13, 0.46, 1.29, 0.74, 0.065, cream);
        } else table(x, s * 3.26, 3);
      }
      for (const x of [-9.24, -3.23, 3.23, 9.24]) side.sconce(x);
      box(0, s * 4.27, g - 0.32, 20, 1.96, 0.32, dark);
      box(0, s * 3.3, g - 0.17, 20, 0.15, 0.18, trim);
      for (let i = -60; i <= 60; i++) box(i * 0.164, s * 3.32, g, i % 6 ? 0.023 : 0.066, 0.045, 1.05, i % 6 ? 0xb4a693 : iron);
      for (const h of [0, 0.17, 0.89, 1.04]) box(0, s * 3.32, g + h, 20, 0.09, 0.05, iron);
      for (const x of [-8, -4, 0, 4, 8]) {
        beam([x, s * 5.12, g - 1], [x, s * 3.59, g - 0.3], 0.13, wood);
        cyl(x, 4.05 * s, g - 0.358, 0.12, 0.04, milk, glow);
      }
      table(s * 3.18, 1.18, 3);
      light(s * 5, 0, 4.6, R.lights.high, 13);
      for (const k of [-1, 1]) light(s * 5, k * 3.8, 2.96, 0.43, 6);
    }
    for (const x of [-6, 0, 6]) chandelier(x, 0, H, 4.87, 1.14);
    light(0, 0, 4.6, R.lights.high);
    box(9.01, 0, 0.01, 1.42, 1.98, 0.012, iron);
  } else {
    box(0, 0, -0.16, 12, 8, 0.16, stone, solid);
    for (let i = -9; i <= 9; i++)
      for (let j = -6; j <= 6; j++) box(i * 0.63, j * 0.61, 0, 0.621, 0.602, 0.004, (i + j) % 3 ? 0xe3d6c4 : 0xdaccbb);
    ceiling(-6, 6, 4, 3.5, 6, 4);
    for (const s of [-1, 1]) {
      const face = wall(false, s * 4, -s);
      face.panels(-6, 6, 3.5);
      const end = wall(true, s * 6, -s);
      if (s < 0) {
        end.panels(-4, 4, 3.5);
        end.handles(0);
      } else {
        end.panels(-4, -1.34, 3.5);
        end.panels(1.34, 4, 3.5);
        end.band(0, 2.75, 2.68, 0.75, wood, 0, 0.28, solid);
        face.handles(0);
      }
      if (s < 0) end.window(0, 2.14, 0.025, 2.96, 0.28, 2, true);
      for (const x of [-4.6, -1.63, 1.63, 4.6]) face.sconce(x);
      for (const x of [-3, 0, 3]) {
        if (s < 0 || x === 0) face.window(x, x === 0 && s > 0 ? 2.28 : 1.48, s > 0 ? 0.025 : 0.6, 2.82, 0, 2, true);
        cyl(x, s * 1.82, 3.17, 0.41, 0.17, iron);
        cyl(x, s * 1.82, 3.12, 0.36, 0.09, milk, glow);
        light(x, s * 1.82, 2.86, 0.48, 7);
      }
      for (let i = -1; i <= 1; i++) chair(2.98 * s + i * 0.76, -3, -1, 0x995a3d);
      for (const k of [-1, 1]) chair(2.98 * s + k * 0.81, -0.54, 1, 0x6a4135);
      cyl(s * 2.98, -1.76, 0, 0.15, 0.45, dark, solid);
      cyl(s * 2.98, -1.76, 0.45, 0.61, 0.065, stone, solid);
      const x = s * 5.31;
      cyl(x, -3.23, 0, 0.33, 0.55, iron, solid);
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4;
        beam(
          [x, -3.23, 0.45],
          [x + Math.sin(a) * 0.46, -3.23 + Math.cos(a) * 0.46, 1 + i * 0.059],
          0.15,
          i % 2 ? 0x386031 : 0x517c40,
          0.055,
        );
      }
    }
    // White plaster return hall in the final pan of 5698.
    box(9.5, 0, -0.16, 7, 2.68, 0.16, stone, solid);
    box(9.5, 0, 3, 7, 2.68, 0.15, cream);
    for (const s of [-1, 1]) {
      const side = wall(false, s * 1.34, -s);
      side.panels(6, 13, 3, 0.91);
      for (const x of [7.65, 10.95]) {
        side.band(x, 0, 1.24, 2.41, dark, 0.11, 0.09);
        side.band(x, 0, 1.08, 2.33, wood, 0.17, 0.05);
        for (const t of [-0.25, 0, 0.25]) for (const y of [1.49, 1.84]) side.band(x + t, y, 0.21, 0.29, stone, 0.207, 0.023);
        side.band(x + 0.37, 0.97, 0.14, 0.05, brass, 0.24, 0.08);
      }
    }
    wall(true, 13, -1).panels(-1.34, 1.34, 3, 0.91);
    for (const x of [7, 9.5, 12]) cyl(x, 0, 2.95, 0.12, 0.05, milk, glow);
    light(9.5, 0, 2.5, R.lights.low, 7);
    box(0, 3.1, 0.01, 2.32, 1.26, 0.013, iron);
    box(3.68, 2.04, 0, 3.7, 0.76, 1.06, wood, solid);
    for (let i = 0; i < 7; i++) box(2.12 + i * 0.52, 1.64, 0.11, 0.45, 0.06, 0.81, trim);
    box(3.68, 2.04, 1.06, 3.85, 0.87, 0.09, 0x403a35);
    box(3.68, 2.04, 1.15, 3.86, 0.88, 0.03, stone);
    for (let i = 0; i < 4; i++) box(3.74, 3.67, 0.99 + i * 0.48, 3.83, 0.47, 0.063, trim);
    for (let i = 0; i < 8; i++) cyl(2.12 + i * 0.45, 3.4, 2.9, 0.065, 0.039, milk, glow);
    box(4.34, 2.14, 1.18, 0.14, 0.13, 0.19, iron);
    box(4.34, 2.14, 1.35, 0.62, 0.08, 0.37, iron);
    box(2.5, 2.02, 1.18, 0.42, 0.29, 0.06, cream);
  }
  const active = portals.filter((p) => p[0] === zone);
  const exits = active.map(([, , , x, w, nx, nw]) => ({
    building: R.buildingId,
    x,
    z: -w,
    y: R.elevation,
    nx,
    nz: -nw,
    width: 1.95,
    height: 2.7,
  }));
  return {
    solid,
    detail,
    glass,
    glow,
    seats,
    lights,
    exits,
    spawn(outside) {
      const [, , , x, w, nx, nw] = station(outside);
      return { x: x + R.arrival * nx, z: -w - R.arrival * nw, y: R.elevation, yaw: Math.atan2(nx, -nw) };
    },
    outsideFor(exit, doors) {
      const index = exits.findIndex((e) => e.x === exit.x && e.z === exit.z);
      return doors.find((d) => station(d) === active[index]);
    },
  };
}
