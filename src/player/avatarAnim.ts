import { CONFIG } from "../core/config";

const A = CONFIG.avatar;
const S = CONFIG.student;
const TAU = Math.PI * 2;
const clamp01 = (x: number): number => Math.min(Math.max(x, 0), 1);
const smoothstep01 = (x: number): number => { const t = clamp01(x); return t * t * (3 - 2 * t); };

export type RideKind = "scooter" | "bike";

export interface AvatarState {
  mode: "walk" | "hang" | "climb";
  speed: number; // horizontal speed, m/s
  grounded: boolean;
  vy: number;
  slide: boolean;
  slideP?: number; // 0..1 through a slide; omitted holds the full slide pose (charge crouch)
  ride: RideKind | null;
  phase: number; // gait phase, radians
  time: number; // seconds, for idle motion
  climbT: number; // 0..1 while climbing
  glide?: boolean; // holding the glider overhead
  web?: "swing" | "squirrel" | null; // firing or swinging from a web
  webTilt?: 1 | -1; // lean direction while swinging, set by which side the anchor is on (the arm never changes)
  webHand?: 0 | 1; // 0 left, 1 right: the hand the web comes from
  webSpeed?: number; // 0..1 of the swing speed cap, banks the body harder
  zipT?: number; // seconds since the zip fired
  tumbleP?: number | null; // 0..1 through the landing roll, null when not rolling
}

/** Swing angles are positive forward (arms and legs), lean is positive forward, drop, shiftZ and hipX are meters.
 * Knee and elbow are flex angles (>= 0). Twist turns the shoulders, roll tips the trunk sideways. */
export interface AvatarPose {
  legL: number; legR: number; armL: number; armR: number; armOut: number; lean: number; drop: number; shiftZ: number;
  kneeL: number; kneeR: number; elbowL: number; elbowR: number; twist: number; roll: number; hipX: number;
  tilt: number; // whole-body roll about the hips, radians, positive tips the head toward the avatar's left
  tumble: number; // whole-body forward rotation about the hips, radians (not blended: the avatar applies it directly)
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
  const p: AvatarPose = { legL: 0, legR: 0, armL: 0, armR: 0, armOut: 0, lean: 0, drop: 0, shiftZ: 0, kneeL: 0, kneeR: 0, elbowL: A.elbowRest, elbowR: A.elbowRest, twist: 0, roll: 0, hipX: 0, tilt: 0, tumble: 0 };
  if (s.tumbleP != null) {
    const T = A.tumble, e = s.tumbleP * s.tumbleP * (3 - 2 * s.tumbleP); // eased so it starts and ends gently
    return { ...p, tumble: e * TAU, drop: T.drop, lean: T.lean, armL: T.arm, armR: T.arm, elbowL: T.elbow, elbowR: T.elbow, legL: T.leg, legR: T.leg, kneeL: T.knee, kneeR: T.knee };
  }
  if (s.glide) return { ...p, armL: 2.9, armR: 2.9, armOut: 0.12, elbowL: 0.1, elbowR: 0.1, lean: 0.15, legL: -0.15, legR: -0.1, kneeL: 0.2, kneeR: 0.35 };
  if (s.web === "squirrel") { // Superman: first the firing arm points at the web, then both arms stretch ahead
    const Q = A.squirrel, L = s.webHand === 0, shooting = (s.zipT ?? 1) < Q.shootSec;
    const armL = shooting && !L ? Q.trail : Q.reach, armR = shooting && L ? Q.trail : Q.reach;
    const out = shooting ? Q.trailOut : Q.armOut;
    return { ...p, lean: Q.lean, armL, armR, armOut: shooting ? (L ? -out : out) : Q.armOut, legL: Q.leg, legR: Q.leg * 1.05, kneeL: Q.knee, kneeR: Q.knee, elbowL: Q.elbow, elbowR: Q.elbow };
  }
  if (s.mode === "hang") {
    const sway = Math.sin(s.time * 2) * A.hangSway;
    return { ...p, armL: A.hangArm, armR: A.hangArm, legL: sway, legR: -sway, kneeL: 0.2 + sway, kneeR: 0.2 - sway, elbowL: 0.1, elbowR: 0.1 };
  }
  if (s.mode === "climb") {
    const w = Math.sin(s.climbT * 2 * TAU);
    return { ...p, armL: A.climbArm + A.climbSwing * w, armR: A.climbArm - A.climbSwing * w, legL: A.climbSwing * w, legR: -A.climbSwing * w, lean: 0.3 * s.climbT,
      kneeL: 0.7 + 0.5 * w, kneeR: 0.7 - 0.5 * w, elbowL: 0.6 - 0.4 * w, elbowR: 0.6 + 0.4 * w };
  }
  if (s.web) { // swinging: the anchor-side arm reaches up, legs stay straight together, the body banks away from the anchor
    const w = A.web.swing, L = s.webHand === 0;
    return { ...p, armL: L ? w.reach : w.other, armR: L ? w.other : w.reach, armOut: L ? w.out : -w.out, lean: w.lean, twist: L ? 0.25 : -0.25,
      legL: w.leg, legR: w.leg, kneeL: w.knee, kneeR: w.knee, elbowL: L ? 0.15 : 0.7, elbowR: L ? 0.7 : 0.15,
      tilt: (s.webTilt ?? (L ? 1 : -1)) * (w.tiltBase + w.tiltSpeed * (s.webSpeed ?? 0)) };
  }
  if (s.ride) {
    const r = A.ride[s.ride], w = Math.sin(s.phase) * r.pedal;
    return { ...p, legL: r.legL + w, legR: r.legR - w, armL: r.arm, armR: r.arm, lean: r.lean, drop: r.drop, shiftZ: r.shiftZ,
      kneeL: r.knee + w * r.kneePedal, kneeR: r.knee - w * r.kneePedal, elbowL: r.elbow, elbowR: r.elbow };
  }
  if (s.slide) { // drop in fast, glide, then stand back up; the trailing hand and a small bank keep it from looking like a frozen pose
    const q = s.slideP, e = q == null ? 1 : Math.min(smoothstep01(q / A.slideIn), smoothstep01((1 - q) / (1 - A.slideOut)));
    return { ...p, legL: A.slideLeg * e, legR: A.slideLeg * e * 0.85, armL: A.slideArm * e, armR: -A.slideArm * 0.5 * e, armOut: 0.3 * e, lean: A.slideLean * e, drop: -A.slideDrop * e,
      kneeL: 0.1 * e, kneeR: 0.4 * e, elbowL: 0.4, elbowR: 0.4, tilt: A.slideTilt * e };
  }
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
