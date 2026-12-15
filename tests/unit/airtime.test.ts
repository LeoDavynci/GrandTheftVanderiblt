import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { airAfter, airFall, airHop, airNew, flightPitch, landKeep, type AirState } from "../../src/vehicles/airtime";
import { rampContact, rampedHeight, rampHeight, type Ramp } from "../../src/vehicles/ramps";
import { carAir, carAt } from "../../src/vehicles/carPhysics";

const A = CONFIG.airtime, dt = 1 / 60;

/** Drive along +z at a steady speed over a ground profile. */
function drive(ground: (z: number) => number, speed: number, sec: number, countFrom = 0): { airSec: number; peak: number; landings: number } {
  let s: AirState = airNew(), y = ground(0), z = 0, airSec = 0, peak = 0, landings = 0;
  for (let t = 0; t < sec; t += dt) {
    s = airFall(s, dt);
    z += speed * dt;
    const want = y + s.vy * dt, floor = ground(z), contact = floor >= want, next = Math.max(want, floor);
    s = airAfter(s, contact, next - y, speed, dt);
    y = next;
    if (t < countFrom) continue;
    if (s.airborne) { airSec += dt; peak = Math.max(peak, y - ground(z)); }
    if (s.landed > 0) landings++;
  }
  return { airSec, peak, landings };
}

describe("airtime", () => {
  const ramp = (z: number): number => (z >= 20 && z <= 28 ? (z - 20) * 0.27 : 0); // 2.2 m up over 8 m, then a drop

  it("stays on flat ground and on a steady slope", () => {
    expect(drive(() => 0, 25, 4).airSec).toBe(0);
    expect(drive((z) => z * 0.15, 20, 4).airSec).toBe(0);
    expect(drive((z) => -z * 0.15, 20, 4, 1).airSec).toBe(0); // once it has taken up the slope it stays down
  });

  it("flies off a ramp, further the faster it goes, and lands once", () => {
    const fast = drive(ramp, 30, 6), slow = drive(ramp, 10, 6);
    expect(fast.airSec).toBeGreaterThan(1);
    expect(fast.peak).toBeGreaterThan(3);
    expect(fast.landings).toBe(1);
    expect(slow.airSec).toBeGreaterThan(0.3);
    expect(slow.airSec).toBeLessThan(fast.airSec);
  });

  it("crests a hill into the air only when fast enough", () => {
    const hill = (z: number): number => (z < 30 ? z * 0.18 : 5.4 - (z - 30) * 0.18);
    expect(drive(hill, 4, 12).airSec).toBeLessThan(0.2);
    expect(drive(hill, 28, 2).airSec).toBeGreaterThan(0.5);
  });

  it("does not turn a curb into a launch", () => {
    expect(drive((z) => (z > 20 ? 0.15 : 0), 25, 3).peak).toBeLessThan(0.5);
  });

  it("hops straight into the air", () => {
    const s = airHop(airNew(), 3);
    expect(s).toMatchObject({ airborne: true, vy: 3 });
  });

  it("noses up on the way up and down on the way down, within limits", () => {
    expect(flightPitch(5, 20)).toBeLessThan(0);
    expect(flightPitch(-5, 20)).toBeGreaterThan(0);
    expect(Math.abs(flightPitch(-30, 1))).toBe(A.maxPitch);
  });

  it("loses speed only on a hard landing", () => {
    expect(landKeep(A.softLanding)).toBe(1);
    expect(landKeep(15)).toBeLessThan(1);
    expect(landKeep(100)).toBe(1 - A.landLossMax);
  });

  it("keeps a car's path in the air however it turns", () => {
    let s = { ...carAt(0, 20), yawRate: 1 }, vx = 0, vz = 0;
    for (let t = 0; t < 1; t += dt) ({ s, vx, vz } = carAir(s, 0, dt));
    expect(vx).toBeCloseTo(0);
    expect(vz).toBeCloseTo(20);
    expect(s.heading).toBeGreaterThan(0.5);
    expect(s.vLat).toBeLessThan(0); // nose turned right of the path, so it lands sliding
  });
});

describe("stunt ramps", () => {
  const r: Ramp = { x: 10, z: 5, yaw: Math.PI / 2, length: 8, width: 4, height: 2 }; // runs east
  const flat = (): number => 1;

  it("keeps every ramp off campus, on the far side of West End Avenue", () => {
    const westEndZ = (x: number): number => -348 + (x + 858) * 0.6; // the avenue as a line; campus is south of it
    for (const q of CONFIG.ramps) expect(q.z, `ramp at ${q.x}, ${q.z}`).toBeGreaterThan(westEndZ(q.x) + 40);
  });

  it("rises along its yaw and nowhere else", () => {
    expect(rampHeight(r, 14, 5)).toBeCloseTo(1);
    expect(rampHeight(r, 18, 6.9)).toBeCloseTo(2);
    expect(rampHeight(r, 14, 7.5)).toBe(0);
    expect(rampHeight(r, 9, 5)).toBe(0);
    expect(rampHeight(r, 18.5, 5)).toBe(0);
    expect(rampedHeight(flat, [r])(14, 5)).toBeCloseTo(2);
  });

  it("lifts whoever drives up it and blocks the tall back face", () => {
    expect(rampContact([r], flat, 14, 5, 1.8, 1.8)).toEqual({ kind: "lift", y: 2 });
    expect(rampContact([r], flat, 17.9, 5, 1, 1)).toEqual({ kind: "block" });
    expect(rampContact([r], flat, 17.9, 5, 4, 4.2)).toEqual({ kind: "none" }); // passing over it
  });
});
