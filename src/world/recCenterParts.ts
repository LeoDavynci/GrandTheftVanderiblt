// Opt-in parts for the Recreation and Wellness Center (shared/fitRecCenter.ts): glazed gable ends on a mullion grid and dark roof
// slots lying on a pitched roof. Pure mesh writes, no Babylon.
import { CONFIG } from "../core/config";
import { gridPoint } from "../../shared/grid";
import type { CurtainGable, RoofStrip } from "../../shared/buildingSpecs";
import type { MeshData, V } from "./buildingGeometry";
import { addBox } from "./buildingParts";
import { face } from "./buildingMasonry";

const M = CONFIG.massing;
const C = M.curtainGable;
const RAD = Math.PI / 180;

/** Pure: height of the curtain gable's top edge at offset t (meters across from its centre). */
export function curtainTop(g: Pick<CurtainGable, "width" | "eave" | "ridge">, t: number): number {
  const half = g.width / 2;
  return g.eave + g.ridge * Math.max(0, 1 - Math.abs(t) / half);
}

/** Pure: half width of the glass at height y (0 above the apex). */
export function curtainHalfWidth(g: Pick<CurtainGable, "width" | "eave" | "ridge">, y: number): number {
  const half = g.width / 2;
  if (y <= g.eave) return half;
  if (g.ridge <= 0 || y >= g.eave + g.ridge) return 0;
  return half * (1 - (y - g.eave) / g.ridge);
}

/** Pure: stations from -half to half, every step, inside the span (the edges excluded). */
export function curtainStations(half: number, step: number): number[] {
  const n = Math.max(1, Math.round((2 * half) / step));
  return Array.from({ length: n - 1 }, (_, i) => -half + ((i + 1) * 2 * half) / n);
}

export function addCurtainGable(m: MeshData, grid: number, g: CurtainGable, baseY: number): void {
  const sign = g.flip ? -1 : 1;
  const [nx, nz] = gridPoint(grid, g.axis === "w" ? 0 : sign, g.axis === "w" ? sign : 0); // outward normal
  const [ax, az] = gridPoint(grid, g.axis === "w" ? 1 : 0, g.axis === "w" ? 0 : 1); // across the face
  const [cx0, cz0] = gridPoint(grid, g.u, g.w);
  const cx = cx0 + nx * C.out, cz = cz0 + nz * C.out;
  const at = (t: number, y: number): V => [cx + ax * t, baseY + y, cz + az * t];
  const half = g.width / 2;
  const glass = M.tones[g.glass ?? "recGlass"], frame = M.tones[g.frame ?? "recMullion"];
  const outline: V[] = [at(-half, g.y0), at(half, g.y0), at(half, g.eave), at(0, g.eave + g.ridge), at(-half, g.eave)];
  const n: V = [nx, 0, nz];
  // Wind the glass both ways so it reads from inside and out, whichever way the grid turns.
  face(m, outline, n, glass);
  face(m, [...outline].reverse(), [-nx, 0, -nz], glass);
  const yaw = grid * RAD, alongW = g.axis !== "w"; // box local x runs along w, local z along u
  const bar = (t: number, y0: number, w: number, h: number): void => {
    const [x, z] = [cx + ax * t + nx * C.depth / 2, cz + az * t + nz * C.depth / 2];
    addBox(m, x, baseY + y0, z, alongW ? w : C.depth, h, alongW ? C.depth : w, yaw, frame);
  };
  for (const t of [-half, ...curtainStations(half, g.col), half]) {
    const top = curtainTop(g, t);
    if (top > g.y0) bar(t, g.y0, C.bar, top - g.y0);
  }
  for (let y = g.y0; y < g.eave + g.ridge; y += g.row) {
    const hw = curtainHalfWidth(g, y + C.bar);
    if (hw > C.bar) bar(0, y, 2 * hw, C.bar);
  }
}

export function addRoofStrips(m: MeshData, grid: number, strips: readonly RoofStrip[], baseY: number): void {
  for (const s of strips) {
    const color = M.tones[s.tone ?? "recSlot"];
    const p = (u: number, w: number, y: number): V => { const [x, z] = gridPoint(grid, u, w); return [x, baseY + y + C.lift, z]; };
    const a = p(s.u - s.width / 2, s.w[0], s.y[0]), b = p(s.u + s.width / 2, s.w[0], s.y[0]);
    const c = p(s.u + s.width / 2, s.w[1], s.y[1]), d = p(s.u - s.width / 2, s.w[1], s.y[1]);
    const up: V = [0, 1, 0];
    face(m, [a, b, c, d], up, color);
    face(m, [d, c, b, a], up, color);
  }
}
