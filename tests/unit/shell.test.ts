import { describe, expect, it } from "vitest";
import { courtyard, needsShell } from "../../shared/shell";

const sq: [number, number][] = [[0, 0], [60, 0], [60, 60], [0, 60]];
describe("shell", () => {
  it("carves a smaller courtyard, wound the other way", () => {
    const c = courtyard(sq)!;
    expect(c).toHaveLength(4);
    const xs = c.map((p) => p[0]);
    expect(Math.min(...xs)).toBeGreaterThan(5);
    expect(Math.max(...xs)).toBeLessThan(55);
  });
  it("skips outlines too small for a courtyard", () => {
    expect(courtyard([[0, 0], [20, 0], [20, 20], [0, 20]])).toBeNull();
  });
  it("only shells large buildings opened after the lidar", () => {
    expect(needsShell(2024, 4893)).toBe(true);
    expect(needsShell(2024, 500)).toBe(false);
    expect(needsShell(0, 4893)).toBe(false);
  });
});
