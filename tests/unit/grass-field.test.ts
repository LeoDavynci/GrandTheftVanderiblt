import { describe, expect, it } from "vitest";
import { grassCell } from "../../src/props/grassField";

const cfg = { cell: 12, spacing: 1, keep: 0.7, seed: 5 };
describe("grassCell", () => {
  it("is deterministic and stays inside its cell", () => {
    const a = grassCell(2, -1, cfg, () => true), b = grassCell(2, -1, cfg, () => true);
    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThan(60);
    for (const p of a) { expect(p.x).toBeGreaterThanOrEqual(24); expect(p.x).toBeLessThan(36); expect(p.z).toBeGreaterThanOrEqual(-12); expect(p.z).toBeLessThan(0); }
  });
  it("skips blocked ground", () => {
    expect(grassCell(0, 0, cfg, () => false)).toHaveLength(0);
    expect(grassCell(0, 0, cfg, (x) => x < 6).every((p) => p.x < 6)).toBe(true);
  });
});
