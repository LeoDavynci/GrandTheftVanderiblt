import { describe, expect, it } from "vitest";
import { changedLines, rangeFor, tunablesOf } from "../../src/dev/tunables";

describe("tuning panel values", () => {
  it("finds every number, nested too, and leaves arrays and strings alone", () => {
    const block = { a: 2, nested: { b: -1 }, list: [1, 2], name: "x", on: true };
    expect(tunablesOf(block, "t").map((t) => t.path)).toEqual(["t.a", "t.nested.b"]);
  });
  it("writes straight back into the block and reports only what changed", () => {
    const block = { a: 2, b: 3 };
    const list = tunablesOf(block, "t");
    expect(changedLines(list)).toBe("");
    list[0]!.set(4.5);
    list[1]!.set(NaN); // an empty box changes nothing
    expect(block).toEqual({ a: 4.5, b: 3 });
    expect(changedLines(list)).toBe("t.a: 4.5");
  });
  it("gives a slider range that holds the starting value", () => {
    for (const v of [-4, 0, 0.3, 40]) { const r = rangeFor(v); expect(r.min).toBeLessThanOrEqual(v); expect(r.max).toBeGreaterThanOrEqual(v); expect(r.max).toBeGreaterThan(r.min); }
  });
});
