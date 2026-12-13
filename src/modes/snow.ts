// Pure helpers for the snowball fight.
export interface V3 { x: number; y: number; z: number }

/** One ballistic step under gravity. Returns new position and velocity. */
export function stepBall(p: V3, v: V3, dt: number, gravity: number): { p: V3; v: V3 } {
  const vy = v.y - gravity * dt;
  return { v: { x: v.x, y: vy, z: v.z }, p: { x: p.x + v.x * dt, y: p.y + vy * dt, z: p.z + v.z * dt } };
}

/** Did the ball end inside a sphere? Fast balls are swept in small steps by the caller. */
export const inSphere = (p: V3, c: V3, r: number): boolean => (p.x - c.x) ** 2 + (p.y - c.y) ** 2 + (p.z - c.z) ** 2 <= r * r;

/** Wander: keep heading, nudge it by `jitter` (-1..1 times turnRate), return the next XZ position. */
export function wanderStep(x: number, z: number, heading: number, jitter: number, turnRate: number, speed: number, dt: number): { x: number; z: number; heading: number } {
  const h = heading + jitter * turnRate * dt;
  return { x: x + Math.sin(h) * speed * dt, z: z + Math.cos(h) * speed * dt, heading: h };
}

/** A point on a ring around (cx, cz) between rMin and rMax. u and w are 0..1 randoms. */
export function ringPoint(cx: number, cz: number, rMin: number, rMax: number, u: number, w: number): { x: number; z: number } {
  const a = u * Math.PI * 2, r = rMin + (rMax - rMin) * w;
  return { x: cx + Math.sin(a) * r, z: cz + Math.cos(a) * r };
}

/** Position at a shared age so a throw follows the same arc at any frame rate. */
export function ballAt(origin: V3, velocity: V3, age: number, gravity: number): V3 {
  return {
    x: origin.x + velocity.x * age,
    y: origin.y + velocity.y * age - gravity * age * age / 2,
    z: origin.z + velocity.z * age,
  };
}

/** First contact along a segment, as a fraction from 0 to 1. */
export function sphereContact(from: V3, to: V3, center: V3, radius: number): number | null {
  const x = from.x - center.x, y = from.y - center.y, z = from.z - center.z;
  const outside = x * x + y * y + z * z - radius * radius;
  if (outside <= 0) return 0;
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
  const speedSq = dx * dx + dy * dy + dz * dz;
  const approach = x * dx + y * dy + z * dz;
  const discriminant = approach * approach - speedSq * outside;
  if (approach >= 0 || discriminant < 0) return null;
  const t = (-approach - Math.sqrt(discriminant)) / speedSq;
  return t <= 1 ? t : null;
}


/** The view must point within the pickup angle of straight down. */
export function aimingAtFeet(direction: V3, minimumDownDeg: number): boolean {
  return direction.y <= -Math.sin(minimumDownDeg * Math.PI / 180);
}
