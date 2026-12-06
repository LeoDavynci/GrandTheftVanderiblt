import { describe, expect, it } from "vitest";
import { EventBus } from "../../src/core/events";
import { advanceHour, TimeOfDay } from "../../src/systems/timeOfDay";

describe("advanceHour", () => {
  it("covers 24 h in dayMinutes and wraps", () => {
    expect(advanceHour(0, 24 * 60, 24)).toBeCloseTo(0); // one full day wraps to 0
    expect(advanceHour(16, 60, 24)).toBeCloseTo(17); // 1 real minute = 1 game hour at 24 min days
    expect(advanceHour(23.5, 60, 24)).toBeCloseTo(0.5);
  });
});

describe("TimeOfDay", () => {
  it("set jumps and wraps, and frozen holds the hour through updates", () => {
    const t = new TimeOfDay(new EventBus(), 10);
    t.set(25.5);
    expect(t.hour).toBeCloseTo(1.5);
    t.frozen = true;
    t.update(600);
    expect(t.hour).toBeCloseTo(1.5);
    t.frozen = false;
    t.update(60);
    expect(t.hour).toBeCloseTo(2.5);
  });
});
