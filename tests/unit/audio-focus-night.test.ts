import { describe, expect, it } from "vitest";
import { tabAudioAllowed } from "../../src/core/audioFocus";
import { isAmbientDay, owlCallNotes, stepFade } from "../../src/systems/ambientAudioMath";

describe("tab audio focus", () => {
  it("allows sound only while the tab is visible and focused", () => {
    expect(tabAudioAllowed(false, true)).toBe(true);
    expect(tabAudioAllowed(true, true)).toBe(false);
    expect(tabAudioAllowed(false, false)).toBe(false);
    expect(tabAudioAllowed(true, false)).toBe(false);
  });
});

describe("day birds vs night owls", () => {
  it("uses birds during daytime hours and owls at night", () => {
    expect(isAmbientDay(12)).toBe(true);
    expect(isAmbientDay(9)).toBe(true);
    expect(isAmbientDay(2)).toBe(false);
    expect(isAmbientDay(22)).toBe(false);
    expect(isAmbientDay(5.5)).toBe(false);
  });

  it("fades smoothly to exact endpoints", () => {
    expect(stepFade(0, 1, 2, 1)).toBeCloseTo(0.5);
    expect(stepFade(0.8, 1, 2, 1)).toBe(1);
    expect(stepFade(0.2, 0, 2, 1)).toBe(0);
  });

  it("synthesizes a 4-note drooping owl phrase", () => {
    const notes = owlCallNotes(400, 0.12);
    expect(notes).toHaveLength(4);
    expect(notes[3]!.endHz).toBeLessThan(notes[3]!.startHz);
  });
});
