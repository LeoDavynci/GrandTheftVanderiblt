import { describe, expect, it } from "vitest";
import { cameraYaw } from "../../src/ui/mapMath";
import { avatarPose, throwPose } from "../../src/player/avatarAnim";

describe("camera heading for the minimap", () => {
  it("is 0 looking north, a quarter turn looking east and a half turn looking south", () => {
    expect(cameraYaw(0, 1)).toBeCloseTo(0);
    expect(cameraYaw(1, 0)).toBeCloseTo(Math.PI / 2);
    expect(Math.abs(cameraYaw(0, -1))).toBeCloseTo(Math.PI);
  });
});

describe("drone throw arm", () => {
  const base = avatarPose({ mode: "walk", speed: 0, grounded: true, vy: 0, slide: false, ride: null, phase: 0, time: 0, climbT: 0, stride: 1, scale: 1 });
  it("winds back, then swings forward past the body, then comes to rest in front", () => {
    expect(throwPose(base, 0.55).armR).toBeLessThan(0);
    expect(throwPose(base, 0.7).armR).toBeGreaterThan(1.5);
    expect(throwPose(base, 1).armR).toBeGreaterThan(0.3);
  });
  it("only moves the right arm and the torso twist", () => {
    const p = throwPose(base, 0.7);
    expect(p.armL).toBe(base.armL);
    expect(p.legL).toBe(base.legL);
  });
});
