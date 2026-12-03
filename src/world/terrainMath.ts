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
