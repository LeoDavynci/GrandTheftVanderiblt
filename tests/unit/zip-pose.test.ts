import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { avatarPose, type AvatarState } from "../../src/player/avatarAnim";

const Z = CONFIG.avatar.zip;
const air: AvatarState = { mode: "walk", speed: 20, grounded: false, vy: 0, slide: false, ride: null, phase: 0, time: 0, climbT: 0 };
const fling = (t: number, extra: Partial<AvatarState> = {}) => avatarPose({ ...air, web: "squirrel", zipT: t, zipSec: 1, webHand: 1, ...extra });

describe("zip poses", () => {
  it("the catch leans toward the hit with both arms up the web, not standing upright", () => {
    const p = avatarPose({ ...air, web: "zip", zipAim: 0 });
    expect(p.pitch).toBeCloseTo(Z.catch.pitch);
    expect(p.armL).toBeCloseTo(p.armR);
    expect(p.armL + p.pitch).toBeCloseTo(Math.PI / 2); // level web: arms point level
    expect(avatarPose({ ...air, web: "zip", zipAim: 0.5 }).armL).toBeGreaterThan(p.armL);
  });
  it("the fling crouches, then flies flat in superman with the web arm ahead and the other spread, held past the planned flight", () => {
    const c = fling(0), f = fling(0.5), l = fling(3);
    expect(c.kneeL).toBeCloseTo(Z.crouch.knee);
    expect(f.pitch).toBeCloseTo(Z.fly.pitch);
    expect(f.armR).toBeCloseTo(Z.fly.lead); // right hand fired the web
    expect(f.armL).toBeCloseTo(Z.fly.free);
    expect(f.armOut).toBeCloseTo(Z.fly.freeOut); // left arm spread wide
    expect(f.armOut + f.outR).toBeCloseTo(Z.fly.leadOut);
    expect(f.legR).toBeCloseTo(Z.fly.tuck); // web-hand leg tucked
    expect(l).toEqual(f); // still superman after the flight time runs out, until the walker sees us land
    expect(fling(0.5, { webHand: 0 }).armL).toBeCloseTo(Z.fly.lead);
  });
  it("opening the glider mid zip or swing hangs us under the wing, not in superman with the wing in front", () => {
    const hang = avatarPose({ ...air, glide: true });
    for (const web of [{ web: "squirrel", zipT: 0.5, zipSec: 1, webHand: 1 }, { web: "squirrel" }, { web: "zip", zipAim: 0 }, { web: "swing", webHand: 1 }] as Partial<AvatarState>[]) {
      const p = avatarPose({ ...air, glide: true, ...web });
      expect(p.armL).toBeCloseTo(hang.armL);
      expect(p.armR).toBeCloseTo(hang.armR);
      expect(p.pitch).toBe(0); // upright under the wing, not pitched flat
      expect(p.armL).toBeGreaterThan(2.5); // both hands overhead
    }
  });
  it("a flip somersaults once through the middle of the fling", () => {
    expect(fling(Z.crouchTo - 0.01, { zipFlip: true }).tumble).toBe(0);
    const mid = fling((Z.crouchTo + Z.flipTo) / 2, { zipFlip: true }).tumble;
    expect(mid).toBeCloseTo(Math.PI);
    expect(fling(Z.flipTo + 0.01, { zipFlip: true }).tumble).toBe(0);
    expect(fling(0.5).tumble).toBe(0);
  });
  it("release flips go front, back, and to either side", () => {
    const at = (flip: 0 | 1 | 2 | 3) => avatarPose({ ...air, tumbleP: 0.5, flip });
    expect(at(0).tumble).toBeCloseTo(Math.PI);
    expect(at(1).tumble).toBeCloseTo(-Math.PI);
    expect(at(2).spin).toBeCloseTo(Math.PI);
    expect(at(3).spin).toBeCloseTo(-Math.PI);
    expect(at(2).tumble).toBe(0);
  });
  it("a fling without a flight time is the plain superman (a leap from a vehicle)", () => {
    expect(avatarPose({ ...air, web: "squirrel", zipT: 1 }).lean).toBeCloseTo(CONFIG.avatar.squirrel.lean);
  });
});
