// Lidar roof grid -> Massing (boxes with flat, gable or hip roofs). Pure functions, no file or engine access.
// Input is the 0.5 m grid from tools/python/roofs.py plus the OSM footprint. Heights are meters above the building base.
import type { Massing, Volume } from "./buildingSpecs";
import { gridPoint, toGrid } from "./grid";

export interface Chm { x0: number; z0: number; cell: number; w: number; h: number; dm: number[] } // dm: decimeters above base, NODATA for no return. Row 0 is the northmost row.
export const NODATA = -999;
type Pt = readonly [number, number];

/** Tunables for the fitter. They live here, not in src/core/config.ts, because tools and shared code cannot import from src. */
export const LIDAR_FIT = {
  step: 1,            // fit grid cell, meters
  minHeight: 2.5,     // cells lower than this are open ground, not roof
  minArea: 8,         // smallest rectangle kept, square meters
  minSide: 2.5,       // narrowest rectangle kept, meters
  regionTol: 1.0,     // neighboring cells within this height join one roof region, meters
  flatSpread: 1.0,    // p95 minus p5 under this is a flat roof, meters
  hipRatio: 0.45,     // across-ridge rise ratio above which a roof is a hip, not a gable
  maxVolumes: 14,
  snap: 0.5,          // meters
  minEave: 2.5,
  holeFillPasses: 3,
} as const;

export interface Fit { massing: Massing; rmse: number; coverage: number; overshoot: number; planCover: number; volumes: number } // planCover: share of footprint cells under a box. overshoot: share of box area that is not over a lidar roof cell inside the footprint

/** Dominant edge bearing of a ring, folded into [0, 90). Weighted by edge length, using the fourth-harmonic mean so 59 and 149 agree. */
export function gridBearing(ring: readonly Pt[]): number {
  let s = 0, c = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x0, z0] = ring[i]!, [x1, z1] = ring[(i + 1) % ring.length]!;
    const l = Math.hypot(x1 - x0, z1 - z0);
    const t = Math.atan2(x1 - x0, z1 - z0); // bearing, radians
    s += l * Math.sin(4 * t); c += l * Math.cos(4 * t);
  }
  const deg = (Math.atan2(s, c) / 4) * (180 / Math.PI);
  return ((deg % 90) + 90) % 90;
}

export function inPolygon(ring: readonly Pt[], x: number, z: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i]!, [xj, zj] = ring[j]!;
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

interface UW { u0: number; w0: number; nu: number; nw: number; h: Float64Array; inside: Uint8Array }

/** Resample the lidar grid into the building's own (u, w) grid, one value per `step` meters, NaN where there is no usable return. */
export function sampleUW(chm: Chm, ring: readonly Pt[], grid: number, step: number = LIDAR_FIT.step, holes: readonly (readonly Pt[])[] = []): UW {
  const uw = ring.map(([x, z]) => toGrid(grid, x, z));
  const u0 = Math.floor(Math.min(...uw.map((p) => p[0]))), u1 = Math.ceil(Math.max(...uw.map((p) => p[0])));
  const w0 = Math.floor(Math.min(...uw.map((p) => p[1]))), w1 = Math.ceil(Math.max(...uw.map((p) => p[1])));
  const nu = Math.max(1, Math.round((u1 - u0) / step)), nw = Math.max(1, Math.round((w1 - w0) / step));
  const h = new Float64Array(nu * nw).fill(NaN), inside = new Uint8Array(nu * nw);
  const inCourtyard = (x: number, z: number): boolean => holes.some((hole) => inPolygon(hole, x, z));
  const at = (x: number, z: number): number => {
    const c = Math.floor((x - chm.x0) / chm.cell), r = Math.floor((chm.z0 - z) / chm.cell);
    if (c < 0 || r < 0 || c >= chm.w || r >= chm.h) return NaN;
    const v = chm.dm[r * chm.w + c]!;
    return v === NODATA ? NaN : v / 10;
  };
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nw; j++) {
      const [x, z] = gridPoint(grid, u0 + (i + 0.5) * step, w0 + (j + 0.5) * step);
      if (!inPolygon(ring, x, z) || inCourtyard(x, z)) continue;
      inside[i * nw + j] = 1;
      const vals: number[] = [];
      for (const du of [-0.25, 0.25]) for (const dw of [-0.25, 0.25]) {
        const [sx, sz] = gridPoint(grid, u0 + (i + 0.5) * step + du * step, w0 + (j + 0.5) * step + dw * step);
        if (inCourtyard(sx, sz)) continue;
        const v = at(sx, sz);
        if (!Number.isNaN(v)) vals.push(v);
      }
      if (vals.length) { vals.sort((a, b) => a - b); h[i * nw + j] = vals[vals.length >> 1]!; }
    }
  }
  return { u0, w0, nu, nw, h, inside };
}

