import { CONFIG } from "../core/config";

const A = CONFIG.avatar;
const S = CONFIG.student;
const TAU = Math.PI * 2;
const clamp01 = (x: number): number => Math.min(Math.max(x, 0), 1);

export type RideKind = "scooter" | "bike";

export interface AvatarState {
  mode: "walk" | "hang" | "climb";
  speed: number; // horizontal speed, m/s
  grounded: boolean;
  vy: number;
  slide: boolean;
  ride: RideKind | null;
  phase: number; // gait phase, radians
  time: number; // seconds, for idle motion
  climbT: number; // 0..1 while climbing
}

/** Swing angles are positive forward (arms and legs), lean is positive forward, drop, shiftZ and hipX are meters.
 * Knee and elbow are flex angles (>= 0). Twist turns the shoulders, roll tips the trunk sideways. */
export interface AvatarPose {
  legL: number; legR: number; armL: number; armR: number; armOut: number; lean: number; drop: number; shiftZ: number;
  kneeL: number; kneeR: number; elbowL: number; elbowR: number; twist: number; roll: number; hipX: number;
}

/** Move every pose field a fraction k (0..1) of the way from cur to target. */
export function blendPose(cur: AvatarPose, target: AvatarPose, k: number): AvatarPose {
  const o = { ...target } as AvatarPose;
  for (const key of Object.keys(target) as (keyof AvatarPose)[]) o[key] = cur[key] + (target[key] - cur[key]) * k;
  return o;
}

/** Gait phase advances with distance travelled, so feet never skate. */
export const advancePhase = (phase: number, speed: number, dt: number): number => (phase + (speed * dt / A.strideM) * TAU) % TAU;

/** Smoothly turn yaw toward a target along the shortest arc. Exponential, frame rate independent. */
export function smoothYaw(cur: number, target: number, dt: number): number {
  const d = Math.atan2(Math.sin(target - cur), Math.cos(target - cur));
  return cur + d * (1 - Math.exp(-A.yawRate * dt));
}

/** Wheel rotation after rolling dist meters, wrapped to one turn. */
export const wheelSpin = (angle: number, dist: number, radius: number): number => (angle + dist / radius) % TAU;

export function avatarPose(s: AvatarState): AvatarPose {
  const p: AvatarPose = { legL: 0, legR: 0, armL: 0, armR: 0, armOut: 0, lean: 0, drop: 0, shiftZ: 0, kneeL: 0, kneeR: 0, elbowL: A.elbowRest, elbowR: A.elbowRest, twist: 0, roll: 0, hipX: 0 };
  if (s.mode === "hang") {
    const sway = Math.sin(s.time * 2) * A.hangSway;
    return { ...p, armL: A.hangArm, armR: A.hangArm, legL: sway, legR: -sway, kneeL: 0.2 + sway, kneeR: 0.2 - sway, elbowL: 0.1, elbowR: 0.1 };
  }
  if (s.mode === "climb") {
    const w = Math.sin(s.climbT * 2 * TAU);
    return { ...p, armL: A.climbArm + A.climbSwing * w, armR: A.climbArm - A.climbSwing * w, legL: A.climbSwing * w, legR: -A.climbSwing * w, lean: 0.3 * s.climbT,
      kneeL: 0.7 + 0.5 * w, kneeR: 0.7 - 0.5 * w, elbowL: 0.6 - 0.4 * w, elbowR: 0.6 + 0.4 * w };
  }
  if (s.ride) {
    const r = A.ride[s.ride], w = Math.sin(s.phase) * r.pedal;
    return { ...p, legL: r.legL + w, legR: r.legR - w, armL: r.arm, armR: r.arm, lean: r.lean, drop: r.drop, shiftZ: r.shiftZ,
      kneeL: r.knee + w * r.kneePedal, kneeR: r.knee - w * r.kneePedal, elbowL: r.elbow, elbowR: r.elbow };
  }
  if (s.slide) return { ...p, legL: A.slideLeg, legR: A.slideLeg, armL: A.slideArm, armR: A.slideArm, lean: A.slideLean, drop: -A.slideDrop, kneeL: 0.2, kneeR: 0.2, elbowL: 0.4, elbowR: 0.4 };
  if (!s.grounded) {
    const up = Math.min(Math.max(s.vy / A.vyRef, -1), 1); // +1 rising fast, -1 falling fast
    const arm = A.airArm + A.airArmRise * up;
    return { ...p, legL: A.airLeg, legR: -A.airLeg * 0.4, armL: arm, armR: arm, armOut: A.airArmOut, lean: 0.1, kneeL: 0.9, kneeR: 0.8, elbowL: 0.5, elbowR: 0.5 };
  }
  const move = clamp01(s.speed / S.walk), runT = clamp01((s.speed - S.walk) / (S.sprint - S.walk));
  const amp = (A.walkSwing + (A.runSwing - A.walkSwing) * runT) * move;
  const sw = Math.sin(s.phase) * amp, c = Math.cos(s.phase);
  // A leg bends most as it swings forward under the body (cos > 0) and straightens before heel strike.
  const knee = (cs: number): number => move * (A.kneeStance + (A.kneeWalk + (A.kneeRun - A.kneeWalk) * runT) * Math.max(0, cs) ** 2);
  const elbow = (arm: number): number => A.elbowRest + move * (A.elbowWalk + (A.elbowRun - A.elbowWalk) * runT) + A.elbowSwing * Math.max(0, arm) * move;
  const armL = -sw * A.armScale, armR = sw * A.armScale;
  return {
    ...p,
    legL: sw, legR: -sw, armL, armR,
    kneeL: knee(c), kneeR: knee(-c), elbowL: elbow(armL), elbowR: elbow(armR),
    twist: -sw * A.twist, // shoulders counter-rotate against the hips
    roll: c * A.roll * move + Math.sin(s.time * TAU * A.idleHz) * A.idleRoll * (1 - move),
    hipX: c * A.hipShift * move,
    lean: A.leanRun * clamp01(s.speed / S.sprint),
    // Feet spread twice per cycle, which lowers the hips; at rest the chest breathes instead.
    drop: A.stepBob * move * (Math.cos(2 * s.phase) - 1) / 2 + A.breathAmp * (1 - move) * Math.sin(s.time * TAU * A.breathHz),
  };
}
