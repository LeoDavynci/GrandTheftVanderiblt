import { CONFIG } from "../core/config";
import { avatarPose, type AvatarPose } from "./avatarAnim";

const K = CONFIG.avatar.knock;
const clamp01 = (x: number): number => Math.min(Math.max(x, 0), 1);
const smooth = (x: number): number => { const t = clamp01(x); return t * t * (3 - 2 * t); };

/** Pure: seconds a person of this pace (0 slowest walker and runner, 1 fastest) stays on the ground: the quick get up quickly. */
export const restFor = (pace: number): number => K.groundMaxSec * (1 - clamp01(pace));

/** Pure: seconds in the air for a move's launch. */
export const flightSec = (move: number): number => (2 * K.launch[move]!.up) / CONFIG.student.gravity;

/** Pure: world velocity of someone hit by a move from an attacker facing yaw: along the punch, or to the attacker's left for the slap. */
export function launch(move: number, yaw: number): { x: number; z: number } {
  const L = K.launch[move]!;
  return { x: Math.sin(yaw) * L.fwd - Math.cos(yaw) * L.left, z: Math.cos(yaw) * L.fwd + Math.sin(yaw) * L.left };
}

/** Pure: where a knockdown is t seconds in: height off the floor, share of the flight, share of the time on the ground, and over. */
export function knockAt(move: number, t: number, rest: number): { y: number; q: number; g: number; done: boolean } {
  const T = flightSec(move);
  return { y: t < T ? K.launch[move]!.up * t - CONFIG.student.gravity * t * t / 2 : 0, q: clamp01(t / T), g: rest > 0 ? clamp01((t - T) / rest) : t >= T ? 1 : 0, done: t >= T + rest };
}

const STAND = { mode: "walk", speed: 0, grounded: true, vy: 0, slide: false, ride: null, phase: 0, time: 0, climbT: 0 } as const;

/** Pure: a floppy ragdoll. Limbs flail in the air, bounce to rest on the back (the uppercut backflips on the way), then the person gets up. */
export function ragdollPose(move: number, t: number, rest: number): AvatarPose {
  const { q, g } = knockAt(move, t, rest), p = avatarPose(STAND);
  const up = smooth((1 - g) / K.rise), flop = g > 0 ? Math.exp(-g * K.settle) : smooth(q * 5);
  const w = (f: number, ph: number): number => Math.sin(t * f + ph) * flop * up; // unrelated waves so no two limbs move together
  const down = smooth(q) * up;
  return { ...p,
    tumble: -(Math.PI / 2) * down - (g > 0 ? 0 : K.launch[move]!.flips * 2 * Math.PI * smooth(q)), drop: p.drop - K.drop * down,
    armL: K.arm * down + 1.2 * w(17, 0), armR: K.arm * 0.7 * down + 1.2 * w(13, 2), armOut: p.armOut + 0.5 * down + 0.5 * w(11, 4),
    elbowL: p.elbowL + Math.abs(w(19, 1)), elbowR: p.elbowR + Math.abs(w(15, 3)),
    legL: K.leg * down + 0.7 * w(12, 5), legR: K.leg * 0.4 * down + 0.7 * w(14, 1), kneeL: 1.2 * Math.abs(w(10, 2)), kneeR: 1.2 * Math.abs(w(16, 0)),
    twist: 0.5 * w(9, 1), roll: 0.35 * w(8, 3), nod: 0.5 * w(18, 4), look: 0.6 * w(7, 2),
  };
}
