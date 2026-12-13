import { expect, it } from "vitest";
import { sculptureLayout } from "../../src/props/sculptureMath";
import { CONFIG } from "../../src/core/config";

const s = CONFIG.sculpture;
const { block, cylinder, yaw } = sculptureLayout(s);
it("shows the cylinder flush to the right of the prism from the lawn", () => {
  const dx = cylinder.x - block.x, dz = cylinder.z - block.z;
  expect(dx * Math.cos(yaw) - dz * Math.sin(yaw)).toBeCloseTo(s.blockWidth / 2 + s.cylR);
  expect(dx * Math.sin(yaw) + dz * Math.cos(yaw)).toBeCloseTo(0);
  expect(Math.abs(s.prismH - s.cylH)).toBeLessThan(0.1);
});
it("keeps both pieces on the plinth inside the garden clearing", () => {
  const half = s.blockWidth / 2 + s.cylR;
  expect(Math.hypot(half, s.blockDepth / 2)).toBeLessThan(s.plinthR);
  expect(s.plinthR).toBeLessThan(s.clearR);
});
