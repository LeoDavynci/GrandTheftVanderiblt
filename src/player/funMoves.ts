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

/**
 * A horizontal plane at the top of the character divides swing from dash (zip):
 * looking up above horizontal (pitch > 0) to an anchor above character height swings;
 * looking level or below (pitch <= 0) or targeting at/below the character's horizontal plane dashes.
 */
export const webKind = (hitY: number, feetY: number, pitch: number): "zip" | "swing" =>
  (pitch > 0 && hitY > feetY + CONFIG.student.height ? "swing" : "zip");

/**
 * The zip's fling, after the catch: a throw from `from` that lands on `to` (aimUp m above the hit) under `gravity`, so it arcs up and
 * drops onto the spot instead of flying in a straight line. Flight time is the distance at zip.speed, held between minSec and maxSec,
 * so a short hop still has a little arc and a long one does not crawl. Returns the launch velocity and the flight time.
 */
export function zipLaunch(from: V3, to: V3, gravity: number): { v: V3; sec: number } {
  const Z = FM.swing.zip, dx = to.x - from.x, dy = to.y + Z.aimUp - from.y, dz = to.z - from.z;
  const sec = Math.min(Z.maxSec, Math.max(Z.minSec, Math.hypot(dx, dy, dz) / Z.speed));
  return { v: { x: dx / sec, y: dy / sec + 0.5 * gravity * sec, z: dz / sec }, sec };
}

/** During the zip's catch: the speed we came in with bleeds away (catchDecel 1/s) while the web goes taut. */
export function zipCatchDamp(v: V3, dt: number): V3 {
  const k = Math.exp(-FM.swing.zip.catchDecel * dt);
  return { x: v.x * k, y: v.y * k, z: v.z * k };
}

/** A swing anchor must be within range of the player, high enough above the feet, and not face up like a floor (terrain, ground). */
export function swingAnchorOk(hitY: number, feetY: number, ny: number, dist: number): boolean {
  return dist <= FM.swing.range && hitY - feetY >= FM.swing.minAnchorHeightAboveFeet && Math.abs(ny) <= FM.swing.floorNy;
}

/** A taut rope limits motion away from the pivot relative to the shortening rope. Slack leaves velocity alone. */
export function ropeConstrain(p: V3, v: V3, a: V3, len: number, bounce = 0, reelSpeed = 0): { p: V3; v: V3 } {
  const dx = p.x - a.x, dy = p.y - a.y, dz = p.z - a.z, d = Math.hypot(dx, dy, dz);
  if (d <= len || d === 0) return { p, v };
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const radialSpeed = v.x * ux + v.y * uy + v.z * uz;
  const out = Math.max(radialSpeed + reelSpeed, 0) * (1 + bounce);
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

/**
 * One swing step: swing gravity (heavier on the way down, so each swing pumps speed in), steering along the arc, drag above dragStart,
 * a hard cap, move, then the rope. A rope longer than target reels in at reelSpeed. Steering is the held direction with its part along
 * the rope taken out, so pushing forward swings the arc wider and higher instead of dragging the player sideways off it.
 */
export function swingStep(p: V3, v: V3, a: V3, len: number, target: number, steer: { x: number; z: number }, dt: number): { p: V3; v: V3; len: number } {
  const s = FM.swing;
  const rx = a.x - p.x, ry = a.y - p.y, rz = a.z - p.z, rl = Math.hypot(rx, ry, rz) || 1, ux = rx / rl, uy = ry / rl, uz = rz / rl;
  const along = steer.x * ux + steer.z * uz, sm = Math.hypot(steer.x, steer.z);
  let tx = steer.x - along * ux, ty = -along * uy, tz = steer.z - along * uz;
  const tl = Math.hypot(tx, ty, tz);
  if (tl > 1e-6) { const k = sm / tl; tx *= k; ty *= k; tz *= k; } else tx = ty = tz = 0;
  const g = s.gravity * (v.y < 0 ? s.pumpDown : 1);
  let vx = v.x + tx * s.steerAccel * dt, vy = v.y + ty * s.steerAccel * dt - g * dt, vz = v.z + tz * s.steerAccel * dt;
  const sp = Math.hypot(vx, vy, vz);
  if (sp > s.dragStart) { // soft cap: drag grows with the square of the speed over dragStart
    const k = Math.max(0, sp - s.drag * (sp - s.dragStart) ** 2 * dt) / sp;
    vx *= k; vy *= k; vz *= k;
  }
  const sp2 = Math.hypot(vx, vy, vz);
  if (sp2 > s.maxSpeed) { const k = s.maxSpeed / sp2; vx *= k; vy *= k; vz *= k; }
  const nlen = Math.max(len - s.reelSpeed * dt, target);
  const reelSpeed = dt > 0 ? Math.max(0, len - nlen) / dt : 0;
  const constrained = ropeConstrain({ x: p.x + vx * dt, y: p.y + vy * dt, z: p.z + vz * dt }, { x: vx, y: vy, z: vz }, a, nlen, s.bounce, reelSpeed);
  const speed = Math.hypot(constrained.v.x, constrained.v.y, constrained.v.z);
  if (speed > s.maxSpeed) {
    const scale = s.maxSpeed / speed;
    constrained.v = { x: constrained.v.x * scale, y: constrained.v.y * scale, z: constrained.v.z * scale };
  }
  return { ...constrained, len: nlen };
}

/** A release is perfect when fast enough and rising between perfectMinDeg and perfectMaxDeg above level: the top of the swing's front arc. */
export function perfectRelease(v: V3): boolean {
  const s = FM.swing, sp = Math.hypot(v.x, v.y, v.z);
  if (sp < s.perfectMinSpeed) return false;
  const deg = Math.atan2(v.y, Math.hypot(v.x, v.z)) * 180 / Math.PI;
  return deg >= s.perfectMinDeg && deg <= s.perfectMaxDeg;
}

/** Carry the swing into flight. Ease a steep descent if the player lets go late. */
export const swingRelease = (v: V3): V3 => ({
  x: v.x * FM.swing.releaseBoost,
  y: Math.max(v.y * FM.swing.releaseBoost, -FM.swing.releaseMaxDescent),
  z: v.z * FM.swing.releaseBoost,
});

/** Letting go of a swing: a perfect release boosts and lifts, a jump release (Space) adds a hop up and along the travel. */
export function releaseVelocity(v: V3, jump: boolean): { v: V3; perfect: boolean } {
  const s = FM.swing, perfect = perfectRelease(v);
  const k = perfect ? s.perfectBoost : s.releaseBoost;
  let out: V3 = { x: v.x * k, y: Math.max(v.y * k, -s.releaseMaxDescent) + (perfect ? s.perfectLift : 0), z: v.z * k };
  if (jump) {
    const hs = Math.hypot(out.x, out.z), f = hs > 1e-6 ? s.jumpForward / hs : 0;
    out = { x: out.x * (1 + f), y: Math.max(out.y, 0) + s.jumpUp, z: out.z * (1 + f) };
  }
  return { v: out, perfect };
}

/** One step of a dive: gravity gravityMul times stronger, falling no faster than maxFall. */
export const diveVy = (vy: number, dt: number): number =>
  Math.max(vy - CONFIG.student.gravity * FM.swing.dive.gravityMul * dt, -FM.swing.dive.maxFall);
