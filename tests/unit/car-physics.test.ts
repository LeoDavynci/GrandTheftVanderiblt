import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { carAfterHit, carAt, carBodyAngles, carChaseYaw, type CarInput, type CarState, carStep, maxSteerAt, rpmFor, shift, tireCurve, torqueAt } from "../../src/vehicles/carPhysics";

const CP = CONFIG.carPhysics;
const DT = 1 / 120;
const MPH60 = 26.82;
const none: CarInput = { throttle: 0, brake: 0, steer: 0, handbrake: false, grip: 1 };

/** Drive for sec seconds with input, tracking position; stop early when until() says so. */
function drive(s: CarState, input: Partial<CarInput>, sec: number, until?: (s: CarState) => boolean) {
  let x = 0, z = 0, t = 0, maxSlip = 0;
  for (; t < sec; t += DT) {
    const r = carStep(s, { ...none, ...input }, DT);
    s = r.s; x += r.vx * DT; z += r.vz * DT;
    maxSlip = Math.max(maxSlip, Math.abs(Math.atan2(s.vLat, Math.max(Math.abs(s.vLong), 0.1))));
    if (until?.(s)) break;
  }
  return { s, x, z, t, maxSlip };
}

describe("tire and engine curves", () => {
  it("tire force peaks at the peak slip angle, then falls to a slide", () => {
    expect(tireCurve(0)).toBe(0);
    expect(tireCurve(CP.peakSlip)).toBeCloseTo(1, 9);
    expect(tireCurve(-CP.peakSlip)).toBeCloseTo(-1, 9);
    expect(tireCurve(CP.peakSlip * 0.5)).toBeLessThan(1);
    expect(tireCurve(1)).toBeLessThan(0.9);
    expect(tireCurve(1)).toBeGreaterThan(CP.slide);
  });

  it("torque follows the curve and rpm follows the gear", () => {
    const c = CP.torqueCurve;
    expect(torqueAt(c[2]![0])).toBe(c[2]![1]);
    expect(torqueAt((c[1]![0] + c[2]![0]) / 2)).toBeCloseTo((c[1]![1] + c[2]![1]) / 2, 6);
    expect(rpmFor(0, 1)).toBe(CP.idleRpm);
    expect(rpmFor(20, 1)).toBeGreaterThan(rpmFor(20, 3));
  });

  it("shifts up near the top of the revs and down when they sag", () => {
    expect(shift(1, 30, 1, false)).toBe(2);
    expect(shift(3, 5, 1, false)).toBe(2);
    expect(shift(2, 0, 0, true)).toBe(0);
  });

  it("steers less at speed", () => {
    expect(maxSteerAt(0)).toBe(CP.maxSteer);
    expect(maxSteerAt(40)).toBeLessThan(CP.maxSteer / 4);
    expect(maxSteerAt(20, CP.surface.snow)).toBeLessThan(maxSteerAt(20)); // and less again on snow
  });
});

describe("straight line", () => {
  it("does 0 to 60 mph in about 4.5 seconds", () => {
    const r = drive(carAt(0), { throttle: 1 }, 15, (s) => s.vLong >= MPH60);
    expect(r.t).toBeGreaterThan(3.5);
    expect(r.t).toBeLessThan(5.5);
    expect(r.x).toBeCloseTo(0, 6); // straight north
  });

  it("tops out at 90 mph", () => {
    const r = drive(carAt(0), { throttle: 1 }, 40);
    expect(r.s.vLong).toBeGreaterThan(CP.maxSpeed - 1);
    expect(r.s.vLong).toBeLessThanOrEqual(CP.maxSpeed + 0.01);
    expect(r.s.gear).toBeGreaterThanOrEqual(CP.ratios.length - 1); // top speed comes in fourth or fifth
  });

  it("stops from 60 mph in a sensible distance", () => {
    const r = drive(carAt(0, MPH60), { brake: 1 }, 10, (s) => s.vLong <= 0.01);
    expect(r.s.vLong).toBeLessThanOrEqual(0.01);
    expect(r.z).toBeGreaterThan(24);
    expect(r.z).toBeLessThan(55);
  });

  it("coasts down when you lift off", () => {
    const r = drive(carAt(0, 20), {}, 3);
    expect(r.s.vLong).toBeLessThan(18);
    expect(r.s.vLong).toBeGreaterThan(10);
  });

  it("backs up slowly on S from a stop, and steering backs the nose the other way", () => {
    const r = drive(carAt(0), { brake: 1, steer: 1 }, 4);
    expect(r.s.gear).toBe(0);
    expect(r.s.vLong).toBeLessThan(-2.5);
    expect(r.s.vLong).toBeGreaterThanOrEqual(-CP.reverseSpeed - 0.01);
    expect(r.s.heading).toBeLessThan(0); // backing with the wheel right swings the nose left
  });
});

