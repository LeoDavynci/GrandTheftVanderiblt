// Pure: paved ground that a photo-fit massing lays down (pavements, open and covered walks, plaza discs, ramps, slabs), as path-like keep-outs for the grass.
import type { Massing } from "../../shared/buildingSpecs";
import { gridPoint } from "../../shared/grid";
import { plazaRing } from "../world/buildingMassing";
import type { PathLike } from "./streetProps";

export function massingKeepOuts(m: Massing | undefined): PathLike[] {
  if (!m) return [];
  const out: PathLike[] = [];
  for (const p of m.pavements ?? []) out.push({ kind: "plaza", width: 0, area: true, points: p.points.map(([u, w]) => gridPoint(m.grid, u, w)) });
  for (const wk of [...m.walks ?? [], ...m.loggias ?? []]) out.push({ kind: "sidewalk", width: wk.width, points: wk.points.map(([u, w]) => gridPoint(m.grid, u, w)) });
  for (const r of m.pathRamps ?? []) out.push({ kind: "sidewalk", width: r.width, points: r.points.map(([u, w]) => gridPoint(m.grid, u, w)) });
  if (m.plaza) out.push({ kind: "plaza", width: 0, area: true, points: plazaRing(m.grid, { ...m.plaza, radius: m.plaza.radius + (m.plaza.border ?? 0) }) });
  for (const paint of (m.groundPaint ?? []).filter((g) => g.paved)) out.push({ kind: "plaza", width: 0, area: true, points: paint.points.map(([u, w]) => gridPoint(m.grid, u, w)) });
  // Use the unturned bounds for slabs. Overhead canopies leave the ground beneath them clear.
  for (const { u: [u0, u1], w: [w0, w1] } of [...(m.slabs ?? []), ...(m.ramps ?? []).filter((ramp) => ramp.canopyThickness === undefined)]) {
    const corners = [[u0, w0], [u1, w0], [u1, w1], [u0, w1]] as const;
    out.push({ kind: "plaza", width: 0, area: true, points: corners.map(([u, w]) => gridPoint(m.grid, u, w)) });
  }
  return out;
}
