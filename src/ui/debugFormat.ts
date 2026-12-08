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
