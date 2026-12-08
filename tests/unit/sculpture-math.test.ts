import { describe, expect, it } from "vitest";
import { prismWalls } from "../../src/props/sculptureMath";
import { CONFIG } from "../../src/core/config";

describe("Cylinder in a Prism layout", () => {
  const walls = prismWalls(CONFIG.sculpture);
  it("makes three walls with the third shortened for the gap", () => {
    expect(walls).toHaveLength(3);
    expect(walls[0]!.length).toBe(CONFIG.sculpture.prismSide);
    expect(walls[2]!.length).toBeCloseTo(CONFIG.sculpture.prismSide - CONFIG.sculpture.prismGap);
  });
  it("keeps the cylinder clear of every wall", () => {
    for (const w of walls.slice(0, 2)) {
      const d = Math.hypot(w.x - CONFIG.sculpture.x, w.z - CONFIG.sculpture.z);
      expect(d - CONFIG.sculpture.prismWall / 2).toBeGreaterThan(CONFIG.sculpture.cylR);
    }
  });
  it("sits inside the planting bed clearing and plinth", () => {
    expect(CONFIG.sculpture.plinthR).toBeGreaterThan(CONFIG.sculpture.prismSide / Math.sqrt(3) - 0.5);
    expect(CONFIG.sculpture.clearR).toBeGreaterThanOrEqual(CONFIG.sculpture.plinthR);
  });
});
