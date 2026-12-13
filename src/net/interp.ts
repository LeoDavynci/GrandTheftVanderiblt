// Remote players are drawn a little in the past, blended between the two updates around that moment. No engine imports.
import type { NetPose } from "./protocol";

export interface Snap { t: number; pose: NetPose } // t: local arrival time in ms

const TAU = Math.PI * 2;
export const lerpYaw = (a: number, b: number, k: number): number => a + ((((b - a) % TAU) + TAU + Math.PI) % TAU - Math.PI) * k;

/** Keeps the newest `keep` snapshots. */
export function push(buf: Snap[], s: Snap, keep = 24): void {
  buf.push(s);
  if (buf.length > keep) buf.shift();
}

/** The pose at time t. Before the first snapshot: the first. After the last: the last (no guessing ahead). A jump longer than snapDist is a teleport and does not blend. */
export function sample(buf: readonly Snap[], t: number, snapDist = 30): NetPose | null {
  if (!buf.length) return null;
  const first = buf[0]!, last = buf[buf.length - 1]!;
  if (t <= first.t) return first.pose;
  if (t >= last.t) return last.pose;
  let i = 1;
  while (buf[i]!.t < t) i++;
  const a = buf[i - 1]!, b = buf[i]!, k = (t - a.t) / Math.max(1, b.t - a.t);
  if (a.pose.seatHeight !== b.pose.seatHeight || Math.hypot(b.pose.x - a.pose.x, b.pose.z - a.pose.z) > snapDist) return k < 1 ? a.pose : b.pose;
  const m = (u: number, v: number): number => u + (v - u) * k;
  return { ...b.pose, emote: (k < 1 ? a : b).pose.emote, mountedStrike: (k < 1 ? a : b).pose.mountedStrike, x: m(a.pose.x, b.pose.x), y: m(a.pose.y, b.pose.y), z: m(a.pose.z, b.pose.z), yaw: lerpYaw(a.pose.yaw, b.pose.yaw, k), speed: m(a.pose.speed, b.pose.speed), vy: m(a.pose.vy, b.pose.vy) };
}
