// The player's car: a two axle (bicycle) model with tire grip that peaks and then slides, load moving front and back under braking
// and throttle, a friction circle per axle, a handbrake that frees the rear, speed sensitive steering, and an automatic gearbox.
// Pure math in the car's own frame. Units: meters, seconds, newtons, radians. Heading 0 faces north (+z), positive turns clockwise.
import { CONFIG } from "../core/config";
import { climbPull } from "./slope";

const CP = CONFIG.carPhysics;

export interface CarState {
  heading: number; // radians, 0 north, clockwise positive
  vLong: number; // m/s along the nose, negative backing up
  vLat: number; // m/s sideways, positive to the right
  yawRate: number; // rad/s, positive turning right
  steer: number; // front wheel angle, rad, positive right
  gear: number; // 1 .. ratios.length, 0 reverse
  rpm: number;
  ax: number; // smoothed forward acceleration, m/s^2, for the load shift (and body pitch)
  ay: number; // smoothed sideways acceleration, m/s^2, for body roll
  slipF: number; // front and rear slip angles, rad
  slipR: number;
  skidF: number; // 0 to 1: how hard each axle is sliding or spinning, for marks, smoke and squeal
  skidR: number;
}

// throttle and brake 0 to 1, steer -1 left to 1 right, grip a surface multiplier, hill and camber gravity's pull forward and to the right (m/s^2)
export interface CarInput { throttle: number; brake: number; steer: number; handbrake: boolean; grip: number; hill?: number; camber?: number }

export function carAt(heading: number, speed = 0): CarState {
  return { heading, vLong: speed, vLat: 0, yawRate: 0, steer: 0, gear: 1, rpm: CP.idleRpm, ax: 0, ay: 0, slipF: 0, slipR: 0, skidF: 0, skidR: 0 };
}

/** Normalized tire force for a slip angle: rises smoothly to 1 at peakSlip, then falls toward slide. Odd in alpha. */
export function tireCurve(alpha: number): number {
  const x = Math.abs(alpha) / CP.peakSlip;
  const f = x <= 1 ? Math.sin(x * Math.PI / 2) : CP.slide + (1 - CP.slide) * Math.exp(-(x - 1) * CP.slideDecay);
  return Math.sign(alpha) * f;
}

/** Engine torque (N m) at an rpm: straight lines between the torque curve points. */
export function torqueAt(rpm: number): number {
  const c = CP.torqueCurve;
  if (rpm <= c[0]![0]) return c[0]![1];
  for (let i = 1; i < c.length; i++) {
    const [r1, t1] = c[i]!, [r0, t0] = c[i - 1]!;
    if (rpm <= r1) return t0 + (t1 - t0) * (rpm - r0) / (r1 - r0);
  }
  return c[c.length - 1]![1];
}

/** Engine rpm for a road speed in a gear (0 is reverse), never under idle. */
export function rpmFor(speed: number, gear: number): number {
  const ratio = gear === 0 ? CP.reverseRatio : CP.ratios[gear - 1]!;
  return Math.max(CP.idleRpm, Math.abs(speed) / CP.wheelRadius * ratio * CP.finalDrive * 60 / (2 * Math.PI));
}

/** Automatic gearbox: shift up near the top of the rev range, down when the revs sag. Reverse only from a stop. */
export function shift(gear: number, speed: number, throttle: number, reversing: boolean): number {
  if (reversing) return 0;
  let g = Math.max(1, gear);
  if (g < CP.ratios.length && rpmFor(speed, g) > CP.shiftUpRpm) g++;
  else if (g > 1 && rpmFor(speed, g) < (throttle > 0.5 ? CP.shiftDownRpmLoaded : CP.shiftDownRpm)) g--;
  return g;
}

/**
 * Widest front wheel angle at a speed: full lock parked, much less at speed so a keyboard tap does not flip the car, and never much
 * past the angle whose turn the tires can hold (grip is the surface multiplier).
 */
