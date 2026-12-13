import { CONFIG } from "../core/config";
import type { Squirrel } from "./ambientMath";

const A = CONFIG.ambient;
type Point = { x: number; z: number };
export type Hunt = Point & { yaw: number; owl: boolean; start: number };

// Commit to the patch of ground where the prey was spotted. A squirrel can dodge the pass.
export function planHunt(time: number, owl: boolean, player: Point, prey: readonly Squirrel[],
  clear: (ax: number, az: number, bx: number, bz: number) => boolean): Hunt | null {
  for (const s of prey) {
    if (s.state !== "idle" && s.state !== "forage") continue;
    if (Math.hypot(s.x - player.x, s.z - player.z) > A.huntRange) continue;
    for (let i = 0; i < 6; i++) {
      const yaw = s.heading + i * Math.PI / 6;
      const dx = Math.sin(yaw) * A.huntRun, dz = Math.cos(yaw) * A.huntRun;
      if (clear(s.x - dx, s.z - dz, s.x + dx, s.z + dz))
        return { x: s.x, z: s.z, yaw, owl, start: time };
    }
  }
  return null;
}

export function swoop(h: Hunt, now: number) {
  const u = 2 * (now - h.start) / A.huntDuration - 1;
  const rise = A.huntHeight - A.huntLow;
  return {
    x: h.x + Math.sin(h.yaw) * u * A.huntRun,
    z: h.z + Math.cos(h.yaw) * u * A.huntRun,
    height: A.huntLow + rise * u * u,
    pitch: Math.atan2(2 * u * rise, A.huntRun),
  };
}
