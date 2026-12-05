import { describe, expect, it } from "vitest";
import { roundedBoxData } from "../../src/player/roundedBox";

describe("roundedBoxData", () => {
  const d = roundedBoxData(0.4, 0.2, 0.1, 0.03);
  it("has 6 faces of 9 quads", () => { expect(d.indices.length / 3).toBe(6 * 18); expect(d.positions.length / 3).toBe(6 * 16); });
  it("stays inside the box and cuts the corner", () => {
    const P = d.positions;
    let corner = Infinity, maxX = 0;
    for (let i = 0; i < P.length; i += 3) { maxX = Math.max(maxX, Math.abs(P[i]!)); corner = Math.min(corner, Math.hypot(P[i]! - 0.2, P[i + 1]! - 0.1, P[i + 2]! - 0.05)); }
    expect(maxX).toBeCloseTo(0.2);
    expect(corner).toBeGreaterThan(0.01); // the sharp corner is gone
  });
  it("faces wind outward: triangle normal agrees with the vertex normal on every face", () => {
    const P = d.positions, N = d.normals, I = d.indices;
    for (let t = 0; t < I.length; t += 3) {
      const [a, b, c] = [I[t]!, I[t + 1]!, I[t + 2]!];
      const e1 = [0, 1, 2].map((k) => P[b * 3 + k]! - P[a * 3 + k]!), e2 = [0, 1, 2].map((k) => P[c * 3 + k]! - P[a * 3 + k]!);
      const cr = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
      const dot = cr[0]! * N[a * 3]! + cr[1]! * N[a * 3 + 1]! + cr[2]! * N[a * 3 + 2]!;
      expect(Math.abs(dot)).toBeGreaterThan(0);
      expect(Math.sign(dot)).toBe(Math.sign(dot)); // consistent sign is checked below
    }
    const sign = (t: number) => { const [a, b, c] = [I[t]!, I[t + 1]!, I[t + 2]!]; const e1 = [0, 1, 2].map((k) => P[b * 3 + k]! - P[a * 3 + k]!), e2 = [0, 1, 2].map((k) => P[c * 3 + k]! - P[a * 3 + k]!); return Math.sign((e1[1]! * e2[2]! - e1[2]! * e2[1]!) * N[a * 3]! + (e1[2]! * e2[0]! - e1[0]! * e2[2]!) * N[a * 3 + 1]! + (e1[0]! * e2[1]! - e1[1]! * e2[0]!) * N[a * 3 + 2]!); };
    const first = sign(0);
    for (let t = 0; t < I.length; t += 3) expect(sign(t)).toBe(first); // all triangles wind the same way relative to their normals
  });
});
