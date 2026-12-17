// The shared helicopter: who is flying it, who rides along, and where it rests. Pure rules, no engine imports, used by the relay
// (the real thing) and by the game when offline (a room of one). The relay only decides; each client draws and simulates the motion.

/** Helicopters in a room, one per rooftop pad (CONFIG.helicopter.pads, same order). */
export const HELI_COUNT = 3;
/** Passengers besides the pilot, so four aboard. */
export const HELI_RIDERS = 3;
/** Seconds a crashed helicopter lies where it fell before it is back on its pad. */
export const HELI_RESPAWN_SEC = 60;

export interface HeliPose { x: number; y: number; z: number; yaw: number; vx: number; vy: number; vz: number }

/** parked: sitting still, on its pad when `at` is null. flying: someone is flying it (it may be on the ground with riders climbing in). wreck: crashed at `at`, back on the pad later. */
/** `at` means: parked, where it sits (null is its pad); wreck, where it fell; flying, the pose a rider takes over from right after a handoff. */
export interface HeliState { phase: "parked" | "flying" | "wreck"; pilot: number; riders: number[]; at: HeliPose | null }

export const padHeli = (): HeliState => ({ phase: "parked", pilot: 0, riders: [], at: null });

export const aboard = (s: HeliState, id: number): boolean => s.pilot === id || s.riders.includes(id);

/** Which helicopter this player is in, or -1. */
export const aboardAny = (all: readonly HeliState[], id: number): number => all.findIndex((s) => aboard(s, id));

/** A message's helicopter index: an integer below HELI_COUNT, 0 when missing (clients and relays from before there were several). */
export const heliIndex = (raw: unknown): number | null => (raw === undefined ? 0 : Number.isInteger(raw) && (raw as number) >= 0 && (raw as number) < HELI_COUNT ? (raw as number) : null);

/** Someone climbs in: the first aboard flies, the next three ride. Null when it is crashed, full, or they are already in. */
export function board(s: HeliState, id: number): HeliState | null {
  if (s.phase === "wreck" || aboard(s, id)) return null;
  if (s.phase === "parked") return { phase: "flying", pilot: id, riders: [], at: s.at };
  return s.riders.length < HELI_RIDERS ? { ...s, riders: [...s.riders, id] } : null;
}

export interface HeliLeave { state: HeliState; /** The rider who now flies, or 0. */ takeover: number }

/** Someone gets out (jumps, climbs down, or drops off the network: `at` null, `grounded` false). A leaving pilot hands the helicopter to the first rider; with nobody left it stays put if it was on the ground and crashes if not. */
export function leave(s: HeliState, id: number, grounded: boolean, at: HeliPose | null): HeliLeave {
  if (!aboard(s, id)) return { state: s, takeover: 0 };
  if (s.pilot !== id) return { state: { ...s, riders: s.riders.filter((r) => r !== id) }, takeover: 0 };
  const where = at ?? s.at;
  const [next, ...rest] = s.riders;
  if (next !== undefined) return { state: { phase: "flying", pilot: next, riders: rest, at }, takeover: next }; // `at` is the pose to continue from, null when it is not known (the new pilot carries on from what they saw)
  return { state: { phase: grounded && where ? "parked" : "wreck", pilot: 0, riders: [], at: where }, takeover: 0 };
}

/** A crashed helicopter that has lain long enough goes back to its pad. */
export const respawn = (s: HeliState): HeliState => (s.phase === "wreck" ? padHeli() : s);

/** Whether `from` is within `range` meters of the helicopter on the ground plane: the check for climbing in. */
export const nearHeli = (x: number, z: number, at: { x: number; z: number }, range: number): boolean => Math.hypot(x - at.x, z - at.z) < range;

export type HeliRole = "none" | "pilot" | "rider";
/**
 * What we are in a state. `leaving`: we got out and the relay has not said so yet, so a state sent before it heard (someone else got out
 * at the same moment) must not put us back in. Cleared by the first state without us.
 */
export function myRole(s: HeliState, id: number, leaving: boolean): { role: HeliRole; leaving: boolean } {
  const role = s.pilot === id ? "pilot" : s.riders.includes(id) ? "rider" : "none";
  return leaving && role !== "none" ? { role: "none", leaving: true } : { role, leaving: false };
}
