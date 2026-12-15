import { describe, expect, it } from "vitest";
import { blobDepth, blobRadius } from "../../src/ui/mapMath";

// The wider-area box built by tools/build/mapContext.ts and the playable area (chunks x -7..6, z -14..2 of 128 m).
const BOX = { minX: -1812, maxX: 2227, minZ: -2688, maxZ: 1602 };
const PLAY = { minX: -896, maxX: 896, minZ: -1792, maxZ: 384 };
const norm = (x: number, z: number): [number, number] => [(x - (BOX.minX + BOX.maxX) / 2) / ((BOX.maxX - BOX.minX) / 2), (z - (BOX.minZ + BOX.maxZ) / 2) / ((BOX.maxZ - BOX.minZ) / 2)];

describe("map land outline", () => {
  it("keeps the whole playable area well inside, so the fade never touches it", () => {
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      for (const [x, z] of [[PLAY.minX + t * (PLAY.maxX - PLAY.minX), PLAY.minZ], [PLAY.minX + t * (PLAY.maxX - PLAY.minX), PLAY.maxZ], [PLAY.minX, PLAY.minZ + t * (PLAY.maxZ - PLAY.minZ)], [PLAY.maxX, PLAY.minZ + t * (PLAY.maxZ - PLAY.minZ)]] as const)
        expect(blobDepth(...norm(x, z))).toBeGreaterThan(0.12);
    }
  });
  it("stays inside the box so the blurred edge is not cut off", () => {
    for (let i = 0; i < 360; i++) { const r = blobRadius((i / 360) * Math.PI * 2); expect(Math.hypot(r.x, r.y)).toBeLessThan(1.3); expect(Math.abs(r.x)).toBeLessThan(0.93); expect(Math.abs(r.y)).toBeLessThan(0.93); }
  });
  it("is not a plain squircle: the outline wobbles", () => {
    const radii = Array.from({ length: 72 }, (_, i) => { const r = blobRadius((i / 72) * Math.PI * 2); return Math.hypot(r.x, r.y); });
    expect(Math.max(...radii) / Math.min(...radii)).toBeGreaterThan(1.25);
  });
  it("reads positive at the center and negative far outside", () => {
    expect(blobDepth(0, 0)).toBe(1);
    expect(blobDepth(2, 2)).toBeLessThan(0);
  });
});
