import { describe, expect, it } from "vitest";
import { moveOntoLawn } from "../../tools/build/lawn";

describe("moveOntoLawn", () => {
  const soft = (x: number) => x >= 0; // lawn east of x = 0, brick west of it
  const move = (x: number) => moveOntoLawn([{ x, z: 0 }], soft, 0.5, 8, 0.5)[0]!;
  it("moves a tree off paving, clear of the edge", () => {
    expect(move(-2).x).toBeGreaterThanOrEqual(0.5);
    expect(move(-2).x).toBeLessThan(1.1);
  });
  it("leaves trees already on lawn or too far from any", () => {
    expect(move(3).x).toBe(3);
    expect(move(-20).x).toBe(-20);
  });
});
