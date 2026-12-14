import { describe, expect, it } from "vitest";
import { adaptLevel, adaptTarget, newAdaptState, pickTier } from "../../src/systems/qualityMath";

describe("mobile quality", () => {
  it("picks mobile on touch unless forced", () => {
    expect(pickTier({ touch: true, cores: 16, memGb: 16 })).toBe("mobile");
    expect(pickTier({ touch: true, saved: "high" })).toBe("high");
  });
  it("coarsens after sustained slow frames and refines after sustained fast ones, within bounds", () => {
    const st = newAdaptState();
    let level = 2;
    const fps = (l: number): number => 25 + (l - 2) * 25; // fewer pixels, more frames
    for (let i = 0; i < 70; i++) level = adaptLevel(level, 2, fps(level), 1 / 60, st); // ~1.2 s at 25 fps
    expect(level).toBe(2.25);
    for (let i = 0; i < 60 * 60; i++) level = adaptLevel(level, 2, fps(level), 1 / 60, st);
    expect(level).toBe(3);
    for (let i = 0; i < 60 * 60; i++) level = adaptLevel(level, 2, 60, 1 / 60, st);
    expect(level).toBe(2);
  });
  it("undoes a coarser step that did not raise the frame rate, and tries no more", () => {
    const st = newAdaptState();
    let level = 1;
    for (let i = 0; i < 70; i++) level = adaptLevel(level, 1, 45, 1 / 45, st); // slow: coarsen
    expect(level).toBe(1.25);
    for (let i = 0; i < 70; i++) level = adaptLevel(level, 1, 46, 1 / 46, st); // still 46 fps: pixels were not the problem
    expect(level).toBe(1);
    for (let i = 0; i < 45 * 30; i++) level = adaptLevel(level, 1, 45, 1 / 45, st);
    expect(level).toBe(1);
  });
  it("aims at the frame cap", () => {
    expect(adaptTarget(30)).toBe(30);
    expect(adaptTarget(0)).toBe(60);
    const st = newAdaptState();
    let level = 1;
    for (let i = 0; i < 30 * 5; i++) level = adaptLevel(level, 1, 29.5, 1 / 30, st, 30); // a steady 30 against a 30 cap is fine
    expect(level).toBe(1);
  });
  it("stops refining once a finer level proves too slow right after it was tried", () => {
    const st = newAdaptState();
    let level = 1.5;
    for (let i = 0; i < 60 * 5; i++) level = adaptLevel(level, 1, 60, 1 / 60, st); // fast: refine to 1.25
    expect(level).toBe(1.25);
    for (let i = 0; i < 70; i++) level = adaptLevel(level, 1, 40, 1 / 60, st); // slow right away: back to 1.5
    expect(level).toBe(1.5);
    for (let i = 0; i < 60 * 60; i++) level = adaptLevel(level, 1, 60, 1 / 60, st);
    expect(level).toBe(1.5); // and it stays there
  });
});
