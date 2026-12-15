import { CONFIG } from "../core/config";
import { smoothYaw } from "../player/avatarAnim";
import type { NetDrone } from "../net/protocol";

// Pure math for how another player's drone and pilot are drawn. No engine imports.
const P = CONFIG.droneNet;

/** The way a pilot stands: toward their drone, or the body's own facing when the drone is almost overhead (its direction then flips about). Radians, +z north. */
export function pilotFacing(body: { x: number; z: number; yaw: number }, drone: NetDrone): number {
  const dx = drone.x - body.x, dz = drone.z - body.z;
  return Math.hypot(dx, dz) < P.faceMin ? body.yaw : Math.atan2(dx, dz);
}

/** How far the pilot tips their head up to the drone: the elevation of the drone from their eyes, in radians. Never down (the pose clamps it to its own range). */
export function pilotGaze(body: { x: number; y: number; z: number }, drone: NetDrone): number {
  return Math.max(0, Math.atan2(drone.y - (body.y + P.eyeHeight), Math.hypot(drone.x - body.x, drone.z - body.z)));
}

/** The pilot's drawn facing one step on: eased toward the drone while flying, back to the body's own facing after. */
export const turnPilot = (shown: number, target: number, dt: number): number => smoothYaw(shown, target, dt * (P.turnRate / CONFIG.avatar.yawRate));

/** Where the drone's name tag floats: over the frame, scaled with the drone. */
export const droneTagAt = (drone: NetDrone): { x: number; y: number; z: number } => ({ x: drone.x, y: drone.y + P.tagLift * CONFIG.drone.scale, z: drone.z });

/** The label above a drone: "Ann's drone". */
export const droneLabel = (name: string): string => `${name}'s drone`;
