import { CONFIG } from "../core/config";
import { approach } from "./math";

const FM = CONFIG.funMode;

/** Surfaces whose normal has |y| above this are slopes, not walls (same cutoff as ledge grab). */
export const WALL_MAX_NY = 0.3;

/** Charge jump height in meters: lerps minHeight..maxHeight over maxHoldSec, clamped. */
export function chargeJumpHeight(holdSec: number): number {
  const c = FM.charge;
  const k = Math.min(Math.max(holdSec / c.maxHoldSec, 0), 1);
  return c.minHeight + (c.maxHeight - c.minHeight) * k;
}

/** Vertical velocity after one wall-run step: gravity scaled down by wallRun.gravityScale. */
export const wallRunVy = (vy: number, dt: number): number => vy - CONFIG.student.gravity * FM.wallRun.gravityScale * dt;

/** One glide step: fall rate is clamped to sinkSpeed, horizontal velocity steers toward forwardSpeed along yaw at turnAccel. */
export function glideVelocity(vx: number, vy: number, vz: number, yaw: number, dt: number): { vx: number; vy: number; vz: number } {
  const g = FM.glider, a = g.turnAccel * dt;
  return {
    vx: approach(vx, Math.sin(yaw) * g.forwardSpeed, a),
    vy: Math.max(vy - CONFIG.student.gravity * dt, -g.sinkSpeed),
    vz: approach(vz, Math.cos(yaw) * g.forwardSpeed, a),
  };
}

/** Scale horizontal velocity down so its length is at most max. */
export function capSpeed(vx: number, vz: number, max: number): { vx: number; vz: number } {
  const s = Math.hypot(vx, vz);
  return s > max ? { vx: vx * max / s, vz: vz * max / s } : { vx, vz };
}

/** Wall kick: away from the wall along its horizontal normal at kickSpeed, plus kickUp. */
export function wallKickVelocity(nx: number, nz: number): { vx: number; vy: number; vz: number } {
  const len = Math.hypot(nx, nz) || 1, w = FM.wallRun;
  return { vx: nx / len * w.kickSpeed, vy: w.kickUp, vz: nz / len * w.kickSpeed };
}

export interface V3 { x: number; y: number; z: number }

/** A web hit level with the player, lower, or only slightly above (up to zipMaxAboveFeet) is a zip: a forward boost with lift. Taller and within swing range is a swing; taller but farther than that is still a zip (boost toward it). */
export const webKind = (hitY: number, feetY: number, dist: number): "zip" | "swing" => (hitY - feetY > FM.swing.zipMaxAboveFeet && dist <= FM.swing.range ? "swing" : "zip");

/** Zip velocity from the chest toward a target (zipSpeed along the aim), never steeper than zipMaxDive downward so a zip at the ground skims instead of diving, plus zipLift upward. */
export function zipVelocity(from: V3, to: V3): V3 {
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, h = Math.hypot(dx, dz) || 1e-6;
  const ny = Math.min(Math.max(dy / h, -FM.swing.zipMaxDive), FM.swing.zipMaxClimb); // slope as rise over run, then renormalised
  const l = Math.hypot(1, ny), k = FM.swing.zipSpeed / l;
  return { x: (dx / h) * k, y: ny * k + FM.swing.zipLift, z: (dz / h) * k };
}

/** A swing anchor must be within range of the player, high enough above the feet, and not face up like a floor (terrain, ground). */
export function swingAnchorOk(hitY: number, feetY: number, ny: number, dist: number): boolean {
  return dist <= FM.swing.range && hitY - feetY >= FM.swing.minAnchorHeightAboveFeet && Math.abs(ny) <= FM.swing.floorNy;
}

/** Inelastic rope: past len, pull the point back onto the sphere and drop the outward radial velocity. Slack rope changes nothing. */
export function ropeConstrain(p: V3, v: V3, a: V3, len: number, bounce = 0): { p: V3; v: V3 } {
  const dx = p.x - a.x, dy = p.y - a.y, dz = p.z - a.z, d = Math.hypot(dx, dy, dz);
  if (d <= len || d === 0) return { p, v };
  const ux = dx / d, uy = dy / d, uz = dz / d, out = Math.max(v.x * ux + v.y * uy + v.z * uz, 0) * (1 + bounce); // bounce > 0 springs part of the outward speed back in
  return {
    p: { x: a.x + ux * len, y: a.y + uy * len, z: a.z + uz * len },
    v: { x: v.x - ux * out, y: v.y - uy * out, z: v.z - uz * out },
  };
}

/** Swing pivot: the hit point moved out along the wall normal (unit, horizontal, facing the player) by standoff, but never past the player. */
export function swingPivot(hit: V3, nx: number, nz: number, p: V3): V3 {
  const dn = (p.x - hit.x) * nx + (p.z - hit.z) * nz;
  const off = Math.min(FM.swing.standoff, Math.max(dn - 2 * CONFIG.student.radius, 0));
  return { x: hit.x + nx * off, y: hit.y, z: hit.z + nz * off };
}

/** Target rope length at attach: the attach distance, shortened so the swing bottom stays lowClear above the attach height y, clamped. */
export function swingRopeLen(anchorY: number, y: number, dist: number): number {
  const s = FM.swing;
  return Math.min(Math.max(Math.min(dist, anchorY - y - s.lowClear), s.minRope), s.range);
}

/** One swing step: swing gravity, steering, speed cap, move, then the rope. A rope longer than target reels in at reelSpeed. */
export function swingStep(p: V3, v: V3, a: V3, len: number, target: number, steer: { x: number; z: number }, dt: number): { p: V3; v: V3; len: number } {
  const s = FM.swing;
  let vx = v.x + steer.x * s.steerAccel * dt, vy = v.y - s.gravity * dt, vz = v.z + steer.z * s.steerAccel * dt;
  const sp = Math.hypot(vx, vy, vz);
  if (sp > s.maxSpeed) { const k = s.maxSpeed / sp; vx *= k; vy *= k; vz *= k; }
  const nlen = Math.max(len - s.reelSpeed * dt, target);
  return { ...ropeConstrain({ x: p.x + vx * dt, y: p.y + vy * dt, z: p.z + vz * dt }, { x: vx, y: vy, z: vz }, a, nlen, s.bounce), len: nlen };
}

/** Velocity on letting go: scaled up by releaseBoost. */
export const swingRelease = (v: V3): V3 => ({ x: v.x * FM.swing.releaseBoost, y: v.y * FM.swing.releaseBoost, z: v.z * FM.swing.releaseBoost });
