// Pure geometry for a box with rounded edges and corners. Each face is a 4x4 grid whose lines sit on the box faces,
// then every point is pulled onto a "rounded" surface: the nearest point of the inner box plus r along the offset.
export interface BoxData { positions: number[]; normals: number[]; indices: number[] }

export function roundedBoxData(w: number, h: number, d: number, radius: number): BoxData {
  const half = [w / 2, h / 2, d / 2] as const;
  const r = Math.min(radius, ...half.map((x) => x * 0.95));
  const grid = (a: number): number[] => [-half[a]!, -(half[a]! - r), half[a]! - r, half[a]!];
  const out: BoxData = { positions: [], normals: [], indices: [] };
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
    const b = (a + 1) % 3, c = (a + 2) % 3, base = out.positions.length / 3;
    const gb = grid(b), gc = grid(c);
    for (const vb of gb) for (const vc of gc) {
      const raw: number[] = [0, 0, 0];
      raw[a] = s * half[a]!; raw[b] = vb; raw[c] = vc;
      const inner = raw.map((v, i) => Math.max(-(half[i]! - r), Math.min(half[i]! - r, v)));
      const off = raw.map((v, i) => v - inner[i]!), len = Math.hypot(off[0]!, off[1]!, off[2]!) || 1;
      for (let i = 0; i < 3; i++) { out.positions.push(inner[i]! + (off[i]! / len) * r); out.normals.push(off[i]! / len); }
    }
    // Quads wind so the front face points along +s on axis a; the (b, c) frame flips handedness with s.
    const flip = (s > 0) !== (((b + 1) % 3) === c); // Babylon is left handed: front faces wind clockwise seen from outside
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const p = base + i * 4 + j, q = p + 1, u = p + 4, v = u + 1;
      out.indices.push(...(flip ? [p, u, q, q, u, v] : [p, q, u, q, v, u]));
    }
  }
  return out;
}