export function maxSteerAt(speed: number, grip = 1): number {
  const v = Math.abs(speed), byFalloff = CP.maxSteer / (1 + v / CP.steerFalloff);
  if (v < 1) return byFalloff;
  const byGrip = Math.atan((CP.cgToFront + CP.cgToRear) * CP.mu * CP.frontGrip * grip * 9.81 * CP.limitSteer / (v * v));
  return Math.min(byFalloff, byGrip);
}

/** How far behind the center of mass the middle of the car model sits (m). The model's axles are evenly spaced about its middle,
 * so drawing it here puts its wheels on the physics axles and the car visibly turns about its rear wheels. */
export const BODY_BACK = (CP.cgToRear - CP.cgToFront) / 2;

/** The middle of the car model for a center of mass at (x, z) facing yaw. */
export function bodyMiddle(x: number, z: number, yaw: number): { x: number; z: number } {
  return { x: x - Math.sin(yaw) * BODY_BACK, z: z - Math.cos(yaw) * BODY_BACK };
}

/** How much of the motion is tire physics (1) rather than rolling where the wheels point (0): none at a crawl, all by twice
 * lowSpeed. Backing up straight always rolls; with a loose rear the slide starts almost at once, or a donut could never start. */
function crawlBlend(speed: number, vLat: number, gear: number, loose: boolean): number {
  if (gear === 0 && Math.abs(vLat) < CP.lowSpeed) return 0;
  return loose ? Math.min(1, speed / CP.looseCrawl) : Math.min(1, Math.max(0, (speed - CP.lowSpeed) / CP.lowSpeed));
}

/** Drive force at the rear wheels (N) for throttle in a gear, including the limiter near top speed. */
function driveForce(s: CarState, throttle: number): number {
  if (throttle <= 0) return 0;
  const reverse = s.gear === 0, top = reverse ? CP.reverseSpeed : CP.maxSpeed, v = reverse ? -s.vLong : s.vLong;
  const limit = Math.min(1, Math.max(0, (top - v) / CP.limiterBand));
  const ratio = reverse ? CP.reverseRatio : CP.ratios[s.gear - 1]!;
  const f = torqueAt(s.rpm) * ratio * CP.finalDrive * CP.efficiency / CP.wheelRadius * throttle * limit;
  return reverse ? -f : f;
}

/**
 * One fixed step (split into CP.substeps). Returns the new state and the world velocity (x east, z north) to move the body by.
 * Below lowSpeed the tire model blends into simple rolling (no slip), where slip angles are meaningless.
 */
