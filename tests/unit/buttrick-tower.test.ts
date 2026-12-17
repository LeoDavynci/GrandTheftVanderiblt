import { describe, expect, it } from "vitest";
import { BUTTRICK } from "../../shared/fitButtrick";

describe("Buttrick stair tower", () => {
  it("has walls all the way from the areaway floor to its lid", () => {
    // The tower volumes are the only ones with a bronze roof. A missing stage leaves the lid and lantern glass floating.
    const stages = BUTTRICK.volumes.filter((v) => v.roofColor === "bronze").sort((a, b) => (a.y0 ?? 0) - (b.y0 ?? 0));
    expect(stages.length).toBe(4);
    for (let i = 1; i < stages.length; i++) expect(stages[i]!.y0).toBeCloseTo(stages[i - 1]!.eave);
  });
});
