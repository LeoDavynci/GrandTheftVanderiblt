// Automatic swing anchors: a fan of rays up and out around the way the player is going, and a score that picks the anchor a good swing
// would use (ahead, high, a little to one side, alternating sides). Pure math; the walker casts the rays and keeps the hits.
import { CONFIG } from "../core/config";
import type { V3 } from "./funMoves";

const AU = CONFIG.funMode.swing.auto;

/** A remembered ray hit that could hold a swing: the point, the wall normal facing back toward the player, and when it was found (s). */
export interface AnchorCand { x: number; y: number; z: number; nx: number; nz: number; at: number; track?: () => V3 | null }

/** Unit direction of fan ray i (0 .. fanSize - 1) around a horizontal heading (unit x, z). Alternates right and left. */
export function fanRay(i: number, dir: { x: number; z: number }): V3 {
  const n = AU.azimuthDeg.length * 2;
  const e = AU.elevationDeg[Math.floor(i / n) % AU.elevationDeg.length]! * Math.PI / 180;
  const k = i % n, side = k % 2 === 0 ? 1 : -1, az = AU.azimuthDeg[Math.floor(k / 2)]! * Math.PI / 180 * side;
  const c = Math.cos(az), s = Math.sin(az); // turn the heading clockwise (toward +x from +z) by az
  const hx = dir.x * c + dir.z * s, hz = -dir.x * s + dir.z * c, ce = Math.cos(e);
  return { x: hx * ce, y: Math.sin(e), z: hz * ce };
}

export const fanSize = (): number => AU.elevationDeg.length * AU.azimuthDeg.length * 2;

/** Which way a swing should carry us: the keys if held (already camera relative), else the way we are moving if fast enough, else the camera. */
export function swingHeading(keys: { x: number; z: number }, v: V3, yaw: number): { x: number; z: number } {
  const kl = Math.hypot(keys.x, keys.z);
  if (kl > 1e-6) return { x: keys.x / kl, z: keys.z / kl };
  const hs = Math.hypot(v.x, v.z);
  if (hs >= AU.velocityHeadingMin) return { x: v.x / hs, z: v.z / hs };
  return { x: Math.sin(yaw), z: Math.cos(yaw) };
}

/** Signed side of a point relative to a heading: positive is to the right. */
export const sideOf = (dx: number, dz: number, dir: { x: number; z: number }): number => dx * dir.z - dz * dir.x;

/**
 * How good an anchor is for the next swing, or null if it cannot hold one. p is the body center, feetY the feet, dir the heading, speed
 * the current speed, lastSide the side (+1 right, -1 left, 0 none) of the previous anchor, so swings alternate hands.
 */
export function scoreAnchor(c: AnchorCand, p: V3, feetY: number, dir: { x: number; z: number }, speed: number, lastSide: number): number | null {
  const dx = c.x - p.x, dz = c.z - p.z, dist = Math.hypot(dx, c.y - p.y, dz);
  const height = c.y - feetY, along = dx * dir.x + dz * dir.z, side = sideOf(dx, dz, dir);
  if (dist > CONFIG.funMode.swing.range || height < AU.minHeight || along < -AU.maxBehind) return null;
  const ahead = AU.aheadBase + AU.aheadPerSpeed * speed;
  let s = 1
    - AU.wAhead * Math.abs(along - ahead) / ahead
    - AU.wHeight * Math.abs(height - AU.idealHeight) / AU.idealHeight
    - AU.wSide * Math.max(0, Math.abs(side) - AU.sideMax) / AU.sideMax;
  if (lastSide !== 0 && Math.abs(side) > AU.sideDeadZone && Math.sign(side) === -lastSide) s += AU.alternateBonus;
  return s;
}

/** The best fresh anchor, or null. Candidates older than keepSec (at `now`) are ignored. */
export function pickAnchor(cands: readonly AnchorCand[], now: number, p: V3, feetY: number, dir: { x: number; z: number }, speed: number, lastSide: number): AnchorCand | null {
  let best: AnchorCand | null = null, bestS = -Infinity;
  for (const c of cands) {
    if (now - c.at > AU.keepSec) continue;
    const s = scoreAnchor(c, p, feetY, dir, speed, lastSide);
    if (s !== null && s > bestS) { bestS = s; best = c; }
  }
  return best;
}