/** Fill single-cell holes inside the footprint from the median of their valid neighbors. */
function fillHoles(g: UW, passes: number): void {
  for (let p = 0; p < passes; p++) {
    const next = g.h.slice();
    for (let i = 0; i < g.nu; i++) for (let j = 0; j < g.nw; j++) {
      const k = i * g.nw + j;
      if (!g.inside[k] || !Number.isNaN(g.h[k]!)) continue;
      const vals: number[] = [];
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        const a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a >= g.nu || b >= g.nw) continue;
        const v = g.h[a * g.nw + b]!;
        if (!Number.isNaN(v)) vals.push(v);
      }
      if (vals.length >= 3) { vals.sort((x, y) => x - y); next[k] = vals[vals.length >> 1]!; }
    }
    g.h.set(next);
  }
}

/** 4-connected regions of roof cells whose neighbors differ by less than `tol`. Returns a region index per cell, -1 for none. */
function regions(g: UW, minHeight: number, tol: number): { label: Int32Array; count: number } {
  const label = new Int32Array(g.nu * g.nw).fill(-1);
  let count = 0;
  const ok = (k: number): boolean => !Number.isNaN(g.h[k]!) && g.h[k]! >= minHeight;
  for (let s = 0; s < label.length; s++) {
    if (label[s] !== -1 || !ok(s)) continue;
    const stack = [s]; label[s] = count;
    while (stack.length) {
      const k = stack.pop()!, i = Math.floor(k / g.nw), j = k % g.nw;
      for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]] as const) {
        if (a < 0 || b < 0 || a >= g.nu || b >= g.nw) continue;
        const n = a * g.nw + b;
        if (label[n] === -1 && ok(n) && Math.abs(g.h[n]! - g.h[k]!) <= tol) { label[n] = count; stack.push(n); }
      }
    }
    count++;
  }
  return { label, count };
}

interface Rect { i0: number; i1: number; j0: number; j1: number } // half open cell ranges

/** Largest all-true axis-aligned rectangle in a boolean grid (histogram method). */
export function largestRect(mask: Uint8Array, nu: number, nw: number): Rect | null {
  const heights = new Int32Array(nw);
  let best: Rect | null = null, bestArea = 0;
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nw; j++) heights[j] = mask[i * nw + j] ? heights[j]! + 1 : 0;
    const stack: number[] = [];
    for (let j = 0; j <= nw; j++) {
      const cur = j === nw ? 0 : heights[j]!;
      while (stack.length && heights[stack[stack.length - 1]!]! >= cur) {
        const hh = heights[stack.pop()!]!;
        const left = stack.length ? stack[stack.length - 1]! + 1 : 0;
        const area = hh * (j - left);
        if (area > bestArea) { bestArea = area; best = { i0: i - hh + 1, i1: i + 1, j0: left, j1: j }; }
      }
      stack.push(j);
    }
  }
  return best;
}

const pct = (xs: number[], p: number): number => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * (s.length - 1))))]!; };
const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const snap = (v: number): number => Math.round(v / LIDAR_FIT.snap) * LIDAR_FIT.snap;

/** Fit one rectangle's roof (flat, gable or hip) from its heights. R is nu x nw. */
export function fitRoof(R: number[][]): { eave: number; roof: "flat" | "gable" | "hip"; ridge?: number; ridgeAlong?: "u" | "w" } {
  const all = R.flat();
  const nu = R.length, nw = R[0]!.length;
  if (pct(all, 0.95) - pct(all, 0.05) < LIDAR_FIT.flatSpread) return { eave: Math.max(LIDAR_FIT.minEave, pct(all, 0.5)), roof: "flat" };
  const profU = R.map((row) => mean(row));                                  // height along u (mean over w)
  const profW = Array.from({ length: nw }, (_, j) => mean(R.map((row) => row[j]!))); // height along w
  const edge = (p: number[]): number => (p.length < 2 ? p[0]! : (p[0]! + p[p.length - 1]!) / 2);
  const riseU = Math.max(...profU) - edge(profU), riseW = Math.max(...profW) - edge(profW);
  const rise = Math.max(riseU, riseW), across = Math.min(riseU, riseW);
  const tent = rise >= 0.8 && nu >= 3 && nw >= 3;
  if (!tent) return { eave: Math.max(LIDAR_FIT.minEave, mean(all)), roof: "flat" }; // shed or ramp: flat at the mean height
  if (across / rise >= LIDAR_FIT.hipRatio) {
    const ringV: number[] = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) if (i === 0 || j === 0 || i === nu - 1 || j === nw - 1) ringV.push(R[i]![j]!);
    const eave = Math.max(LIDAR_FIT.minEave, pct(ringV, 0.5));
    return { eave, roof: "hip", ridge: Math.max(0.5, pct(all, 0.95) - eave), ridgeAlong: nu >= nw ? "u" : "w" };
  }
  const ridgeAlongW = riseU >= riseW; // height changes along u, so the ridge runs along w
  const prof = ridgeAlongW ? profU : profW;
  const eave = Math.max(LIDAR_FIT.minEave, edge(prof));
  return { eave, roof: "gable", ridge: Math.max(0.5, Math.max(...prof) - eave), ridgeAlong: ridgeAlongW ? "w" : "u" };
}

