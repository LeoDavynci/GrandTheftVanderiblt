import type { WaveRoof } from "./buildingSpecs";

// A shallow raised cosine meets the two level wings with a horizontal tangent.
// The open canopy lip bows inward in plan, as seen in BCM-001.
export function waveSection(r: WaveRoof, offset: number) {
  const t = Math.min(1, Math.abs(offset) / r.canopyHalfWidth);
  return {
    y: r.shoulder + (r.rise * (1 + Math.cos(Math.PI * t))) / 2,
    depth: r.halfDepth + r.projection * (1 - 0.34 * (1 - t * t)),
  };
}
