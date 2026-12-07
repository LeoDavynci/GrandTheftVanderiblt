import { describe, expect, it } from "vitest";
import { areaMesh, bedPlants, featherMesh, inArea, roundRing } from "../../src/world/groundCover";
import type { Pt } from "../../src/world/pathsGeometry";

const square = (a: number, b: number): Pt[] => [[a, a], [b, a], [b, b], [a, b]];
const rings = [square(0, 10), square(4, 6)];

describe("ground cover areas", () => {
  it("keeps holes open and splits triangles short enough to drape", () => {
    const { positions: p } = areaMesh(rings, 0.05, 2, (x) => x);
    let area = 0;
    for (let i = 0; i < p.length; i += 9) {
      area += Math.abs((p[i + 3]! - p[i]!) * (p[i + 8]! - p[i + 2]!) - (p[i + 6]! - p[i]!) * (p[i + 5]! - p[i + 2]!)) / 2;
      expect(Math.hypot(p[i + 3]! - p[i]!, p[i + 5]! - p[i + 2]!)).toBeLessThanOrEqual(2);
      expect(p[i + 1]).toBeCloseTo(p[i]! + 0.05);
    }
    expect(area).toBeCloseTo(96);
    expect(inArea(1, 1, { kind: "ivy", rings })).toBe(true);
    expect(inArea(5, 5, { kind: "ivy", rings })).toBe(false);
  });
});

describe("bedPlants", () => {
  it("fills planted beds only, outside holes, without doubling on overlaps", () => {
    const bed = { kind: "mulch", rings, planted: true as const };
    const plants = bedPlants([bed], 1.4, 1);
    expect(plants.length).toBeGreaterThan(20);
    for (const p of plants) expect(inArea(p.x, p.z, bed)).toBe(true);
    expect(bedPlants([bed, bed], 1.4, 1)).toEqual(plants);
    expect(bedPlants([{ kind: "mulch", rings }], 1.4, 1)).toEqual([]);
  });
});

describe("featherMesh", () => {
  it("fades outward from the bed, into holes too", () => {
    const { positions: p, colors: c } = featherMesh(rings, 0, 0.5, 4, [0, 0, 0, 1], () => [1, 1, 1, 0]);
    for (let i = 0; i < c.length / 4; i++) {
      const outer = c[i * 4] === 1;
      if (outer) expect(inArea(p[i * 3]!, p[i * 3 + 2]!, { kind: "ivy", rings })).toBe(false);
    }
  });
});

describe("roundRing", () => {
  it("leaves no sharp corner and keeps the shape in place", () => {
    const out = roundRing(square(0, 10), 0.5, 4);
    out.forEach((b, i) => {
      const a = out.at(i - 1)!, c = out[(i + 1) % out.length]!;
      const turn = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
      expect(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)))).toBeLessThan(Math.PI / 5);
    });
    for (const [x, z] of out) expect(Math.max(Math.abs(x - 5), Math.abs(z - 5))).toBeLessThanOrEqual(5);
  });
});
