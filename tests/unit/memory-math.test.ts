import { describe, expect, it } from "vitest";
import { berthPush, grudgeRadius } from "../../src/npc/memoryMath";

describe("grudge", () => {
  it("is at full range right after the shove and fades to nothing", () => {
    expect(grudgeRadius(180, 180, 9)).toBe(9);
    expect(grudgeRadius(90, 180, 9)).toBeCloseTo(4.5);
    expect(grudgeRadius(0, 180, 9)).toBe(0);
  });
  it("never goes negative or past the range, and a zero length grudge is no grudge", () => {
    expect(grudgeRadius(-5, 180, 9)).toBe(0);
    expect(grudgeRadius(500, 180, 9)).toBe(9);
    expect(grudgeRadius(10, 0, 9)).toBe(0);
  });
  it("decays steadily: later is never wider", () => {
    let last = Infinity;
    for (let t = 180; t >= 0; t -= 7) { const r = grudgeRadius(t, 180, 9); expect(r).toBeLessThanOrEqual(last); last = r; }
  });
});

describe("berth", () => {
  const out = { x: 9, z: 9 };
  it("pushes straight away from the player", () => {
    berthPush(0, 3, 0, 0, 9, 1.2, out); // person north of the player
    expect(out.x).toBeCloseTo(0); expect(out.z).toBeGreaterThan(0);
    berthPush(-3, 0, 0, 0, 9, 1.2, out); // person west of the player
    expect(out.x).toBeLessThan(0); expect(out.z).toBeCloseTo(0);
  });
  it("is firmer the closer the player, and nothing at or past the radius", () => {
    berthPush(0, 1, 0, 0, 9, 1.2, out); const close = Math.hypot(out.x, out.z);
    berthPush(0, 6, 0, 0, 9, 1.2, out); const far = Math.hypot(out.x, out.z);
    expect(close).toBeGreaterThan(far);
    expect(close).toBeLessThanOrEqual(1.2);
    berthPush(0, 9, 0, 0, 9, 1.2, out); expect(out).toEqual({ x: 0, z: 0 });
    berthPush(0, 20, 0, 0, 9, 1.2, out); expect(out).toEqual({ x: 0, z: 0 });
  });
  it("does not blow up when standing exactly on the player", () => {
    berthPush(2, 2, 2, 2, 9, 1.2, out);
    expect(out).toEqual({ x: 0, z: 0 });
  });
});
