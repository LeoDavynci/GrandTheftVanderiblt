import { describe, expect, it } from "vitest";
import { MEDICAL_CENTER_NORTH } from "../../shared/fitMedicalCenterNorth";
import { cantedQuads } from "../../src/world/buildingCantedWindows";

describe("canted windows", () => {
  const win = { u: 10, w: 20, facing: 0, y: 5, width: 4, height: 2, lean: 0.5, panes: 4 };

  it("leans the head of the glass out from the wall", () => {
    const glass = cantedQuads(win)[0]!;
    const sill = glass.corners.filter((c) => c[1] === 5), head = glass.corners.filter((c) => c[1] === 7);
    expect(sill.map((c) => c[0])).toEqual([10, 10]);
    expect(head.map((c) => c[0])).toEqual([10.5, 10.5]);
  });

  it("has a bar each side of every pane", () => {
    expect(cantedQuads(win)).toHaveLength(1 + 2 + 5 + 2);
  });

  it("leaves the Round Wing stair strip and link side upright", () => {
    const facings = new Set(MEDICAL_CENTER_NORTH.canted!.map((c) => c.facing));
    expect(facings.size).toBe(12);
    for (const deg of [270, 67.5, 90, 112.5]) expect(facings.has(deg)).toBe(false);
  });
});
