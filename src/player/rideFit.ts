// Pure: poses the rider so hips, feet and hands land on the saddle, pedals (or deck) and grips of each ride model.
import { CONFIG } from "../core/config";

const BIKE = CONFIG.rideModel.bike, SCOOTER = CONFIG.rideModel.scooter, B = CONFIG.riderBody;

/** Two-bone reach in the side view. Returns the first bone's angle from straight down (forward positive) and the joint bend. bendBack: elbow style. */
export function reach(dz: number, down: number, a: number, b: number, bendBack: boolean): { angle: number; bend: number } {
  const r = Math.min(Math.max(Math.hypot(dz, down), Math.abs(a - b) + 1e-4), a + b - 1e-4);
  const acos = (v: number) => Math.acos(Math.min(1, Math.max(-1, v)));
  const open = acos((a * a + r * r - b * b) / (2 * a * r));
  return { angle: Math.atan2(dz, down) + (bendBack ? -open : open), bend: Math.PI - acos((a * a + b * b - r * r) / (2 * a * b)) };
}

/** Where the top of a pedal is. side 1 is the right pedal; crank 0 has it at the top, turning forward. */
export function pedalAt(crank: number, side: 1 | -1): { x: number; y: number; z: number } {
  return { x: side * BIKE.pedalX, y: BIKE.bbY + side * BIKE.crankR * Math.cos(crank), z: BIKE.bbZ + side * BIKE.crankR * Math.sin(crank) };
}

/** Pitch angle (radians, negative nose up) so a vehicle's axles follow the ground slope under (x, z) along yaw. */
export function hillPitch(x: number, z: number, yaw: number, frontZ: number, rearZ: number, heightAt: (x: number, z: number) => number): number {
  const span = frontZ - rearZ;
  if (span <= 0) return 0;
  const sx = Math.sin(yaw), cz = Math.cos(yaw);
  const rise = heightAt(x + sx * frontZ, z + cz * frontZ) - heightAt(x + sx * rearZ, z + cz * rearZ);
  return -Math.atan2(rise, span);
}

export function ridePose(kind: "bike" | "scooter", crank: number) {
  const M = kind === "bike" ? BIKE : SCOOTER, hipY = M.hipY, hipZ = M.hipZ, lean = M.lean;
  const sole = (z: number, y: number) => reach(z - B.footAhead - hipZ, hipY - (y + B.ankle), B.thigh, B.shin, false);
  // Scooter: left foot in front, right foot behind. Bike: each foot on its pedal.
  const foot = (side: 1 | -1) => kind === "scooter" ? sole(side < 0 ? SCOOTER.frontFootZ : SCOOTER.rearFootZ, SCOOTER.deckY + 0.02)
    : sole(pedalAt(crank, side).z, pedalAt(crank, side).y + 0.01);
  const left = foot(-1), right = foot(1);
  const shoulderZ = hipZ + B.shoulder * Math.sin(lean), shoulderY = hipY + B.shoulder * Math.cos(lean);
  const hand = reach(M.gripZ - shoulderZ, shoulderY - M.gripY, B.upperArm, B.forearm, true);
  return {
    lean, drop: hipY - B.hipY, shiftZ: hipZ, legL: left.angle, legR: right.angle, kneeL: left.bend, kneeR: right.bend,
    armL: hand.angle + lean, armR: hand.angle + lean, elbowL: hand.bend, elbowR: hand.bend,
    armOut: Math.asin((M.gripX - B.shoulderX) / (B.upperArm + B.forearm)),
    legIn: kind === "scooter" ? Math.asin(B.hipX / (hipY - SCOOTER.deckY)) : 0, // both feet on the center line of the narrow deck
    flat: 1,
  };
}
