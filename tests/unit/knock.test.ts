import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { flightSec, knockAt, launch, ragdollPose } from "../../src/player/knock";

describe("knockdown", () => {
  it("jab flies back, slap flies to the attacker's left, uppercut flies up", () => {
    const [jab, upper, slap] = [0, 1, 2].map((m) => launch(m, 0)); // attacker faces north (+z), their left is west (-x)
    expect(jab!.z).toBeGreaterThan(4);
    expect(slap!.x).toBeLessThan(-4);
    expect(Math.abs(upper!.z)).toBeLessThan(2);
    expect(knockAt(1, flightSec(1) / 2).y).toBeGreaterThan(2);
    expect(launch(0, Math.PI / 2).x).toBeGreaterThan(4); // facing east
  });
  it("lands on the back and ends standing", () => {
    for (let m = 0; m < 3; m++) {
      const total = flightSec(m) + CONFIG.avatar.knock.groundSec;
      expect(Math.cos(ragdollPose(m, flightSec(m) + 0.5).tumble)).toBeCloseTo(0, 3);
      expect(ragdollPose(m, total).tumble).toBeCloseTo(0, 6);
      expect(knockAt(m, total).done).toBe(true);
    }
  });
});
