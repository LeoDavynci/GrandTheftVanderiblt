import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { canStartSlide, slideStep, slopeGrade } from "../../src/player/slide";
import { slideSpeed } from "../../src/player/moves";

const M = CONFIG.moves;
const FLAT = { x: 0, y: 1, z: 0 };
const NONE = { x: 0, z: 0 };

describe("slide physics", () => {
  it("computes positive grade downhill, negative uphill, and zero flat", () => {
    const downZ = { x: 0, y: Math.cos(0.4), z: Math.sin(0.4) }; // slopes down toward +z
    expect(slopeGrade(FLAT, 0, 10)).toBe(0);
    expect(slopeGrade(downZ, 0, 10)).toBeCloseTo(Math.sin(0.4), 5);
    expect(slopeGrade(downZ, 0, -10)).toBeCloseTo(-Math.sin(0.4), 5);
  });

  it("gains speed on a steep downhill slope and holds the slide", () => {
    const steepDown = { x: 0, y: Math.cos(0.45), z: Math.sin(0.45) }; // ~26 deg downhill toward +z
    let vx = 0, vz = 8, t: number = M.slideSec;
    for (let i = 0; i < 60; i++) {
      const r = slideStep({ x: vx, z: vz }, NONE, steepDown, t, 1 / 60);
      vx = r.vx; vz = r.vz; t = r.slideT;
      expect(r.active).toBe(true);
    }
    expect(Math.hypot(vx, vz)).toBeGreaterThan(8);
    expect(Math.hypot(vx, vz)).toBeLessThanOrEqual(M.slideMaxSpeed);
    expect(t).toBeGreaterThan(0);
  });

  it("loses speed faster uphill than on flat ground", () => {
    const uphill = { x: 0, y: Math.cos(0.35), z: -Math.sin(0.35) }; // slopes up toward +z
    const flat = slideStep({ x: 0, z: 10 }, NONE, FLAT, M.slideSec, 0.2);
    const up = slideStep({ x: 0, z: 10 }, NONE, uphill, M.slideSec, 0.2);
    expect(Math.hypot(flat.vx, flat.vz)).toBeLessThan(10);
    expect(Math.hypot(up.vx, up.vz)).toBeLessThan(Math.hypot(flat.vx, flat.vz));
  });

  it("steers lightly during a slide without adding speed", () => {
    const start = { x: 0, z: 10 };
    const r = slideStep(start, { x: 1, z: 0 }, FLAT, M.slideSec, 0.1);
    expect(r.vx).toBeGreaterThan(0);
    expect(r.vz).toBeGreaterThan(0);
    expect(Math.hypot(r.vx, r.vz)).toBeLessThan(10);
  });

  it("enforces cooldown and minimum speed to block slide-hop spam", () => {
    expect(canStartSlide(true, 0, 0, M.slideMinSpeed)).toBe(true);
    expect(canStartSlide(true, 0, 0.3, 10)).toBe(false);
    expect(canStartSlide(false, 0, 0, 10)).toBe(false);
    expect(canStartSlide(true, 0.2, 0, 10)).toBe(false);
    expect(canStartSlide(true, 0, 0, M.slideMinSpeed - 0.5)).toBe(false);
    expect(slideSpeed(M.slideMinSpeed)).toBe(M.slideMinSpeed + M.slideBoost);
  });
});
