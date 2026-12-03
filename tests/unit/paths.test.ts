import { describe, expect, it } from "vitest";
import { appendMesh, bufferPolyline, clipPolygonToChunk, clipPolylineToChunks, polygonMesh, ribbonMesh } from "../../src/world/pathsGeometry";
import { classify, widthFor } from "../../tools/build/paths";

describe("bufferPolyline", () => {
  it("offsets a straight north line to west (left) and east (right)", () => {
    const r = bufferPolyline([[0, 0], [0, 10]], 2)!;
    expect(r.left).toEqual([[-1, 0], [-1, 10]]);
    expect(r.right[0]![0]).toBeCloseTo(1);
  });
  it("mitres a right angle corner at the full offset", () => {
    const r = bufferPolyline([[0, 0], [0, 10], [10, 10]], 2)!;
    expect(r.left[1]![0]).toBeCloseTo(-1);
    expect(r.left[1]![1]).toBeCloseTo(11);
    expect(r.right[1]![0]).toBeCloseTo(1);
    expect(r.right[1]![1]).toBeCloseTo(9);
  });
  it("ignores duplicate points and rejects degenerate input", () => {
    expect(bufferPolyline([[0, 0], [0, 0], [0, 10]], 2)!.left).toHaveLength(2);
    expect(bufferPolyline([[1, 1], [1, 1]], 2)).toBeNull();
    expect(bufferPolyline([], 2)).toBeNull();
  });
  it("caps mitre on a hairpin and never yields NaN", () => {
    for (const pts of [[[0, 0], [0, 10], [0, 0.0001]], [[0, 0], [0, 10], [0, 0]]] as [number, number][][]) {
      const r = bufferPolyline(pts, 2)!;
      expect(r.left.flat().every(Number.isFinite)).toBe(true);
      expect(Math.hypot(r.left[1]![0], r.left[1]![1] - 10)).toBeLessThanOrEqual(3 + 1e-6);
    }
  });
});

describe("meshes", () => {
  it("builds a quad strip and merges with rebased indices", () => {
    const m = ribbonMesh(bufferPolyline([[0, 0], [0, 5], [0, 10]], 2)!, 0.1);
    expect(m.positions).toHaveLength(18);
    expect(m.indices).toHaveLength(12);
    appendMesh(m, { positions: [...m.positions], indices: [...m.indices] });
    expect(Math.max(...m.indices)).toBe(11);
  });
  it("triangulates a closed square and skips degenerate rings", () => {
    const sq = polygonMesh([[0, 0], [0, 4], [4, 4], [4, 0], [0, 0]], 0);
    expect(sq.indices).toHaveLength(6);
    expect(polygonMesh([[0, 0], [1, 1]], 0).indices).toHaveLength(0);
  });
  it("drapes with heightAt", () => {
    const m = polygonMesh([[0, 0], [0, 4], [4, 0]], 1, (x) => x);
    expect(m.positions[1]).toBe(1);
    expect(m.positions.filter((_, i) => i % 3 === 1)).toContain(5);
  });
});

describe("classification", () => {
  it("classifies highways and areas", () => {
    expect(classify({ highway: "service" }, false)?.kind).toBe("road");
    expect(classify({ highway: "footway" }, false)?.kind).toBe("sidewalk");
    expect(classify({ highway: "steps" }, false)?.kind).toBe("steps");
    expect(classify({ leisure: "park" }, true)?.kind).toBe("lawn");
    expect(classify({ leisure: "park" }, false)).toBeNull();
    expect(classify({ leisure: "pitch" }, true)?.kind).toBe("plaza");
    expect(classify({ highway: "footway", tunnel: "yes" }, false)).toBeNull();
    expect(classify({ building: "yes" }, true)).toBeNull();
  });
  it("picks widths from tag, lanes, then defaults", () => {
    expect(widthFor({ highway: "footway", width: "3.5" })).toBe(3.5);
    expect(widthFor({ highway: "primary", lanes: "2" })).toBeCloseTo(6.4);
    expect(widthFor({ highway: "footway" })).toBe(2);
    expect(widthFor({ highway: "weird" })).toBe(1.5);
  });
});

const S = 128;
const area = (r: [number, number][]) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]!; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const len = (r: [number, number][]) => r.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - r[i - 1]![0], p[1] - r[i - 1]![1]) : 0), 0);

describe("clipPolylineToChunks", () => {
  it("keeps a line inside one chunk whole", () => {
    expect(clipPolylineToChunks([[10, 10], [50, 20]], S)).toEqual([{ cx: 0, cz: 0, points: [[10, 10], [50, 20]] }]);
  });
  it("cuts a line crossing two chunks at the exact boundary", () => {
    const r = clipPolylineToChunks([[100, 10], [160, 10]], S);
    expect(r.map((p) => [p.cx, p.cz])).toEqual([[0, 0], [1, 0]]);
    expect(r[0]!.points[1]).toEqual([128, 10]);
    expect(r[1]!.points[0]).toEqual([128, 10]);
  });
  it("handles negative coordinates and preserves total length", () => {
    const pts: [number, number][] = [[-200, -10], [-50, 140], [30, -130]];
    const r = clipPolylineToChunks(pts, S);
    expect(r.some((p) => p.cx === -2 && p.cz === -1)).toBe(true);
    expect(r.reduce((s, p) => s + len(p.points), 0)).toBeCloseTo(len(pts), 6);
    for (const p of r) for (const [x, z] of p.points) {
      expect(x).toBeGreaterThanOrEqual(p.cx * S - 1e-9); expect(x).toBeLessThanOrEqual((p.cx + 1) * S + 1e-9);
      expect(z).toBeGreaterThanOrEqual(p.cz * S - 1e-9); expect(z).toBeLessThanOrEqual((p.cz + 1) * S + 1e-9);
    }
  });
  it("assigns a line exactly on a boundary to one chunk only", () => {
    const r = clipPolylineToChunks([[128, 10], [128, 60]], S);
    expect(r).toHaveLength(1);
    expect(r[0]!.cx).toBe(1);
  });
});

describe("clipPolygonToChunk", () => {
  it("pieces of a polygon spanning four chunks sum to the original area", () => {
    const poly: [number, number][] = [[100, -20], [180, -10], [170, 90], [-40, 80]];
    let sum = 0, n = 0;
    for (let cx = -1; cx <= 1; cx++) for (let cz = -1; cz <= 0; cz++) {
      const r = clipPolygonToChunk(poly, cx, cz, S);
      if (r.length) { n++; sum += area(r); }
    }
    expect(n).toBe(5);
    expect(sum).toBeCloseTo(area(poly), 6);
  });
  it("returns empty for a polygon outside the chunk", () => {
    expect(clipPolygonToChunk([[0, 0], [10, 0], [0, 10]], 5, 5, S)).toEqual([]);
  });
  it("clips a square across four chunks into four equal parts", () => {
    const sq: [number, number][] = [[118, 118], [138, 118], [138, 138], [118, 138]];
    const a = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cz]) => area(clipPolygonToChunk(sq, cx!, cz!, S)));
    expect(a.every((v) => Math.abs(v - 100) < 1e-9)).toBe(true);
  });
});
