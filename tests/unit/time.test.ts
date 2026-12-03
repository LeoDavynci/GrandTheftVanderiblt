import { describe, expect, it } from "vitest";
import { advanceHour } from "../../src/systems/timeOfDay";

describe("advanceHour", () => {
  it("covers 24 h in dayMinutes and wraps", () => {
    expect(advanceHour(0, 24 * 60, 24)).toBeCloseTo(0); // one full day wraps to 0
    expect(advanceHour(16, 60, 24)).toBeCloseTo(17); // 1 real minute = 1 game hour at 24 min days
    expect(advanceHour(23.5, 60, 24)).toBeCloseTo(0.5);
  });
});
