import { CONFIG } from "../core/config";
import { tileNoise } from "./foliageMaterial";
import { CHUNK_SIZE, TERRAIN_SPACING } from "../../shared/world";

export const CELLS = CHUNK_SIZE / TERRAIN_SPACING; // 64
export const VERTS = CELLS + 1; // 65

// Bin layout: float32 min, then VERTS*VERTS uint16 in 1 cm steps above min. Row-major, ix east, iz north.
export function decodeChunk(buf: ArrayBuffer): Float32Array {
  const min = new DataView(buf).getFloat32(0, true);
  const u = new Uint16Array(buf.slice(4));
  if (u.length !== VERTS * VERTS) throw new Error(`terrain chunk has ${u.length} vertices, expected ${VERTS * VERTS}`);
  return Float32Array.from(u, (v) => min + v / 100);
}

const key = (cx: number, cz: number): string => `${cx},${cz}`;

// Heights across many chunks, sampled on one global grid so seams match exactly.
export class TerrainHeights {
  private chunks = new Map<string, Float32Array>();

  set(cx: number, cz: number, grid: Float32Array): void { this.chunks.set(key(cx, cz), grid); }

  // Global vertex (i, j) = world (i*spacing, j*spacing). Edge vertices are stored in two chunks, either works.
  private vertex(i: number, j: number): number {
    const cx = Math.floor(i / CELLS), cz = Math.floor(j / CELLS);
    const ix = i - cx * CELLS, iz = j - cz * CELLS;
    const own = this.chunks.get(key(cx, cz));
    if (own) return own[iz * VERTS + ix] ?? NaN;
    // Fall back to the west/south neighbor, where this vertex is index CELLS.
    const w = ix === 0 ? this.chunks.get(key(cx - 1, cz)) : undefined;
    if (w) return w[iz * VERTS + CELLS] ?? NaN;
    const s = iz === 0 ? this.chunks.get(key(cx, cz - 1)) : undefined;
    if (s) return s[CELLS * VERTS + ix] ?? NaN;
    const sw = ix === 0 && iz === 0 ? this.chunks.get(key(cx - 1, cz - 1)) : undefined;
    return sw?.[CELLS * VERTS + CELLS] ?? NaN;
  }

  // Bilinear height in meters above origin ground. NaN where no chunk covers the point.
  heightAt(x: number, z: number): number {
    const gx = x / TERRAIN_SPACING, gz = z / TERRAIN_SPACING;
    const i = Math.floor(gx), j = Math.floor(gz);
    const fx = gx - i, fz = gz - j;
    const h00 = this.vertex(i, j), h10 = this.vertex(i + 1, j), h01 = this.vertex(i, j + 1), h11 = this.vertex(i + 1, j + 1);
    return (h00 * (1 - fx) + h10 * fx) * (1 - fz) + (h01 * (1 - fx) + h11 * fx) * fz;
  }
}

const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** 0 on flat ground, 1 on steep slopes. normalY is the unit surface normal's up component. */
export function slopeTint(normalY: number, grassNy: number, rockNy: number): number {
  return 1 - smooth(rockNy, grassNy, normalY);
}

/** 0 below the threshold, ramping up to max for noise (0..1) near 1. */
export function dirtAmount(noise: number, threshold: number, max: number): number {
  return max * smooth(threshold, 1, noise);
}

/** Vertex color multiplier for the green grass texture. patch is the lawn brightness, tints are target colors so we divide out the grass base. */
export function terrainColor(
  patch: number, normalY: number, dirtNoise: number,
  look: { grassNy: number; rockNy: number; rockColor: readonly number[]; dirtThreshold: number; dirtMax: number; dirtColor: readonly number[] },
  base: readonly number[],
): [number, number, number] {
  const rock = slopeTint(normalY, look.grassNy, look.rockNy);
  const dirt = dirtAmount(dirtNoise, look.dirtThreshold, look.dirtMax) * (1 - rock);
  const out: [number, number, number] = [patch, patch, patch * 0.96];
  for (let i = 0; i < 3; i++) {
    const b = base[i] || 1;
    out[i] = out[i]! * (1 - rock - dirt) + (rock * look.rockColor[i]! + dirt * look.dirtColor[i]!) / b;
  }
  return out;
}

/** 0 green .. 1 brown: the shared noise that browns both the lawn and the grass tufts, so they match. Wraps every 240 m. */
export function brownAmount(x: number, z: number): number {
  const G = CONFIG.grass, u = ((x / 240) % 1 + 1) % 1, v = ((z / 240) % 1 + 1) % 1;
  const bn = 0.6 * tileNoise(u, v, G.brownScale, G.seed + 5) + 0.4 * tileNoise(u, v, G.brownScale * 4, G.seed + 6);
  return Math.min(1, Math.max(0, (bn - G.brownAt) / G.brownSoft));
}
