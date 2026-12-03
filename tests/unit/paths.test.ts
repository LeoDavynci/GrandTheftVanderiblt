import { describe, expect, it } from "vitest";
import { appendMesh, bufferPolyline, polygonMesh, ribbonMesh } from "../../src/world/pathsGeometry";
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
