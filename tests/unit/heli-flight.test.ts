import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { aboardAny, HELI_COUNT, heliIndex, padHeli } from "../../src/net/heli";
import { parseHeliBoard, parseHeliLeave, parseServerMsg } from "../../src/net/protocol";
import { bodyVelocity, heliTilt, liftShare, spool, steerHeading } from "../../src/vehicles/heliFlight";

const H = CONFIG.helicopter, F = H.flight, still = { forward: 0, right: 0 };

describe("helicopter handling", () => {
  it("turns right on D, left on A, and slower at full speed", () => {
    let slow = { heading: 0, yawRate: 0 }, fast = { heading: 0, yawRate: 0 }, left = { heading: 0, yawRate: 0 };
    for (let i = 0; i < 120; i++) {
      slow = steerHeading(slow.heading, slow.yawRate, 1, 0, H.maxSpeed, 1 / 60);
      fast = steerHeading(fast.heading, fast.yawRate, 1, H.maxSpeed, H.maxSpeed, 1 / 60);
      left = steerHeading(left.heading, left.yawRate, -1, 0, H.maxSpeed, 1 / 60);
    }
    expect(slow.heading).toBeGreaterThan(fast.heading);
    expect(fast.heading).toBeGreaterThan(0);
    expect(left.heading).toBeCloseTo(-slow.heading);
    expect(slow.yawRate).toBeCloseTo(F.turnRate, 1);
  });

  it("reads speed along the nose and to its right", () => {
    expect(bodyVelocity(0, 10, 0).forward).toBeCloseTo(10); // north, facing north
    expect(bodyVelocity(10, 0, 0).right).toBeCloseTo(10); // east is to the right of north
    expect(bodyVelocity(10, 0, Math.PI / 2).forward).toBeCloseTo(10);
  });

  it("noses down flying forward, up flying backward or braking, and banks into a right turn", () => {
    const fwd = heliTilt({ forward: 30, right: 0 }, still, 0, H.maxSpeed, H.accel);
    const back = heliTilt({ forward: -10, right: 0 }, still, 0, H.maxSpeed, H.accel);
    const brake = heliTilt({ forward: 20, right: 0 }, { forward: -H.accel, right: 0 }, 0, H.maxSpeed, H.accel);
    const turn = heliTilt({ forward: 30, right: 0 }, { forward: 0, right: 8 }, 0.5, H.maxSpeed, H.accel);
    expect(fwd.pitch).toBeGreaterThan(5 * Math.PI / 180);
    expect(back.pitch).toBeLessThan(0);
    expect(brake.pitch).toBeLessThan(fwd.pitch);
    expect(turn.bank).toBeGreaterThan(10 * Math.PI / 180);
    expect(heliTilt({ forward: 500, right: -500 }, { forward: 99, right: -99 }, -5, H.maxSpeed, H.accel)).toEqual({ pitch: F.maxPitchDeg * Math.PI / 180, bank: -F.maxBankDeg * Math.PI / 180 });
    expect(heliTilt(still, still, 0, H.maxSpeed, H.accel)).toEqual({ pitch: 0, bank: 0 });
  });

  it("spins the rotor up before it lifts and winds it down to a stop on the ground", () => {
    let r = 0;
    for (let t = 0; t < F.spinUpSec * F.liftAt * 0.9; t += 0.05) r = spool(r, true, 0.05);
    expect(liftShare(r)).toBe(0);
    for (let t = 0; t < F.spinUpSec; t += 0.05) r = spool(r, true, 0.05);
    expect(r).toBe(1);
    expect(liftShare(r)).toBe(1);
    r = spool(r, false, F.spinDownSec / 2);
    expect(r).toBeCloseTo(0.5);
    r = spool(r, false, F.spinDownSec);
    expect(r).toBe(0);
  });
});

describe("several helicopters on the wire", () => {
  it("has a pad for each helicopter the relay keeps", () => {
    expect(H.pads.length).toBe(HELI_COUNT);
  });

  it("reads the helicopter index, defaulting to the first for older clients and relays", () => {
    expect(heliIndex(undefined)).toBe(0);
    expect(heliIndex(2)).toBe(2);
    expect(heliIndex(HELI_COUNT)).toBeNull();
    expect(heliIndex(1.5)).toBeNull();
    expect(parseHeliBoard(JSON.stringify({ t: "hboard" }))).toEqual({ h: 0 });
    expect(parseHeliBoard(JSON.stringify({ t: "hboard", h: 1 }))).toEqual({ h: 1 });
    expect(parseHeliBoard(JSON.stringify({ t: "hboard", h: 9 }))).toBeNull();
    expect(parseHeliLeave(JSON.stringify({ t: "hleave", h: 2, grounded: true, at: null }))).toEqual({ h: 2, grounded: true, at: null });
    const state = padHeli();
    expect(parseServerMsg(JSON.stringify({ t: "heli", state, take: 0 }))).toEqual({ t: "heli", state, take: 0 });
    expect(parseServerMsg(JSON.stringify({ t: "heli", h: 2, state, take: 0 }))).toEqual({ t: "heli", h: 2, state, take: 0 });
  });

  it("finds which helicopter someone is in", () => {
    const all = [padHeli(), { ...padHeli(), phase: "flying" as const, pilot: 4, riders: [7] }, padHeli()];
    expect(aboardAny(all, 7)).toBe(1);
    expect(aboardAny(all, 3)).toBe(-1);
  });
});
