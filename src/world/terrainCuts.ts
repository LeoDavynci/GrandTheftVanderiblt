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
      return u >= cut.u[0] && u <= cut.u[1] && w >= cut.w[0] && w <= cut.w[1] ? cut.y : h;
    });
  }
}
