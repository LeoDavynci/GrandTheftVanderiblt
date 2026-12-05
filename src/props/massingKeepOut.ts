// Pure: paved ground that a photo-fit massing lays down (pavements, covered walks, plaza discs, slabs), as path-like keep-outs for the grass.
import type { Massing } from "../../shared/buildingSpecs";
import { gridPoint } from "../../shared/grid";
import { plazaRing } from "../world/buildingMassing";
import type { PathLike } from "./streetProps";

export function massingKeepOuts(m: Massing | undefined): PathLike[] {
  if (!m) return [];
  const out: PathLike[] = [];
  for (const p of m.pavements ?? []) out.push({ kind: "plaza", width: 0, area: true, points: p.points.map(([u, w]) => gridPoint(m.grid, u, w)) });
  for (const wk of [...m.walks ?? [], ...m.loggias ?? []]) out.push({ kind: "sidewalk", width: wk.width, points: wk.points.map(([u, w]) => gridPoint(m.grid, u, w)) });
  if (m.plaza) out.push({ kind: "plaza", width: 0, area: true, points: plazaRing(m.grid, { ...m.plaza, radius: m.plaza.radius + (m.plaza.border ?? 0) }) });
  // shortcut: slab turn is ignored, so a turned slab is covered by its unturned rectangle; fine for keeping grass off paving.
  for (const s of m.slabs ?? []) out.push({ kind: "plaza", width: 0, area: true, points: ([[s.u[0], s.w[0]], [s.u[1], s.w[0]], [s.u[1], s.w[1]], [s.u[0], s.w[1]]] as [number, number][]).map(([u, w]) => gridPoint(m.grid, u, w)) });
  return out;
}
