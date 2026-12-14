// Pure: turns the web and flip bits another player sends into the same avatar web poses the player sees on themselves.
import { CONFIG } from "../core/config";
import type { NetRoll, NetWeb } from "../net/protocol";
import type { AvatarState } from "./avatarAnim";
import { zipLaunch } from "./funMoves";

const A = CONFIG.avatar, FM = CONFIG.funMode;

/** What we remember about one remote player's web between snapshots. */
export interface WebTrack {
  mode: number; t: number; // web mode (0 none, 1 swing, 2 zip catch, 3 flying) and seconds in it
  zipSec: number; zipFlip: boolean; // the zip fling's flight time (0 for a plain superman) and whether it somersaults
  roll: NetRoll | null; rollT: number; // the flip in progress and seconds into it
}

export const newWebTrack = (): WebTrack => ({ mode: 0, t: 0, zipSec: 0, zipFlip: false, roll: null, rollT: 0 });

/** A flip's length: the landing roll and double jump flip are front flips of about tumble.sec, the rest are release flips. */
const rollSec = (k: NetRoll): number => (k === 0 ? A.tumble.sec : A.releaseFlip.sec);

/**
 * Advance the track dt seconds with the newest web and roll, from a player whose feet are at (x, y, z). Returns the avatar
 * fields to add to their state. The fling's flight time is worked out from where they were when it started, as the player's own was.
 */
export function remoteWebState(tr: WebTrack, web: NetWeb | null, roll: NetRoll | undefined, x: number, y: number, z: number, speed: number, vy: number, dt: number): Partial<AvatarState> {
  const mode = web?.mode ?? 0;
  if (mode !== tr.mode) {
    if (mode === 3) { // just started flying: a zip fling toward the anchor, or a plain superman
      tr.zipSec = web!.zip ? zipLaunch({ x, y, z }, { x: web!.ax, y: web!.ay, z: web!.az }, CONFIG.student.gravity).sec : 0;
      tr.zipFlip = web!.zip === "flip";
    }
    tr.mode = mode; tr.t = 0;
  } else tr.t += dt;
  if (mode === 3 && web!.zip && !tr.zipSec) { tr.zipSec = zipLaunch({ x, y, z }, { x: web!.ax, y: web!.ay, z: web!.az }, CONFIG.student.gravity).sec; tr.zipFlip = web!.zip === "flip"; } // joined mid-fling
  if (roll === undefined) tr.roll = null;
  else if (roll !== tr.roll) { tr.roll = roll; tr.rollT = 0; }
  else tr.rollT += dt;
  const out: Partial<AvatarState> = {};
  if (tr.roll !== null) { out.tumbleP = Math.min(1, tr.rollT / rollSec(tr.roll)); out.flip = tr.roll; }
  if (!web) return out;
  const base = { webHand: web.hand, webTilt: web.tilt, webSpeed: Math.min(1, Math.hypot(speed, vy) / FM.swing.poseFullSpeed) };
  if (mode === 1) return { ...out, ...base, web: "swing" };
  if (mode === 2) return { ...out, ...base, web: "zip", zipAim: Math.atan2(web.ay - (y + CONFIG.student.height * 0.73), Math.max(0.1, Math.hypot(web.ax - x, web.az - z))) };
  return tr.zipSec
    ? { ...out, ...base, web: "squirrel", zipT: tr.t, zipSec: tr.zipSec, zipFlip: tr.zipFlip }
    : { ...out, ...base, web: "squirrel", zipT: tr.t + A.squirrel.shootSec }; // a plain superman: arms already ahead
}
