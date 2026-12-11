// Pure formatting for the F3 overlay, so it can be unit tested without a browser.
import { chunkName, chunkOf, toLatLon } from "../../shared/coords";

export interface DebugStats {
  fps: number;
  frameMs: number;
  drawCalls: number;
  triangles: number;
  textureBytes: number;
  npcs: number | null; // null until the crowd system exists
  chunks: number | null; // null until chunk streaming exists
  x: number;
  y: number;
  z: number;
}

/** Rough GPU size of RGBA textures with a full mip chain (adds a third). */
export const estimateTextureBytes = (sizes: { width: number; height: number }[]): number =>
  sizes.reduce((sum, s) => sum + Math.round(s.width * s.height * 4 * (4 / 3)), 0);

const mb = (bytes: number): string => (bytes / (1024 * 1024)).toFixed(1);
const na = (n: number | null): string => (n === null ? "n/a" : String(n));

export function formatDebug(s: DebugStats): string[] {
  const ll = toLatLon({ x: s.x, z: s.z });
  return [
    `fps ${s.fps.toFixed(0)}   frame ${s.frameMs.toFixed(1)} ms`,
    `draw calls ${s.drawCalls}   triangles ${s.triangles.toLocaleString("en-US")}`,
    `texture mem ~${mb(s.textureBytes)} MB`,
    `npcs ${na(s.npcs)}   chunks ${na(s.chunks)}`,
    `pos ${s.x.toFixed(1)}, ${s.y.toFixed(1)}, ${s.z.toFixed(1)} m`,
    `lat/lon ${ll.lat.toFixed(6)}, ${ll.lon.toFixed(6)}`,
    `chunk ${chunkName(chunkOf({ x: s.x, z: s.z }))}`,
  ];
}

/** The n most expensive entries as [name, ms per frame], the rest summed into "other systems". */
export function topCosts(totals: Record<string, number>, frames: number, n: number): [string, number][] {
  const all = Object.entries(totals).filter(([k]) => k !== "other systems").sort((a, b) => b[1] - a[1]);
  const rest = all.slice(n).reduce((sum, [, ms]) => sum + ms, totals["other systems"] ?? 0);
  return [...all.slice(0, n), ["other systems", rest] as [string, number]].map(([k, ms]) => [k, ms / Math.max(1, frames)]);
}

export interface MeshRow { name: string; tris: number; calls: number }
export interface MeshGroup { key: string; tris: number; calls: number; meshes: number }

/** Mesh name without its chunk coordinates or trailing index, so "buildings_0_-4_roof" and "buildings_3_1_roof" group as "buildings_roof". */
export const groupKey = (name: string): string => name.replace(/_-?\d+_-?\d+/, "").replace(/_?\d+$/, "") || name;

/** Active meshes summed by type, heaviest triangle count first. */
export function groupMeshes(rows: MeshRow[], n: number): MeshGroup[] {
  const by = new Map<string, MeshGroup>();
  for (const r of rows) {
    const key = groupKey(r.name), g = by.get(key) ?? { key, tris: 0, calls: 0, meshes: 0 };
    g.tris += r.tris; g.calls += r.calls; g.meshes++;
    by.set(key, g);
  }
  return [...by.values()].sort((a, b) => b.tris - a.tris).slice(0, n);
}

/** p in 0..1 of an unsorted sample list, nearest rank. */
export function percentile(samples: number[], p: number): number {
  if (!samples.length) return 0;
  const s = [...samples].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1))] ?? 0;
}

/** Compact count: 1234567 -> "1.23M", 45600 -> "45.6k". */
export const short = (n: number): string => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(Math.round(n)));
