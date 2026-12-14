import { describe, expect, it } from "vitest";
import { driftStep, driftTitle, newDriftState } from "../../src/vehicles/driftScore";

describe("drift score", () => {
  it("accumulates score while sliding at speed and banks it with a campus title on recovery", () => {
    let s = newDriftState();
    for (let i = 0; i < 90; i++) {
      s = driftStep(s, { vLong: 14, vLat: 7, skidF: 0.2, skidR: 0.8 }, 1 / 60);
    }
    expect(s.active).toBe(true);
    expect(s.score).toBeGreaterThan(200);
    // Straighten out past the grace period to bank the score.
    for (let i = 0; i < 60; i++) {
      s = driftStep(s, { vLong: 15, vLat: 0, skidF: 0, skidR: 0 }, 1 / 60);
    }
    expect(s.active).toBe(false);
    expect(s.score).toBe(0);
    expect(s.settledScore).toBeGreaterThan(200);
    expect(s.settledTitle).toBe(driftTitle(s.settledScore));
  });

  it("ignores tiny slides or low speed", () => {
    let s = newDriftState();
    s = driftStep(s, { vLong: 2, vLat: 1, skidF: 0, skidR: 0.9 }, 0.5);
    expect(s.score).toBe(0);
    s = driftStep(s, { vLong: 20, vLat: 0.5, skidF: 0, skidR: 0.9 }, 0.5);
    expect(s.score).toBe(0);
  });
});
