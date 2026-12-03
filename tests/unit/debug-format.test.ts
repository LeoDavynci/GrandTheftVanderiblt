import { describe, expect, it } from "vitest";
import { estimateTextureBytes, formatDebug } from "../../src/ui/debugFormat";

const base = { fps: 59.6, frameMs: 16.78, drawCalls: 120, triangles: 1234567, textureBytes: 0, npcs: null, chunks: null, heat: 0, x: 0, y: 1.2, z: -30 };

describe("debug overlay format", () => {
  it("shows every PRD value", () => {
    const text = formatDebug({ ...base, npcs: 12, chunks: 9, heat: 2 }).join("\n");
    for (const part of ["fps 60", "16.8 ms", "draw calls 120", "1,234,567", "texture mem", "npcs 12", "chunks 9", "heat 2", "pos 0.0, 1.2, -30.0", "lat/lon 36.1", "-86.80", "chunk chunk_"]) {
      expect(text).toContain(part);
    }
  });
  it("shows n/a for systems that do not exist yet", () => {
    const text = formatDebug(base).join("\n");
    expect(text).toContain("npcs n/a");
    expect(text).toContain("chunks n/a");
  });
  it("estimates texture memory with mips", () => {
    expect(estimateTextureBytes([{ width: 1024, height: 1024 }])).toBe(Math.round(1024 * 1024 * 4 * (4 / 3)));
    expect(estimateTextureBytes([])).toBe(0);
  });
});