export function carStep(s0: CarState, input: CarInput, dt: number): { s: CarState; vx: number; vz: number } {
  let s = { ...s0 };
  const n = CP.substeps, h = dt / n, m = CP.mass, L = CP.cgToFront + CP.cgToRear, g = 9.81, mu = CP.mu * input.grip;
  for (let k = 0; k < n; k++) {
    const speed = Math.hypot(s.vLong, s.vLat);
    // Gear: reverse when braking at a crawl, drive again on throttle.
    const reversing = s.gear === 0 ? input.throttle === 0 : input.brake > 0 && s.vLong < CP.reverseBelow && input.throttle === 0;
    s.gear = shift(s.gear, s.vLong, input.throttle, reversing);
    s.rpm = rpmFor(s.vLong, s.gear);
    // In reverse the S key is the throttle and W the brake.
    const thr = s.gear === 0 ? input.brake : input.throttle, brk = s.gear === 0 ? input.throttle : input.brake;

    // Loose rear: only while the handbrake is held. Then the rear lets go, traction control is off, and the car may slide right
    // down to a crawl, which is what drifts and donuts need. Letting go of it puts the grip straight back.
    const loose = input.handbrake;

    // Steering eases toward the target, which narrows with speed; while sliding on grip it leans into the slide (countersteer
    // assist). With a loose rear the player is steering the slide, so full lock is allowed and the assist stays out of it.
    // At drift speeds the assist still helps catch a loose rear; at donut speeds it would only fight the player, so it fades out.
    const beta = s.vLong > CP.lowSpeed ? Math.atan2(s.vLat, s.vLong) : 0;
    const target = loose
      ? input.steer * CP.maxSteer / (1 + speed / CP.steerFalloff) + CP.countersteer * beta * Math.min(1, speed / CP.powerSlideSpeed)
      : input.steer * maxSteerAt(speed, input.grip) + CP.countersteer * beta;
    s.steer += Math.max(-CP.steerRate * h, Math.min(CP.steerRate * h, target - s.steer));

    // Load on each axle, moved back under acceleration and forward under braking.
    const shiftN = m * s.ax * CP.cgHeight / L;
    const fzF = Math.max(0, m * g * CP.cgToRear / L - shiftN), fzR = Math.max(0, m * g * CP.cgToFront / L + shiftN);

    // Forward forces: drive on the rear, brakes split front and rear, handbrake on the rear, rolling resistance and air.
    const dirSign = Math.sign(s.vLong) || 1;
    let fxR = driveForce(s, thr), fxF = 0;
    if (!loose) {
      const capTc = CP.tractionControl * mu * CP.rearGrip * Math.max(0, m * g * CP.cgToFront / L + shiftN);
      fxR = Math.max(-capTc, Math.min(capTc, fxR));
    }
    const hill = climbPull(input.hill ?? 0, thr > 0 ? (s.gear === 0 ? -1 : 1) : 0);
    if (thr === 0 && Math.abs(s.vLong) > CP.lowSpeed && s.vLong * hill <= 0) fxR -= dirSign * CP.engineBrake; // lifting off slows the car, but not down a hill
    if (brk > 0 && Math.abs(s.vLong) > 0.05) { fxF -= dirSign * CP.brakeForce * CP.brakeFront * brk; fxR -= dirSign * CP.brakeForce * (1 - CP.brakeFront) * brk; }
    if (input.handbrake && thr === 0 && Math.abs(s.vLong) > 0.05) fxR -= dirSign * CP.handbrakeForce;
    // Each axle can only push as hard as its grip allows; the rest is wheelspin or a locked wheel.
    const capF = mu * CP.frontGrip * fzF, capR = mu * CP.rearGrip * fzR;
    const spinR = Math.max(0, Math.abs(fxR) - capR) / Math.max(capR, 1), lockF = Math.max(0, Math.abs(fxF) - capF) / Math.max(capF, 1);
    fxF = Math.max(-capF, Math.min(capF, fxF));
    fxR = Math.max(-capR, Math.min(capR, fxR));
    const resist = -dirSign * (CP.rolling * m * g * Math.min(1, Math.abs(s.vLong)) + CP.aero * s.vLong * s.vLong);

    // Sideways tire forces from the slip angles, shrunk by whatever grip the forward force already uses (friction circle).
    const vl = Math.max(Math.abs(s.vLong), CP.lowSpeed);
    s.slipF = Math.atan2(s.vLat + CP.cgToFront * s.yawRate, vl) - s.steer * dirSign;
    s.slipR = Math.atan2(s.vLat - CP.cgToRear * s.yawRate, vl);
    const leftF = Math.sqrt(Math.max(0, 1 - (fxF / Math.max(capF, 1)) ** 2));
    const leftR = Math.max(loose ? CP.spinLateral : 0, Math.sqrt(Math.max(0, 1 - (fxR / Math.max(capR, 1)) ** 2))); // spinning tires still hold a little
    // Rear sideways grip: coasting on the handbrake it drops to handbrakeGrip; on the throttle too it holds donutGrip at a
    // standstill rising to powerSlideGrip at speed, so a donut keeps going while a drift at speed can still be steered.
    const powerGrip = CP.donutGrip + (CP.powerSlideGrip - CP.donutGrip) * Math.min(1, speed / CP.powerSlideSpeed);
    const rearGrip = !loose ? 1 : thr > 0 ? powerGrip : CP.handbrakeGrip;
    // Below crawl speed the turn follows the wheels (see below), so the side forces fade out with it: the slip angles there are
    // measured against a floor speed and would only drag the car.
    const k0 = crawlBlend(Math.hypot(s.vLong, s.vLat), s.vLat, s.gear, loose);
    const fyF = -capF * leftF * tireCurve(s.slipF) * k0, fyR = -capR * leftR * rearGrip * tireCurve(s.slipR) * k0;

    // Integrate in the turning frame of the car.
    const cs = Math.cos(s.steer), sn = Math.sin(s.steer);
    const ax = (fxF * cs - fyF * sn + fxR + resist) / m, ay = (fxF * sn + fyF * cs + fyR) / m;
    let yawAcc = (CP.cgToFront * (fxF * sn + fyF * cs) - CP.cgToRear * fyR) / CP.inertia;
    // Keyboard assist, the way arcade drivers do it (the held donut and drift is below). Stability: off the throttle or back on grip, a car more than stabilityFrom sideways is eased back toward the turn its wheels
    // ask for, so letting go of the handbrake straightens it instead of spinning it. Normal cornering never gets that far sideways.
    const slideAngle = Math.abs(Math.atan2(s.vLat, Math.max(Math.abs(s.vLong), 0.1)));
    if (!input.handbrake && speed > CP.lowSpeed && slideAngle > CP.stabilityFrom) {
      const rGrip = mu * g / speed, rKin = Math.max(-rGrip, Math.min(rGrip, s.vLong * Math.tan(s.steer) / L));
      yawAcc += CP.stability * (rKin - s.yawRate);
    }
    let vLong = s.vLong + (ax + hill + s.yawRate * s.vLat) * h;
    let vLat = s.vLat + (ay + (input.camber ?? 0) - s.yawRate * s.vLong) * h;
    let yawRate = s.yawRate + yawAcc * h;
    // Donut and drift hold, an arcade cheat that replaces the tires while Space and W are held: the car keeps the speed it came
    // in with (building up to donutSpeed from slower), its path turns at the donut rate the steer key asks for, and the body
    // swings out to donutSlip sideways. So a held donut or drift goes round and round at the same speed forever.
    const held = loose && thr > 0 && s.gear !== 0;
    if (held) {
      const before = Math.hypot(s.vLong, s.vLat);
      const keep = before >= CP.donutSpeed ? before : Math.min(CP.donutSpeed, before + CP.donutAccel * h);
      const pathRate = input.steer * Math.min(CP.donutYaw, CP.driftLatG * g / Math.max(keep, 0.1));
      const beta = before > 0.1 ? Math.atan2(s.vLat, s.vLong) : 0; // a right turn swings the tail left: velocity left of the nose
      const betaNext = beta + (-input.steer * CP.donutSlip - beta) * Math.min(1, h * CP.donutSettle);
      vLong = keep * Math.cos(betaNext); vLat = keep * Math.sin(betaNext);
      yawRate = pathRate - (betaNext - beta) / h; // path direction is heading plus slip angle
      s.rpm = Math.max(s.rpm, Math.min(CP.shiftUpRpm - CP.donutRevsBelow, rpmFor(keep * CP.donutRevs, s.gear))); // the rear wheels spin faster than the car moves
    }
    if (brk > 0 && Math.sign(vLong) !== Math.sign(s.vLong) && s.vLong !== 0) vLong = 0; // brakes stop the car, they do not back it up
    if (input.handbrake && thr === 0 && Math.abs(vLong) < CONFIG.hills.holdSpeed) vLong = 0; // and the handbrake holds it on a hill
    if (input.handbrake && thr === 0 && Math.sign(vLong) !== Math.sign(s.vLong) && s.vLong !== 0) vLong = 0;
    if (thr === 0 && brk === 0 && hill === 0 && Math.hypot(vLong, vLat) < 0.05) vLong = 0; // rolling resistance settles a crawl to a stop

    // At a crawl, roll like a toy: no sideways slip, the turn follows the wheels. Not with a loose rear, or a donut could never start.
    // Total speed, not forward speed: a car spinning through sideways has no forward speed for a moment but is far from a crawl.
    const k = crawlBlend(Math.hypot(vLong, vLat), vLat, s.gear, loose);
    if (k < 1 && !held) {
      const kin = vLong * Math.tan(s.steer) / L;
      yawRate = k * yawRate + (1 - k) * kin;
      vLat = k * vLat + (1 - k) * kin * CP.cgToRear; // the rear axle rolls straight and the nose swings round it
    }
    s.ax += (ax - s.ax) * Math.min(1, h * CP.accelFilter);
    s.ay += (ay - s.ay) * Math.min(1, h * CP.accelFilter);
    s.vLong = vLong; s.vLat = vLat; s.yawRate = yawRate;
    s.heading += yawRate * h;
    const slide = (a: number) => Math.min(1, Math.max(0, (Math.abs(a) - CP.peakSlip * CP.skidFrom) / CP.peakSlip));
    const moving = Math.min(1, Math.hypot(vLong, vLat) / CP.skidMinSpeed);
    s.skidF = Math.min(1, Math.max(slide(s.slipF), lockF)) * moving;
    s.skidR = Math.min(1, Math.max(slide(s.slipR), spinR)) * moving; // a real slide or wheelspin, not just the handbrake key
  }
  const f = { x: Math.sin(s.heading), z: Math.cos(s.heading) }, r = { x: Math.cos(s.heading), z: -Math.sin(s.heading) };
  return { s, vx: f.x * s.vLong + r.x * s.vLat, vz: f.z * s.vLong + r.z * s.vLat };
}

