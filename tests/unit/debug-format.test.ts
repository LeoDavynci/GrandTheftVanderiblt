import { describe, expect, it } from "vitest";
import { estimateTextureBytes, formatDebug, topCosts } from "../../src/ui/debugFormat";

const base = { fps: 59.6, frameMs: 16.78, drawCalls: 120, triangles: 1234567, textureBytes: 0, npcs: null, chunks: null, x: 0, y: 1.2, z: -30 };

describe("debug overlay format", () => {
  it("shows every PRD value", () => {
    const text = formatDebug({ ...base, npcs: 12, chunks: 9 }).join("\n");
    for (const part of ["fps 60", "16.8 ms", "draw calls 120", "1,234,567", "texture mem", "npcs 12", "chunks 9", "pos 0.0, 1.2, -30.0", "lat/lon 36.1", "-86.80", "chunk chunk_"]) {
      expect(text).toContain(part);
    }
  });
  it("shows n/a for systems that do not exist yet", () => {
    const text = formatDebug(base).join("\n");
    expect(text).toContain("npcs n/a");
    expect(text).toContain("chunks n/a");
  });
  it("ranks system costs per frame and folds the rest together", () => {
    expect(topCosts({ A: 2, B: 8, C: 4, "other systems": 2 }, 2, 2)).toEqual([["B", 4], ["C", 2], ["other systems", 2]]);
  });
  it("estimates texture memory with mips", () => {
    expect(estimateTextureBytes([{ width: 1024, height: 1024 }])).toBe(Math.round(1024 * 1024 * 4 * (4 / 3)));
    expect(estimateTextureBytes([])).toBe(0);
  });
});

import { groupKey, groupMeshes, percentile, short } from "../../src/ui/debugFormat";

describe("debug detail helpers", () => {
  it("groups chunk meshes by type", () => {
    expect(groupKey("buildings_0_-4_roof")).toBe("buildings_roof");
    expect(groupKey("paths_-4_-5_t0")).toBe("paths_t");
    const g = groupMeshes([
      { name: "buildings_0_-4_roof", tris: 100, calls: 1 },
      { name: "buildings_3_1_roof", tris: 50, calls: 1 },
      { name: "lamp", tris: 10, calls: 1 },
    ], 5);
    expect(g[0]).toEqual({ key: "buildings_roof", tris: 150, calls: 2, meshes: 2 });
    expect(g).toHaveLength(2);
  });
  it("finds percentiles and shortens counts", () => {
    expect(percentile([1, 2, 3, 4, 100], 0.99)).toBe(100);
    expect(percentile([5, 1, 3], 0.5)).toBe(3);
    expect(percentile([], 0.5)).toBe(0);
    expect(short(1234567)).toBe("1.23M");
    expect(short(45600)).toBe("45.6k");
  });
});
