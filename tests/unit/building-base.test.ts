import { describe, expect, it } from "vitest";
import { buildingBase } from "../../src/world/buildingBase";

const square: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];

describe("buildingBase", () => {
  it("sits on the lowest footprint corner of a slope", () => {
    const r = buildingBase(square, (x) => 5 + x * 0.3); // rises 3 m across the footprint
    expect(r.baseY).toBeCloseTo(5);
    expect(r.rangeY).toBeCloseTo(3);
  });
  it("flat ground has no range", () => expect(buildingBase(square, () => 2)).toEqual({ baseY: 2, rangeY: 0 }));
  it("an empty footprint falls back to 0", () => expect(buildingBase([], () => 9)).toEqual({ baseY: 0, rangeY: 0 }));
});