/** One step with the wheels off the ground: the car keeps its path, turns only as it was spinning (the steer keys add a little),
 * and no tire, brake or engine force acts. It lands pointing wherever it has turned to, and the tires sort that out. */
export function carAir(s0: CarState, steer: number, dt: number): { s: CarState; vx: number; vz: number } {
  const A = CONFIG.airtime, h0 = s0.heading;
  const vx = Math.sin(h0) * s0.vLong + Math.cos(h0) * s0.vLat, vz = Math.cos(h0) * s0.vLong - Math.sin(h0) * s0.vLat;
  const yawRate = Math.max(-A.airYawMax, Math.min(A.airYawMax, s0.yawRate * Math.exp(-A.airYawDamp * dt) + steer * A.airSteer * dt));
  const heading = h0 + yawRate * dt, sn = Math.sin(heading), cs = Math.cos(heading);
  return { s: { ...s0, heading, yawRate, vLong: vx * sn + vz * cs, vLat: vx * cs - vz * sn, ax: 0, ay: 0, slipF: 0, slipR: 0, skidF: 0, skidR: 0 }, vx, vz };
}

/** After a collision: the body only got as far as (vx, vz) in world terms. Keep that, minus a scrape, as the car's new velocity. */
export function carAfterHit(s: CarState, vx: number, vz: number): CarState {
  const f = { x: Math.sin(s.heading), z: Math.cos(s.heading) }, r = { x: Math.cos(s.heading), z: -Math.sin(s.heading) };
  const k = 1 - CP.scrapeLoss;
  return { ...s, vLong: (vx * f.x + vz * f.z) * k, vLat: (vx * r.x + vz * r.z) * k, yawRate: s.yawRate * CP.hitYawKeep };
}

/** Chassis pitch (nose up on throttle) and roll (lean out of turns) from smoothed accelerations. */
export function carBodyAngles(ax: number, ay: number): { pitch: number; roll: number } {
  const clamp = (v: number, m: number): number => Math.max(-m, Math.min(m, v));
  return {
    pitch: clamp(-ax * CP.bodyPitchPerAcc, CP.maxBodyPitch),
    roll: clamp(ay * CP.bodyRollPerAcc, CP.maxBodyRoll),
  };
}

/** Chase camera target yaw: swings toward the slide direction in a drift and looks slightly into turns. */
export function carChaseYaw(heading: number, vLong: number, vLat: number, yawRate: number): number {
  const slip = vLong > CP.lowSpeed ? Math.atan2(vLat, Math.max(vLong, 2)) : 0;
  return heading + slip * CP.chaseDriftShare + yawRate * CP.chaseTurnAhead;
}
