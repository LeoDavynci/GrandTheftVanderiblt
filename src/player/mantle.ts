// Pure: classifies a probed obstacle or ledge as a stride vault, an auto mantle, a hang-grab, or nothing.
import { CONFIG } from "../core/config";

const M = CONFIG.moves;

export type LedgeAction = "none" | "vault" | "mantle" | "grab";

export interface LedgeProbe {
  feetY: number;
  topY: number | null;
  headRoomOk: boolean;
  thickness: number; // horizontal depth of the obstacle along the travel direction, or Infinity for a solid ledge
  movingIn: boolean; // W held / actively pressing into the obstacle
  speed: number; // horizontal speed, m/s
  grounded: boolean;
}

/**
 * Decide how to cross a probed obstacle:
 * - Thin waist-high obstacles (0.45..1.25 m, <= 1.5 m thick) at run/sprint speed: vault over in stride.
 * - Solid ledges 0.45..2.1 m above feet while moving in: auto mantle straight over with no hang.
 * - Higher ledges up to ledgeReach (or airborne grab without W): hang-grab.
 */
export function classifyLedge(p: LedgeProbe): LedgeAction {
  if (p.topY === null || !p.headRoomOk) return "none";
  const rise = p.topY - p.feetY;
  if (rise < M.mantleMin || rise > M.ledgeReach) return "none";
  if (p.movingIn) {
    if (rise <= M.vaultMax && p.thickness <= M.vaultMaxThickness && p.speed >= M.vaultMinSpeed) return "vault";
    if (rise <= M.mantleMax) return "mantle";
  }
  if (!p.grounded && rise >= M.ledgeMin) return "grab";
  return "none";
}

/** Hop arc over a waist-high obstacle: steady horizontal travel, lifting smoothly to peakY at mid-vault. */
export function vaultPos(from: [number, number, number], to: [number, number, number], peakY: number, t: number): [number, number, number] {
  const k = Math.min(Math.max(t, 0), 1);
  const base = from[1] + (to[1] - from[1]) * k;
  const lift = Math.max(0, peakY - Math.max(from[1], to[1]));
  return [from[0] + (to[0] - from[0]) * k, base + 4 * k * (1 - k) * lift, from[2] + (to[2] - from[2]) * k];
}
