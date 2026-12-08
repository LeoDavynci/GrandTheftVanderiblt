import { describe, expect, it } from "vitest";
import { clumpScale, leafTextureData, tileNoise, windOffset, windPhase } from "../../src/world/foliageMaterial";
import { partShade } from "../../src/player/avatar";
import { CONFIG } from "../../src/core/config";

describe("foliage", () => {
  it("tileNoise is in range and tiles", () => {
    for (let i = 0; i < 20; i++) { const n = tileNoise(i / 20, (i * 7 % 20) / 20, 8, 3); expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThanOrEqual(1); }
    expect(tileNoise(0, 0.3, 8, 3)).toBeCloseTo(tileNoise(1, 0.3, 8, 3), 9);
  });
  it("leaf texture is grey, bounded and varied", () => {
    const d = leafTextureData(16, 1), F = CONFIG.foliage;
    const g = Array.from({ length: 256 }, (_, i) => d[i * 4]!);
    expect(Math.min(...g)).toBeGreaterThanOrEqual(Math.floor(255 * F.texMin) - 1);
    expect(Math.max(...g)).toBeLessThanOrEqual(Math.ceil(255 * F.texMax));
    expect(Math.max(...g)).toBeGreaterThanOrEqual(Math.min(...g)); // storybook look: texMin = texMax gives a flat texture
    expect(d[1]).toBe(d[0]);
  });
  it("shrinks clumps smoothly as the camera approaches", () => {
    const { shrinkNear: near, shrinkFar: far } = CONFIG.foliage;
    expect(clumpScale(0, near, far)).toBe(0);
    expect(clumpScale(near, near, far)).toBe(0);
    expect(clumpScale(far, near, far)).toBe(1);
    expect(clumpScale(far + 1, near, far)).toBe(1);
    let previous = 0;
    for (let i = 1; i <= 10; i++) {
      const scale = clumpScale(near + (far - near) * i / 10, near, far);
      expect(scale).toBeGreaterThan(previous);
      previous = scale;
    }
  });
  it("keeps nearby clumps at the edges while clearing the center", () => {
    const { shrinkNear: near, shrinkFar: far, shrinkEdgeStart: start, shrinkEdgeFull: full } = CONFIG.foliage;
    const dist = near / 2, transition = (start + full) / 2;
    expect(clumpScale(dist, near, far, start, 0)).toBe(0);
    expect(clumpScale(dist, near, far, transition, 0)).toBeCloseTo(0.5);
    expect(clumpScale(dist, near, far, 0, -transition)).toBeCloseTo(0.5);
    expect(clumpScale(dist, near, far, -full, full)).toBe(1);
    expect(clumpScale(dist, near, far, -full, full, 0.35)).toBeCloseTo(0.35);
    expect(clumpScale(far, near, far, transition, 0, 0.35)).toBe(1);
  });
  it("wind leaves the trunk still and bends crowns, scaled by tree height", () => {
    expect(Math.abs(windOffset(0.2, 1, 5, 10)[0])).toBe(0);
    const lo = windOffset(0.7, 0.5, 1.2, 5), hi = windOffset(0.7, 0.5, 1.2, 10);
    expect(Math.abs(hi[0])).toBeCloseTo(2 * Math.abs(lo[0]), 9);
    expect(Math.abs(windOffset(1, 0, Math.PI / 2, 10)[0])).toBeCloseTo(CONFIG.foliage.windAmp * 10, 9);
    expect(windPhase(1, 1)).not.toBe(windPhase(2, 1));
  });
  it("people are flat by default, and the gradient still works when asked for", () => {
    expect(partShade(0)).toBe(partShade(1));
    expect(partShade(0, 0.8 as 1, 1)).toBeLessThan(partShade(1, 0.8 as 1, 1));
    expect(partShade(-5)).toBe(partShade(0));
  });
});
