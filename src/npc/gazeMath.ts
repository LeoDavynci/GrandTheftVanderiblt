// Pure: where an idle person happens to look. No Babylon imports so Vitest can run it.
import { pickWeighted } from "../props/campusSchedule";

/** Who to look at: -2 is the player, 0 and up is another person by index. */
export interface GazeTarget { who: number; sec: number; again: boolean }
export interface GazeCfg {
  every: readonly [number, number]; range: number; cone: number; passRange: number; passCone: number; mateRange: number;
  playerNear: number; playerOdd: number; passer: number; mate: number; none: number;
  sec: readonly [number, number]; againOdds: number; againDelay: number;
}

/** Picks what person i glances at this time, or null to keep looking ahead. Chances are weights: the player when near and in front (far likelier when
 * they are doing something odd), a companion who walks with them, anyone passing in front, and a heavy weight on looking at nothing. Only the odd player
 * earns a double-take (again): a look, a glance away, then another look. rnd is called a fixed number of times so a seeded stream stays in step. */
export function pickGaze(
  i: number, xs: ArrayLike<number>, zs: ArrayLike<number>, live: ArrayLike<boolean>, yaw: number,
  player: { x: number; z: number }, odd: boolean, mate: number, cfg: GazeCfg, rnd: () => number,
): GazeTarget | null {
  const x = xs[i]!, z = zs[i]!, fx = Math.sin(yaw), fz = Math.cos(yaw);
  const front = (tx: number, tz: number): number => { const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz); return d < 1e-6 ? 1 : (dx * fx + dz * fz) / d; };
  const who: number[] = [-1], w: number[] = [cfg.none]; // index 0 is "look at nothing"
  if (Math.hypot(player.x - x, player.z - z) <= cfg.range && front(player.x, player.z) >= cfg.cone) { who.push(-2); w.push(odd ? cfg.playerOdd : cfg.playerNear); }
  if (mate >= 0 && mate !== i && live[mate] && Math.hypot(xs[mate]! - x, zs[mate]! - z) <= cfg.mateRange) { who.push(mate); w.push(cfg.mate); }
  for (let j = 0; j < xs.length; j++) {
    if (j === i || j === mate || !live[j] || Math.hypot(xs[j]! - x, zs[j]! - z) > cfg.passRange || front(xs[j]!, zs[j]!) < cfg.passCone) continue;
    who.push(j); w.push(cfg.passer);
  }
  const k = pickWeighted(w, rnd()), sec = cfg.sec[0] + (cfg.sec[1] - cfg.sec[0]) * rnd(), again = rnd() < cfg.againOdds;
  if (k <= 0) return null;
  return { who: who[k]!, sec, again: who[k] === -2 && odd && again };
}