describe("cornering", () => {
  it("turns right on D without sliding at a city pace", () => {
    const r = drive(carAt(0, 12), { throttle: 0.3, steer: 1 }, 3);
    expect(r.s.heading).toBeGreaterThan(1);
    expect(r.maxSlip).toBeLessThan(0.15);
  });

  it("holds the road at speed: a full lock at 30 m/s does not spin the car", () => {
    const r = drive(carAt(0, 30), { throttle: 0.5, steer: 1 }, 2);
    expect(r.maxSlip).toBeLessThan(0.3);
    expect(Math.abs(r.s.yawRate)).toBeLessThan(1.2);
  });

  it("slides on the handbrake: the tail steps out and the car rotates past its path", () => {
    const grip = drive(carAt(0, 18), { steer: 1 }, 1.2);
    const hb = drive(carAt(0, 18), { steer: 1, handbrake: true }, 1.2);
    expect(hb.maxSlip).toBeGreaterThan(0.35);
    expect(hb.maxSlip).toBeGreaterThan(grip.maxSlip * 2);
    expect(hb.s.heading).toBeGreaterThan(grip.s.heading);
    expect(hb.s.skidR).toBeGreaterThan(0.5);
  });

  it("can be caught: after a handbrake flick, countersteer and throttle straighten it", () => {
    let s = drive(carAt(0, 18), { steer: 1, handbrake: true }, 0.6).s;
    s = drive(s, { steer: -0.4, throttle: 0.5 }, 3).s;
    expect(Math.abs(Math.atan2(s.vLat, s.vLong))).toBeLessThan(0.1);
    expect(s.vLong).toBeGreaterThan(5);
  });

  it("does donuts only with Space, W and a steer key held, on a circle a few car lengths wide", () => {
    const donut = (input: Partial<CarInput>, start: number) => {
      let x = 0, z = 0, minX = 0, maxX = 0, minZ = 0, maxZ = 0, turned = 0, s = carAt(0, start);
      for (let t = 0; t < 6; t += DT) {
        const h0 = s.heading, r = carStep(s, { ...none, ...input }, DT);
        s = r.s; x += r.vx * DT; z += r.vz * DT;
        if (t < 3) { minX = maxX = x; minZ = maxZ = z; continue; } // measure the settled circle
        turned += s.heading - h0;
        minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
      }
      return { s, turns: turned / (2 * Math.PI), span: Math.max(maxX - minX, maxZ - minZ) };
    };
    for (const start of [0, 3]) {
      const d = donut({ throttle: 1, steer: 1, handbrake: true }, start);
      expect(Math.hypot(d.s.vLong, d.s.vLat)).toBeCloseTo(CP.donutSpeed, 3); // builds to donut speed and stays there
      expect(d.turns).toBeGreaterThan(0.6); // more than a turn every 5 s
      expect(d.span).toBeGreaterThan(3); // a circle you drive round, not a pivot
      expect(d.span).toBeLessThan(7); // but tight
      expect(Math.abs(Math.atan2(d.s.vLat, d.s.vLong))).toBeGreaterThan(0.25); // and sideways
      expect(d.s.skidR).toBeGreaterThan(0.6);
      expect(d.s.rpm).toBeGreaterThan(CP.shiftUpRpm / 2); // the wheels are spinning, so the revs are up
      expect(d.s.gear).toBe(1);
    }
    // Coming in faster it keeps that speed the whole time, on a wider circle.
    for (const start of [8, 15]) {
      const d = donut({ throttle: 1, steer: 1, handbrake: true }, start);
      expect(Math.hypot(d.s.vLong, d.s.vLat)).toBeCloseTo(start, 3);
      expect(Math.abs(Math.atan2(d.s.vLat, d.s.vLong))).toBeGreaterThan(0.6);
      expect(d.turns).toBeGreaterThan(0.3);
    }
    // W and a steer key alone just turn: no slide, no smoke.
    const turn = donut({ throttle: 1, steer: 1 }, 0);
    expect(turn.s.skidR).toBe(0);
    expect(turn.span).toBeGreaterThan(15);
  });

  it("holds a drift with Space, W and the lock, and letting go of Space catches it", () => {
    const flick = drive(carAt(0, 18), { steer: 1, handbrake: true }, 0.5).s;
    const held = drive(flick, { throttle: 1, steer: 1, handbrake: true }, 3).s;
    const angle = (s: CarState) => Math.abs(Math.atan2(s.vLat, s.vLong));
    expect(angle(held)).toBeGreaterThan(0.35); // still sideways after 3 s
    expect(Math.hypot(held.vLong, held.vLat)).toBeGreaterThan(10); // and still moving
    const caught = drive(held, { throttle: 1 }, 1.5).s;
    expect(angle(caught)).toBeLessThan(0.1);
    expect(caught.vLong).toBeGreaterThan(12);
  });

  it("straightens out instead of spinning when you let go of everything after a handbrake flick", () => {
    const flick = drive(carAt(0, 18), { steer: 1, handbrake: true }, 0.5).s;
    const after = drive(flick, {}, 1);
    expect(Math.abs(Math.atan2(after.s.vLat, after.s.vLong))).toBeLessThan(0.1);
    expect(after.s.vLong).toBeGreaterThan(6.5); // the tires scrub some speed as it straightens
  });

  it("leaves no skid when Space is pressed going straight, only once the car really slides", () => {
    expect(drive(carAt(0, 15), { handbrake: true }, 0.3).s.skidR).toBe(0); // locked up in a straight line: no sideways slide
    expect(drive(carAt(0, 15), { throttle: 1, handbrake: true }, 0.1).s.skidR).toBe(0); // pressed, not yet sliding
    expect(drive(carAt(0, 15), { throttle: 1, steer: 1, handbrake: true }, 1).s.skidR).toBeGreaterThan(0.5); // swung out
  });

  it("turns on the front wheels at low speed: the rear axle rolls straight and the nose swings round it", () => {
    const s = drive(carAt(0, 2), { throttle: 0.2, steer: 1 }, 2).s;
    expect(s.yawRate).toBeGreaterThan(0.3); // turning right
    const rearAxle = s.vLat - CP.cgToRear * s.yawRate, frontAxle = s.vLat + CP.cgToFront * s.yawRate;
    expect(Math.abs(rearAxle)).toBeLessThan(frontAxle / 10); // the back follows, barely moving sideways
    expect(frontAxle).toBeGreaterThan(0.5); // the front leads into the turn
    const back = drive(carAt(0), { brake: 1, steer: 1 }, 3).s; // backing up too, at full reverse speed
    expect(Math.abs(back.vLat - CP.cgToRear * back.yawRate)).toBeLessThan(0.15);
    expect(back.vLong).toBeLessThan(-CP.reverseSpeed * 0.8);
  });

  it("slides more on grass and snow", () => {
    const road = drive(carAt(0, 20), { steer: 1, throttle: 0.4 }, 1.5);
    const snow = drive(carAt(0, 20), { steer: 1, throttle: 0.4, grip: CP.surface.snow }, 1.5);
    expect(snow.maxSlip).toBeGreaterThan(road.maxSlip);
  });

  it("does not spin while parked", () => {
    const r = drive(carAt(0), { steer: 1 }, 2);
    expect(r.s.heading).toBe(0);
    expect(r.s.vLong).toBe(0);
  });

  it("is quiet driving straight and loud in a slide", () => {
    expect(drive(carAt(0, 20), { throttle: 0.5 }, 1).s.skidR).toBe(0);
    expect(drive(carAt(0, 20), { steer: 1, handbrake: true }, 0.8).s.skidR).toBeGreaterThan(0.5);
  });
});

