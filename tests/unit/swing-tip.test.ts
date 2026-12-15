import { describe, expect, it } from "vitest";
import { shouldShowTip, tipDuration, tipOpacity } from "../../src/systems/swingTipMath";
import { loadSave, writeSave } from "../../src/core/save";

const T = { fadeInSec: 1, holdSec: 4, fadeOutSec: 2 };

describe("swing tip timing", () => {
  it("lasts fade in plus hold plus fade out", () => expect(tipDuration(T)).toBe(7));
  it("fades in, holds, fades out and ends", () => {
    expect(tipOpacity(0, T)).toBe(0);
    expect(tipOpacity(0.5, T)).toBeCloseTo(0.5);
    expect(tipOpacity(1, T)).toBe(1);
    expect(tipOpacity(3, T)).toBe(1);
    expect(tipOpacity(5, T)).toBe(1);
    expect(tipOpacity(6, T)).toBeCloseTo(0.5);
    expect(tipOpacity(7, T)).toBe(0);
    expect(tipOpacity(9, T)).toBe(0);
  });
});

describe("swing tip trigger", () => {
  it("shows only the first time swing turns on", () => {
    expect(shouldShowTip(false, false, true)).toBe(true);
    expect(shouldShowTip(false, false, false)).toBe(false);
    expect(shouldShowTip(true, false, true)).toBe(false);
    expect(shouldShowTip(false, true, true)).toBe(false);
  });
  it("keeps the seen flag in the save", () => {
    let raw = "";
    const store = { getItem: () => raw, setItem: (_: string, v: string) => { raw = v; } };
    const save = loadSave(store);
    expect(save.swingTipSeen).toBeUndefined();
    save.swingTipSeen = true;
    writeSave(save, store);
    expect(loadSave(store).swingTipSeen).toBe(true);
  });
});
