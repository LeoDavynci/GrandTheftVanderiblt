import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { capSpeed, chargeJumpHeight, glideVelocity, ropeConstrain, swingAnchorOk, swingPivot, swingRelease, swingRopeLen, swingStep, type V3, wallKickVelocity, wallRunVy } from "../../src/player/funMoves";

const FM = CONFIG.funMode;

describe("funMoves", () => {
  it("charge jump lerps and clamps", () => {
    expect(chargeJumpHeight(0)).toBe(FM.charge.minHeight);
    expect(chargeJumpHeight(-1)).toBe(FM.charge.minHeight);
    expect(chargeJumpHeight(FM.charge.maxHoldSec)).toBe(FM.charge.maxHeight);
    expect(chargeJumpHeight(99)).toBe(FM.charge.maxHeight);
    expect(chargeJumpHeight(FM.charge.maxHoldSec / 2)).toBeCloseTo((FM.charge.minHeight + FM.charge.maxHeight) / 2);
  });
  it("wall run gravity is scaled down", () => {
    expect(wallRunVy(0, 1)).toBeCloseTo(-CONFIG.student.gravity * FM.wallRun.gravityScale);
    expect(wallRunVy(0, 1)).toBeGreaterThan(-CONFIG.student.gravity);
  });
  it("glide clamps sink and steers toward yaw", () => {
    const g = glideVelocity(0, -30, 0, 0, 0.1);
    expect(g.vy).toBe(-FM.glider.sinkSpeed);
    expect(g.vz).toBeCloseTo(FM.glider.turnAccel * 0.1);
    expect(g.vx).toBe(0);
    const east = glideVelocity(0, 0, 0, Math.PI / 2, 100);
    expect(east.vx).toBeCloseTo(FM.glider.forwardSpeed);
    expect(east.vz).toBeCloseTo(0);
    expect(glideVelocity(0, 0, 0, 0, 0.01).vy).toBeCloseTo(-CONFIG.student.gravity * 0.01); // not yet at the clamp
  });
  it("caps speed keeping direction, leaves slower speeds alone", () => {
    const c = capSpeed(30, 40, 10);
    expect(Math.hypot(c.vx, c.vz)).toBeCloseTo(10);
    expect(c.vx / c.vz).toBeCloseTo(0.75);
    expect(capSpeed(3, 4, 10)).toEqual({ vx: 3, vz: 4 });
  });
  it("wall kick pushes along the normal and up", () => {
    const k = wallKickVelocity(0, -2);
    expect(k.vz).toBeCloseTo(-FM.wallRun.kickSpeed);
    expect(k.vx).toBeCloseTo(0);
    expect(k.vy).toBe(FM.wallRun.kickUp);
  });
  it("rope keeps the point within length, drops outward radial velocity, keeps tangential", () => {
    const a = { x: 0, y: 10, z: 0 };
    const r = ropeConstrain({ x: 0, y: 0, z: 0 }, { x: 3, y: -4, z: 0 }, a, 8);
    expect(Math.hypot(r.p.x - a.x, r.p.y - a.y, r.p.z - a.z)).toBeCloseTo(8);
    expect(r.v.y).toBeCloseTo(0); // straight below the anchor, down is outward
    expect(r.v.x).toBeCloseTo(3);
    const slackIn = ropeConstrain({ x: 0, y: 0, z: 0 }, { x: 0, y: 5, z: 0 }, a, 8); // moving inward is kept
    expect(slackIn.v.y).toBe(5);
    const inside = { x: 1, y: 5, z: 1 }, v = { x: 1, y: -9, z: 2 };
    expect(ropeConstrain(inside, v, a, 8)).toEqual({ p: inside, v });
  });
  it("keeps the reel's upward pull when releasing a taut web", () => {
    const anchor = { x: 0, y: 10, z: 0 };
    const step = swingStep({ x: 0, y: 0, z: 0 }, { x: 4, y: 0, z: 0 }, anchor, 10, 6, { x: 0, z: 0 }, 1 / 60);
    const release = swingRelease(step.v);
    expect(release.y).toBeGreaterThanOrEqual(FM.swing.reelSpeed);
    expect(release.x).toBeGreaterThan(0);
  });
  it("softens a late release while preserving forward momentum", () => {
    const released = swingRelease({ x: 12, y: -18, z: 0 });
    expect(released.y).toBe(-FM.swing.releaseMaxDescent);
    expect(released.x).toBeCloseTo(12 * FM.swing.releaseBoost);
  });
  it("anchor filter rejects low, far, and floor-like hits", () => {
    const h = FM.swing.minAnchorHeightAboveFeet;
    expect(swingAnchorOk(h + 1, 0, 0, 10)).toBe(true);
    expect(swingAnchorOk(h - 0.5, 0, 0, 10)).toBe(false);
    expect(swingAnchorOk(h + 5, 0, 0.98, 10)).toBe(false);
    expect(swingAnchorOk(h + 5, 0, -0.98, 10)).toBe(false);
    expect(swingAnchorOk(h + 5, 0, 0.6, 10)).toBe(true); // pitched roof
    expect(swingAnchorOk(h + 5, 0, 0, FM.swing.range + 1)).toBe(false); // out of range from the player
  });
  it("pivot stands off the wall but never behind the player", () => {
    const hit = { x: 10, y: 12, z: 0 };
    expect(swingPivot(hit, -1, 0, { x: 0, y: 1, z: 0 }).x).toBeCloseTo(10 - FM.swing.standoff);
    const near = swingPivot(hit, -1, 0, { x: 8, y: 1, z: 0 }); // 2 m from a head-on wall
    expect(near.x).toBeGreaterThan(8);
    expect(near.x).toBeLessThanOrEqual(10);
    expect(near.y).toBe(12);
  });
  it("swing step never exceeds the rope or the speed cap", () => {
    const a = { x: 0, y: 12, z: 10 };
    let p: V3 = { x: 0, y: 1, z: 0 }, v: V3 = { x: 0, y: 3, z: 5.5 }, len = 15;
    const target = swingRopeLen(a.y, 1, len);
    expect(target).toBeCloseTo(11 - FM.swing.lowClear);
    for (let i = 0; i < 300; i++) {
      ({ p, v, len } = swingStep(p, v, a, len, target, { x: 0, z: 1 }, 1 / 60));
      expect(Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z)).toBeLessThanOrEqual(len + 1e-6);
      expect(Math.hypot(v.x, v.y, v.z)).toBeLessThanOrEqual(FM.swing.maxSpeed + 1e-6);
    }
  });
  it("run, jump, swing off a 4 story building beside the path and release covers 30+ m", () => {
    // Sprint jump north from the origin past a building whose west wall is the plane x=X, roof H, from z=-5 to z=45.
    // The crosshair is on that wall 16 m ahead, 11 m up. Search release times for the best ground landing.
    const X = 5, H = 14, dt = 1 / 60, g = CONFIG.student.gravity, R = 0.35;
    const jumpV = Math.sqrt(2 * g * CONFIG.student.jumpHeight), attachT = 0.25;
    const p0 = { x: 0, y: jumpV * attachT - g * attachT * attachT / 2, z: CONFIG.student.sprint * attachT };
    const a = swingPivot({ x: X, y: 11, z: p0.z + 16 }, -1, 0, p0);
    expect(a.y - p0.y).toBeGreaterThanOrEqual(FM.swing.minAnchorHeightAboveFeet);
    const hit = (p: V3): boolean => p.y <= 0 || (p.x >= X - R && p.z > -5 && p.z < 45 && p.y < H);
    const dist0 = Math.hypot(a.x - p0.x, a.y - p0.y, a.z - p0.z), target = swingRopeLen(a.y, p0.y, dist0);
    let best = 0;
    for (let hold = 1; hold < 400; hold++) {
      let p: V3 = { ...p0 }, v: V3 = { x: 0, y: jumpV - g * attachT, z: CONFIG.student.sprint }, len = dist0, ok = true;
      for (let i = 0; i < hold && ok; i++) { ({ p, v, len } = swingStep(p, v, a, len, target, { x: 0, z: 1 }, dt)); ok = !hit(p); }
      if (!ok) break;
      v = swingRelease(v);
      for (let i = 0; i < 2000 && !hit(p); i++) { v.y -= g * dt; p = { x: p.x + v.x * dt, y: p.y + v.y * dt, z: p.z + v.z * dt }; }
      if (p.y <= 0) best = Math.max(best, Math.hypot(p.x, p.z));
    }
    expect(best).toBeGreaterThanOrEqual(30);
  });
});