describe("hits", () => {
  it("keeps the motion along a wall and loses the motion into it", () => {
    const s = { ...carAt(Math.PI / 4, 20), yawRate: 1 }; // heading north east
    const along = carAfterHit(s, 0, 20 * Math.SQRT1_2); // the wall stopped the east half
    expect(Math.hypot(along.vLong, along.vLat)).toBeCloseTo(20 * Math.SQRT1_2 * (1 - CP.scrapeLoss), 6);
    expect(along.yawRate).toBeCloseTo(CP.hitYawKeep, 9);
    const head = carAfterHit(s, 0, 0);
    expect(head.vLong).toBeCloseTo(0, 9);
  });

  it("tilts chassis pitch/roll from accelerations and swings chase camera toward a drift", () => {
    const accel = carBodyAngles(5, 8);
    expect(accel.pitch).toBeLessThan(0); // nose lifts under acceleration
    expect(accel.roll).toBeGreaterThan(0); // leans left turning right
    expect(carBodyAngles(50, 50).roll).toBe(CP.maxBodyRoll);
    const driftYaw = carChaseYaw(0, 12, -6, 0.5); // sliding left while nose faces north
    expect(driftYaw).toBeLessThan(0);
    expect(carChaseYaw(0, 0.2, 1, 0)).toBe(0);
  });
});
