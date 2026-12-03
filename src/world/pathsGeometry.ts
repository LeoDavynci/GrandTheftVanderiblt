import earcut from "earcut";

export type Pt = [number, number]; // [x, z] local meters
export interface Ribbon { left: Pt[]; right: Pt[] }
export interface MeshData { positions: number[]; indices: number[] }

// Drops consecutive duplicates (within eps) so zero-length segments never produce NaN normals.
export function dedupe(points: Pt[], eps = 1e-6): Pt[] {
  const out: Pt[] = [];
  for (const p of points) {
    const q = out[out.length - 1];
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > eps) out.push(p);
  }
  return out;
}

// Left of travel seen from above (+x east, +z north): forward north gives west.
const leftNormal = (a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
  return [-dz / l, dx / l];
};

// Offsets a polyline to both sides by width/2 with mitred joins (length capped at maxMitre half widths).
// Returns null when fewer than two distinct points remain.
export function bufferPolyline(points: Pt[], width: number, maxMitre = 3): Ribbon | null {
  const p = dedupe(points);
  if (p.length < 2) return null;
  const h = width / 2;
  const left: Pt[] = [], right: Pt[] = [];
  for (let i = 0; i < p.length; i++) {
    const nPrev = i > 0 ? leftNormal(p[i - 1]!, p[i]!) : null;
    const nNext = i < p.length - 1 ? leftNormal(p[i]!, p[i + 1]!) : null;
    let n = (nPrev ?? nNext)!;
    let scale = 1;
    if (nPrev && nNext) {
      const sx = nPrev[0] + nNext[0], sz = nPrev[1] + nNext[1], sl = Math.hypot(sx, sz);
      if (sl > 1e-9) {
        n = [sx / sl, sz / sl];
        scale = Math.min(maxMitre, 1 / Math.max(n[0] * nPrev[0] + n[1] * nPrev[1], 1e-9));
      } else n = nPrev; // 180 degree reversal
    }
    const o = h * scale;
    left.push([p[i]![0] + n[0] * o, p[i]![1] + n[1] * o]);
    right.push([p[i]![0] - n[0] * o, p[i]![1] - n[1] * o]);
  }
  return { left, right };
}

// Triangle strip between left and right edges at height y (heightAt is added for terrain draping).
export function ribbonMesh(r: Ribbon, y: number, heightAt?: (x: number, z: number) => number): MeshData {
  const positions: number[] = [], indices: number[] = [];
  const yy = (x: number, z: number) => y + (heightAt ? heightAt(x, z) : 0);
  for (let i = 0; i < r.left.length; i++) {
    const [lx, lz] = r.left[i]!, [rx, rz] = r.right[i]!;
    positions.push(lx, yy(lx, lz), lz, rx, yy(rx, rz), rz);
    if (i > 0) { const a = 2 * (i - 1); indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  return { positions, indices };
}

// Fills a polygon (outer ring only) with earcut. Returns empty data for degenerate rings.
export function polygonMesh(ring: Pt[], y: number, heightAt?: (x: number, z: number) => number): MeshData {
  const p = dedupe(ring);
  if (p.length > 1 && p[0]![0] === p[p.length - 1]![0] && p[0]![1] === p[p.length - 1]![1]) p.pop();
  if (p.length < 3) return { positions: [], indices: [] };
  const positions: number[] = [];
  for (const [x, z] of p) positions.push(x, y + (heightAt ? heightAt(x, z) : 0), z);
  return { positions, indices: earcut(p.flat()) };
}

// Appends b to a (indices rebased) so one kind becomes one mesh.
export function appendMesh(a: MeshData, b: MeshData): void {
  const base = a.positions.length / 3;
  for (const v of b.positions) a.positions.push(v);
  for (const i of b.indices) a.indices.push(i + base);
}
