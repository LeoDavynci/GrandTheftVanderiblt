import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { stepDrone } from "../../src/systems/drone";

const D = CONFIG.drone;
const s0 = { x: 0, y: 10, z: 0, vx: 0, vy: 0, vz: 0 };
const none = { forward: 0, strafe: 0, up: 0, boost: false };

describe("stepDrone", () => {
  it("flies north at yaw 0 and caps speed", () => {
    let s = s0;
    for (let i = 0; i < 100; i++) s = stepDrone(s, 0, { ...none, forward: 1 }, 0.05, 0, { x: 0, z: 0 });
    expect(s.vz).toBeCloseTo(D.maxSpeed);
    expect(s.vx).toBeCloseTo(0);
  });
  it("clamps altitude to the ceiling and the floor", () => {
    let s = s0;
    for (let i = 0; i < 400; i++) s = stepDrone(s, 0, { ...none, up: 1 }, 0.1, 5, { x: 0, z: 0 });
    expect(s.y).toBe(5 + D.maxAltitude);
    for (let i = 0; i < 4000; i++) s = stepDrone(s, 0, { ...none, up: -1 }, 0.1, 5, { x: 0, z: 0 });
    expect(s.y).toBe(5 + D.minAltitude);
  });
  it("stays within range of the anchor", () => {
    let s = s0;
    for (let i = 0; i < 2000; i++) s = stepDrone(s, 0, { ...none, forward: 1, boost: true }, 0.1, 0, { x: 0, z: 0 });
    expect(Math.hypot(s.x, s.z)).toBeLessThanOrEqual(D.range + 1e-6);
  });
});