/** Roof height a volume predicts at a point inside it, used for the fit error. */
export function volumeHeight(v: Volume, u: number, w: number): number {
  if (v.roof === "flat" || !v.ridge) return v.eave;
  const du = (v.u[1] - v.u[0]) / 2, dw = (v.w[1] - v.w[0]) / 2;
  const tu = 1 - Math.abs(u - (v.u[0] + v.u[1]) / 2) / du, tw = 1 - Math.abs(w - (v.w[0] + v.w[1]) / 2) / dw;
  if (v.roof === "hip") return v.eave + v.ridge * Math.min(1, Math.min(tu * du, tw * dw) / Math.min(du, dw)); // same slope on all four sides
  return v.eave + v.ridge * (v.ridgeAlong === "w" ? tu : tw);
}

/** Fit a Massing to one building. Returns null when the lidar has no usable roof. */
export function fitMassing(chm: Chm, ring: readonly Pt[], holes: readonly (readonly Pt[])[] = []): Fit | null {
  const grid = Math.round(gridBearing(ring) * 10) / 10;
  const g = sampleUW(chm, ring, grid, LIDAR_FIT.step, holes);
  fillHoles(g, LIDAR_FIT.holeFillPasses);
  const { label, count } = regions(g, LIDAR_FIT.minHeight, LIDAR_FIT.regionTol);
  const s = LIDAR_FIT.step;
  const volumes: Volume[] = [];
  for (let r = 0; r < count && volumes.length < LIDAR_FIT.maxVolumes; r++) {
    const mask = new Uint8Array(label.length);
    for (let k = 0; k < label.length; k++) mask[k] = label[k] === r ? 1 : 0;
    while (volumes.length < LIDAR_FIT.maxVolumes) {
      const rect = largestRect(mask, g.nu, g.nw);
      if (!rect) break;
      const ni = rect.i1 - rect.i0, nj = rect.j1 - rect.j0;
      if (ni * nj * s * s < LIDAR_FIT.minArea || Math.min(ni, nj) * s < LIDAR_FIT.minSide) break;
      const R: number[][] = [];
      for (let i = rect.i0; i < rect.i1; i++) {
        const row: number[] = [];
        for (let j = rect.j0; j < rect.j1; j++) { row.push(g.h[i * g.nw + j]!); mask[i * g.nw + j] = 0; }
        R.push(row);
      }
      const f = fitRoof(R);
      volumes.push({
        u: [snap(g.u0 + rect.i0 * s), snap(g.u0 + rect.i1 * s)], w: [snap(g.w0 + rect.j0 * s), snap(g.w0 + rect.j1 * s)],
        eave: Math.round(f.eave * 10) / 10, roof: f.roof,
        ...(f.ridge ? { ridge: Math.round(f.ridge * 10) / 10 } : {}), ...(f.ridgeAlong ? { ridgeAlong: f.ridgeAlong } : {}),
      });
    }
  }
  if (!volumes.length) return null;
  // Quality: how much of the roof area the boxes cover, and the height error where both exist.
  let roofCells = 0, covered = 0, sq = 0;
  for (let i = 0; i < g.nu; i++) for (let j = 0; j < g.nw; j++) {
    const k = i * g.nw + j, hv = g.h[k]!;
    if (!g.inside[k] || Number.isNaN(hv) || hv < LIDAR_FIT.minHeight) continue;
    roofCells++;
    const u = g.u0 + (i + 0.5) * s, w = g.w0 + (j + 0.5) * s;
    const v = volumes.find((q) => u >= q.u[0] && u <= q.u[1] && w >= q.w[0] && w <= q.w[1]);
    if (!v) continue;
    covered++; sq += (volumeHeight(v, u, w) - hv) ** 2;
  }
  if (!roofCells || !covered) return null;
  let insideCells = 0, insideCovered = 0;
  for (let i = 0; i < g.nu; i++) for (let j = 0; j < g.nw; j++) {
    if (!g.inside[i * g.nw + j]) continue;
    insideCells++;
    const u = g.u0 + (i + 0.5) * s, w = g.w0 + (j + 0.5) * s;
    if (volumes.some((q) => u >= q.u[0] && u <= q.u[1] && w >= q.w[0] && w <= q.w[1])) insideCovered++;
  }
  let boxCells = 0, empty = 0;
  for (const v of volumes) {
    for (let u = v.u[0] + s / 2; u < v.u[1]; u += s) for (let w = v.w[0] + s / 2; w < v.w[1]; w += s) {
      boxCells++;
      const i = Math.floor((u - g.u0) / s), j = Math.floor((w - g.w0) / s);
      const k = i * g.nw + j, hv = i < 0 || j < 0 || i >= g.nu || j >= g.nw ? NaN : g.h[k]!;
      if (i < 0 || j < 0 || i >= g.nu || j >= g.nw || !g.inside[k] || Number.isNaN(hv) || hv < LIDAR_FIT.minHeight) empty++;
    }
  }
  return { massing: { grid, volumes }, rmse: Math.sqrt(sq / covered), coverage: covered / roofCells, overshoot: boxCells ? empty / boxCells : 1, planCover: insideCells ? insideCovered / insideCells : 0, volumes: volumes.length };
}
