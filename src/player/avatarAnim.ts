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

/** Swing angles are positive forward (arms and legs), lean is positive forward, drop and shiftZ are meters. */
export interface AvatarPose { legL: number; legR: number; armL: number; armR: number; armOut: number; lean: number; drop: number; shiftZ: number }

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
  const p: AvatarPose = { legL: 0, legR: 0, armL: 0, armR: 0, armOut: 0, lean: 0, drop: 0, shiftZ: 0 };
  if (s.mode === "hang") {
    const sway = Math.sin(s.time * 2) * A.hangSway;
    return { ...p, armL: A.hangArm, armR: A.hangArm, legL: sway, legR: -sway };
  }
  if (s.mode === "climb") {
    const w = Math.sin(s.climbT * 2 * TAU);
    return { ...p, armL: A.climbArm + A.climbSwing * w, armR: A.climbArm - A.climbSwing * w, legL: A.climbSwing * w, legR: -A.climbSwing * w, lean: 0.3 * s.climbT };
  }
  if (s.ride) {
    const r = A.ride[s.ride], w = Math.sin(s.phase) * r.pedal;
    return { ...p, legL: r.legL + w, legR: r.legR - w, armL: r.arm, armR: r.arm, lean: r.lean, drop: r.drop, shiftZ: r.shiftZ };
  }
  if (s.slide) return { ...p, legL: A.slideLeg, legR: A.slideLeg, armL: A.slideArm, armR: A.slideArm, lean: A.slideLean, drop: -A.slideDrop };
  if (!s.grounded) {
    const up = Math.min(Math.max(s.vy / A.vyRef, -1), 1); // +1 rising fast, -1 falling fast
    const arm = A.airArm + A.airArmRise * up;
    return { ...p, legL: A.airLeg, legR: -A.airLeg * 0.4, armL: arm, armR: arm, armOut: A.airArmOut, lean: 0.1 };
  }
  const move = clamp01(s.speed / S.walk);
  const amp = (A.walkSwing + (A.runSwing - A.walkSwing) * clamp01((s.speed - S.walk) / (S.sprint - S.walk))) * move;
  const sw = Math.sin(s.phase) * amp;
  return {
    ...p,
    legL: sw, legR: -sw, armL: -sw * A.armScale, armR: sw * A.armScale,
    lean: A.leanRun * clamp01(s.speed / S.sprint),
    // Feet spread twice per cycle, which lowers the hips; at rest the chest breathes instead.
    drop: A.stepBob * move * (Math.cos(2 * s.phase) - 1) / 2 + A.breathAmp * (1 - move) * Math.sin(s.time * TAU * A.breathHz),
  };
}
