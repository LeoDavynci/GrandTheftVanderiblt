// Pure: drift score accumulator and campus-themed titles for sliding a car.
import { CONFIG } from "../core/config";
import type { CarState } from "./carPhysics";

const D = CONFIG.carPhysics.driftScore;

export interface DriftState {
  active: boolean;
  score: number;
  peakAngleDeg: number;
  sec: number;
  graceT: number;
  settledScore: number;
  settledTitle: string;
  settledAge: number;
}

export function newDriftState(): DriftState {
  return { active: false, score: 0, peakAngleDeg: 0, sec: 0, graceT: 0, settledScore: 0, settledTitle: "", settledAge: Infinity };
}

/** Silly campus drift title for a drift score. */
export function driftTitle(score: number): string {
  if (score >= 2000) return "COMMODORE HONORS DRIFT";
  if (score >= 1000) return "MAGNA CUM SLIDE";
  if (score >= 500) return "DEAN'S LIST DRIFT";
  if (score >= 200) return "ACADEMIC PROBATION DRIFT";
  return "PARKING TICKET DRIFT";
}

/** Step the drift score tracker from the car's current physics state. */
export function driftStep(s: DriftState, car: Pick<CarState, "vLong" | "vLat" | "skidF" | "skidR"> | null, dt: number): DriftState {
  let { active, score, peakAngleDeg, sec, graceT, settledScore, settledTitle, settledAge } = s;
  if (settledAge < D.fadeSec) settledAge += dt;
  if (!car) {
    if (score >= D.minShowScore) {
      settledScore = Math.round(score);
      settledTitle = driftTitle(settledScore);
      settledAge = 0;
    }
    return { active: false, score: 0, peakAngleDeg: 0, sec: 0, graceT: 0, settledScore, settledTitle, settledAge };
  }
  const sp = Math.hypot(car.vLong, car.vLat);
  const ang = sp > 0.5 ? Math.abs(Math.atan2(car.vLat, Math.max(Math.abs(car.vLong), 0.5))) : 0;
  const drifting = sp >= D.minSpeed && ang >= D.minAngleRad && Math.max(car.skidF, car.skidR) >= D.minSkid;
  if (drifting) {
    active = true;
    score += ang * sp * D.pointsPerSec * dt;
    peakAngleDeg = Math.max(peakAngleDeg, (ang * 180) / Math.PI);
    sec += dt;
    graceT = D.graceSec;
    return { active, score, peakAngleDeg, sec, graceT, settledScore, settledTitle, settledAge };
  }
  if (score > 0) {
    graceT -= dt;
    if (graceT <= 0) {
      if (score >= D.minShowScore) {
        settledScore = Math.round(score);
        settledTitle = driftTitle(settledScore);
        settledAge = 0;
      }
      return { active: false, score: 0, peakAngleDeg: 0, sec: 0, graceT: 0, settledScore, settledTitle, settledAge };
    }
    return { active: false, score, peakAngleDeg, sec, graceT, settledScore, settledTitle, settledAge };
  }
  return { active: false, score: 0, peakAngleDeg: 0, sec: 0, graceT: 0, settledScore, settledTitle, settledAge };
}
