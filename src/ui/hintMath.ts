// Which key hints to show bottom right, from where the player is and what they are doing. Pure so it can be tested.
import type { FunSettings } from "../core/save";

export type Hint = readonly [string, string];

export interface HintCtx {
  squirrel: boolean;
  indoors: boolean;
  ride: 0 | 1 | 2 | 3; // 0 on foot, 1 scooter, 2 bike, 3 car
  seated: boolean; // riding along on another player's ride
  heli: "none" | "pilot" | "rider";
  drone: boolean;
  flying: boolean; // dev flight
  fun: FunSettings;
}

const SQUIRREL: readonly Hint[] = [["W", "Run, climb a tree"], ["Space", "Hop, leap off"], ["Shift", "Dash"], ["S", "Climb down"], ["Click", "Bite an ankle"],
  ["E", "Rummage, grab, eat (hold: bury)"], ["F", "Chitter"], ["V", "First person"], ["K", "Reset if stuck"]];
const FLY: readonly Hint[] = [["W A S D", "Fly"], ["Space", "Up"], ["C", "Down"], ["Shift", "Fast"]];

/** First match wins: the most specific thing the player is doing. `label` turns a key code into its name. */
export function hintsFor(c: HintCtx, label: (code: string) => string): Hint[] {
  if (c.drone) return [...FLY, ["Click", "Missile"], ["P", "Land the drone"]];
  if (c.heli === "pilot") return [...FLY, ["E", "Climb out, or jump in the air"]];
  if (c.heli === "rider") return [["E", "Climb out, or jump in the air"], ["Mouse", "Look around"]];
  if (c.squirrel) return [...SQUIRREL];
  if (c.seated) return [["E", "Get off"], ["Mouse", "Look around"]];
  if (c.ride === 3) return [["W S", "Gas, brake"], ["A D", "Steer"], ["Space", "Drift"], ["N", "Honk"], ["E", "Get out"], ["K", "Reset if stuck"]];
  if (c.ride) return [["W S", "Speed up, brake"], ["A D", "Steer"], ["Space", "Hop"], ["E", "Get off"], ["K", "Reset if stuck"]];
  if (c.flying) return [["Space", "Up"], ["C", "Down"], ["Space x2", "Stop flying"], ["K", "Reset if stuck"]];
  if (c.indoors) return [["E", "Doors and lifts"], ["M", "Map"], ["Shift", "Sprint"], ["X", "Slide"], ["K", "Reset if stuck"]];
  const f = c.fun, on = (t: keyof FunSettings["toys"]): boolean => f.enabled && f.toys[t];
  const key = (t: keyof FunSettings["keys"], fallback: string): string => { const k = f.keys[t]; return k ? label(k) : fallback; };
  if (!f.enabled) return [["M", "Map"], ["P", "Drone"], ["B", "Call bike"], ["Shift", "Sprint"], ["X", "Slide"], ["C", "Zoom (hold)"], ["Click", "Punch"], ["K", "Reset if stuck"]];
  const out: Hint[] = [["M", "Map"], ["P", "Drone"], ["B", "Call bike"], ["Shift", "Sprint"], ["X", "Slide"]];
  if (on("swing")) out.push([key("swing", "R"), "Web swing, or click"]);
  if (on("wallRun")) out.push([key("wallRun", "Shift"), "Wall run, hold in the air"]);
  if (on("doubleJump")) out.push(["Space", "Double jump, in the air"]);
  if (on("glider")) out.push([key("glider", "Z"), "Glider, in the air"]);
  if (on("charge")) out.push([key("charge", "Q"), "Charge jump, hold"]);
  out.push(["K", "Reset if stuck"]);
  return out;
}

/** A stable string for a hint list, so the HUD rebuilds its rows only when they change. */
export const hintId = (h: readonly Hint[]): string => h.map(([k, t]) => `${k}|${t}`).join("\n");
