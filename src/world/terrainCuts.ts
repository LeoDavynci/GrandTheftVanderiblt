// Levels sunken courts where the lidar ground is smeared by trees and structures.
import { CONFIG } from "../core/config";
import type { TerrainHeights } from "./terrainMath";

export function applyTerrainCuts(heights: TerrainHeights): void {
  for (const cut of CONFIG.terrain.cuts) {
    const t = (cut.grid * Math.PI) / 180, s = Math.sin(t), c = Math.cos(t);
    const corners = cut.u.flatMap((u) => cut.w.map((w) => [u * s + w * c, u * c - w * s] as const));
    const xs = corners.map((p) => p[0]), zs = corners.map((p) => p[1]);
    heights.adjust(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), (x, z, h) => {
      const u = x * s + z * c, w = x * c - z * s;
      const y = cut.y1 === undefined ? cut.y : cut.y + (cut.y1 - cut.y) * (u - cut.u[0]) / (cut.u[1] - cut.u[0]); // y1: a ramp along u under a stair flight
      return u >= cut.u[0] && u <= cut.u[1] && w >= cut.w[0] && w <= cut.w[1] ? y : h;
    });
  }
}

/** True where a cut flagged paved covers the point: those landings and ramps are drawn as concrete, not as grass or bare rock. */
export function cutPaved(x: number, z: number): boolean {
  return CONFIG.terrain.cuts.some((cut) => {
    if (!cut.paved) return false;
    const t = (cut.grid * Math.PI) / 180, u = x * Math.sin(t) + z * Math.cos(t), w = x * Math.cos(t) - z * Math.sin(t);
    return u >= cut.u[0] - 1 && u <= cut.u[1] + 1 && w >= cut.w[0] - 1 && w <= cut.w[1] + 1; // 1 m reach so the corner vertices of the edge cells carry the tint
  });
}
