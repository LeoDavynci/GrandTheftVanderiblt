import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { capSpeed, chargeJumpHeight, glideVelocity, wallKickVelocity, wallRunVy } from "../../src/player/funMoves";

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
});
