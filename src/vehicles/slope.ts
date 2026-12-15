// Pure: how hard a hill pulls a car, bike or scooter. Grades are rise over run, positive uphill; pulls are m/s2.
import { CONFIG } from "../core/config";

const H = CONFIG.hills;
type HeightAt = (x: number, z: number) => number;

/** The grade through (x, z) on bearing yaw. Both halves of the wheelbase have to lean the same way, and the gentler one wins,
 * so a ledge, curb or ramp lip under one end is not a hill. */
export function gradeAlong(heightAt: HeightAt, x: number, z: number, yaw: number, half: number): number {
  const dx = Math.sin(yaw) * half, dz = Math.cos(yaw) * half, mid = heightAt(x, z);
  const ahead = (heightAt(x + dx, z + dz) - mid) / half, behind = (mid - heightAt(x - dx, z - dz)) / half;
  if (ahead * behind <= 0) return 0;
  const g = Math.abs(ahead) < Math.abs(behind) ? ahead : behind;
  return Math.max(-H.maxGrade, Math.min(H.maxGrade, g));
}

/** Gravity's pull along a grade: negative (backward) uphill, positive downhill. Lawn bumps under deadGrade do not count. */
export const hillPull = (grade: number): number => (Math.abs(grade) < H.deadGrade ? 0 : -H.gravity * grade / Math.hypot(1, grade));

/** With the throttle on, a hill only holds back so much, so every bank on campus can still be driven up. */
export const climbPull = (pull: number, drive: number): number => (pull * drive < 0 ? Math.sign(pull) * Math.min(Math.abs(pull), H.climbCap) : pull);

/** Where to draw the wheels. The round collider of a wide vehicle rests against the uphill ground, which holds its middle above
 * a bank. If the ground around the middle explains the whole gap, the wheels belong on the ground. radius and halfHeight are the
 * collider's; restMax keeps a vehicle straddling a tall ledge from being drawn down the drop. */
export function wheelY(heightAt: HeightAt, x: number, z: number, feet: number, radius: number, halfHeight: number): number {
  const ground = heightAt(x, z);
  if (feet <= ground || feet - ground > H.restMax) return feet;
  let rest = ground; // the feet height at which the collider would sit on the highest ground under it
  for (const k of [0.5, 0.8, 1]) {
    const drop = halfHeight * (1 - Math.sqrt(1 - k * k));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      rest = Math.max(rest, heightAt(x + Math.sin(a) * radius * k, z + Math.cos(a) * radius * k) - drop);
    }
  }
  return rest > ground && feet <= rest + H.restSlack ? ground : feet;
}
