import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { pedalAt, ridePose } from "../../src/player/rideFit";

const B = CONFIG.riderBody;

/** Forward kinematics of the rig, side view. */
const end = (z: number, y: number, first: number, a: number, second: number, b: number) =>
  ({ z: z + a * Math.sin(first) + b * Math.sin(second), y: y - a * Math.cos(first) - b * Math.cos(second) });

describe("rider fit", () => {
  for (const kind of ["bike", "scooter"] as const) {
    it(`${kind}: hands reach the grips and soles meet their support all the way round`, () => {
      const M = CONFIG.rideModel[kind];
      for (let crank = 0; crank < Math.PI * 2; crank += 0.4) {
        const p = ridePose(kind, crank), hipY = B.hipY + p.drop;
        const sz = p.shiftZ + B.shoulder * Math.sin(p.lean), sy = hipY + B.shoulder * Math.cos(p.lean), arm = p.armL - p.lean;
        const hand = end(sz, sy, arm, B.upperArm, arm + p.elbowL, B.forearm);
        expect(hand.z).toBeCloseTo(M.gripZ, 2); expect(hand.y).toBeCloseTo(M.gripY, 2);
        const ankle = end(p.shiftZ, hipY, p.legR, B.thigh, p.legR - p.kneeR, B.shin);
        const rest = kind === "bike" ? { y: pedalAt(crank, 1).y + 0.01, z: pedalAt(crank, 1).z }
          : { y: CONFIG.rideModel.scooter.deckY + 0.02, z: CONFIG.rideModel.scooter.rearFootZ };
        expect(ankle.y - B.ankle).toBeCloseTo(rest.y, 2); expect(ankle.z + B.footAhead).toBeCloseTo(rest.z, 2);
      }
    });
  }
});
