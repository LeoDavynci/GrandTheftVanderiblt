// Terraforming: levels the terrain across each path so grass never rises above a sidewalk or road, and people on the path never sink into a bank.
import type { TerrainHeights } from "./terrainMath";
import { TERRAIN_SPACING } from "../../shared/world";

export interface GradePath { id: string; kind: string; width: number; points: [number, number][] }
export interface GradeOptions { sampleStep: number; shoulder: number; edgeMargin: number; smoothWindow: number; straightLen: number; maxDev: number; kinds: readonly string[]; skip: (id: string) => boolean }

const smoothstep = (t: number): number => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/** Centerline samples every step meters along a polyline, as [x, z]. */
export function sampleLine(points: readonly [number, number][], step: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [ax, az] = points[i]!, [bx, bz] = points[i + 1]!;
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step));
    for (let k = 0; k < n; k++) out.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]);
  }
  if (points.length) out.push(points[points.length - 1]!);
  return out;
}

/** Moving average with a clamped window. Steps keep their own slope, so a window of 0 leaves values alone. */
export function smoothValues(v: readonly number[], window: number): number[] {
  return v.map((_, i) => { let s = 0, n = 0; for (let k = Math.max(0, i - window); k <= Math.min(v.length - 1, i + window); k++) { s += v[k]!; n++; } return s / n; });
}

/** Least squares line through values taken at equal spacing, so a short path gets one constant grade. */
export function fitLine(v: readonly number[]): number[] {
  const n = v.length;
  if (n < 3) return [...v];
  const mx = (n - 1) / 2, my = v.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0;
  v.forEach((y, i) => { sxy += (i - mx) * (y - my); sxx += (i - mx) ** 2; });
  return v.map((_, i) => my + (sxy / sxx) * (i - mx));
}

export function gradeToPaths(heights: TerrainHeights, paths: readonly GradePath[], o: GradeOptions): void {
  const best = new Map<number, { d: number; h: number; core: number }>(); // vertex key to its nearest path
  const keyOf = (i: number, j: number): number => i * 100003 + j;
  for (const p of paths) {
    if (!o.kinds.includes(p.kind) || o.skip(p.id)) continue;
    const line = sampleLine(p.points, o.sampleStep);
    const raw = line.map(([x, z]) => heights.heightAt(x, z));
    if (raw.some(Number.isNaN)) continue;
    // Short paths get one straight grade, long ones a wide moving average; never more than maxDev from the old ground, so hills are not carved away.
    const flat = line.length <= o.straightLen ? fitLine(raw) : smoothValues(raw, o.smoothWindow);
    const hs = flat.map((y, i) => Math.min(raw[i]! + o.maxDev, Math.max(raw[i]! - o.maxDev, y)));
    const core = p.width / 2 + o.edgeMargin, reach = core + o.shoulder;
    line.forEach(([x, z], s) => {
      for (let i = Math.ceil((x - reach) / TERRAIN_SPACING); i <= Math.floor((x + reach) / TERRAIN_SPACING); i++)
        for (let j = Math.ceil((z - reach) / TERRAIN_SPACING); j <= Math.floor((z + reach) / TERRAIN_SPACING); j++) {
          const d = Math.hypot(i * TERRAIN_SPACING - x, j * TERRAIN_SPACING - z);
          if (d > reach) continue;
          const k = keyOf(i, j), cur = best.get(k);
          if (!cur || d < cur.d) best.set(k, { d, h: hs[s]!, core });
        }
    });
  }
  if (!best.size) return;
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const p of paths) for (const [x, z] of p.points) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  const margin = 20;
  heights.adjust(x0 - margin, z0 - margin, x1 + margin, z1 + margin, (x, z, h) => {
    const b = best.get(keyOf(Math.round(x / TERRAIN_SPACING), Math.round(z / TERRAIN_SPACING)));
    if (!b) return h;
    return b.h + (h - b.h) * smoothstep((b.d - b.core) / o.shoulder); // path height inside its core, blending to the old ground across the shoulder
  });
}
