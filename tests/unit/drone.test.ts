import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { droneLean, stepDrone } from "../../src/systems/drone";
import { droneReadout, staticLevel } from "../../src/ui/droneHud";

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

describe("droneReadout", () => {
  it("converts speed to km/h, weakens the signal with distance and drains the battery", () => {
    const near = droneReadout({ vx: 3, vy: 1, vz: 4 }, 30, 0, 0), far = droneReadout({ vx: 0, vy: 0, vz: 0 }, 30, D.range, D.batterySec);
    expect(near.gs).toBeCloseTo(18);
    expect(near.vs).toBe(1);
    expect(far.rssi).toBeLessThan(near.rssi);
    expect(near.battery).toBe(100);
    expect(far.battery).toBe(1);
    expect(droneReadout({ vx: 0, vy: 0, vz: 0 }, 0, 0, 62.5).clock).toBe("01:02:15");
  });
});

describe("staticLevel", () => {
  it("is clean until staticStart and rises to full at the range limit", () => {
    expect(staticLevel(D.staticStart - 1)).toBe(0);
    expect(staticLevel(D.staticStart + (D.range - D.staticStart) / 2)).toBeGreaterThan(0.3);
    expect(staticLevel(D.staticStart + 10)).toBeLessThan(staticLevel(D.range - 10));
    expect(staticLevel(D.range)).toBe(1);
  });
});

describe("droneLean", () => {
  it("leans forward flying where it points, right flying to its right, and on both axes for diagonals", () => {
    const f = droneLean(0, D.maxSpeed, 0), r = droneLean(D.maxSpeed, 0, 0), d = droneLean(D.maxSpeed * 0.7, D.maxSpeed * 0.7, 0);
    expect(f.forward).toBeCloseTo(1); expect(f.right).toBeCloseTo(0);
    expect(r.right).toBeCloseTo(1); expect(r.forward).toBeCloseTo(0);
    expect(d.forward).toBeGreaterThan(0.6); expect(d.right).toBeGreaterThan(0.6);
    expect(droneLean(D.maxSpeed, 0, Math.PI / 2).forward).toBeCloseTo(1); // yawed east, flying east is forward
    expect(droneLean(0, 99 * D.maxSpeed, 0).forward).toBe(1); // clamped
  });
});
