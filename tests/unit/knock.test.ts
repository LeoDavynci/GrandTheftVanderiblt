import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { flightSec, knockAt, launch, ragdollPose, restFor } from "../../src/player/knock";

describe("knockdown", () => {
  it("jab flies back, slap flies to the attacker's left, uppercut flies up", () => {
    const [jab, upper, slap] = [0, 1, 2].map((m) => launch(m, 0)); // attacker faces north (+z), their left is west (-x)
    expect(jab!.z).toBeGreaterThan(4);
    expect(slap!.x).toBeLessThan(-4);
    expect(Math.abs(upper!.z)).toBeLessThan(2);
    expect(knockAt(1, flightSec(1) / 2, 0).y).toBeGreaterThan(2);
    expect(launch(0, Math.PI / 2).x).toBeGreaterThan(4); // facing east
  });
  it("a car throws farther than any punch", () => {
    const far = (m: number) => Math.hypot(launch(m, 0).x, launch(m, 0).z) * flightSec(m);
    expect(far(CONFIG.avatar.ram.launch)).toBeGreaterThan(2 * Math.max(far(0), far(1), far(2)));
  });
  it("faster people get up sooner", () => {
    expect(restFor(0)).toBe(CONFIG.avatar.knock.groundMaxSec);
    expect(restFor(0.7)).toBeLessThan(restFor(0.3));
    expect(restFor(1)).toBe(0);
  });
  it("lands on the back and ends standing", () => {
    for (let m = 0; m < CONFIG.avatar.knock.launch.length; m++) {
      const rest = CONFIG.avatar.knock.groundMaxSec, total = flightSec(m) + rest;
      expect(Math.cos(ragdollPose(m, flightSec(m) + 0.2, rest).tumble)).toBeCloseTo(0, 3);
      expect(ragdollPose(m, total, rest).tumble).toBeCloseTo(0, 6);
      expect(knockAt(m, total, rest).done).toBe(true);
      expect(knockAt(m, flightSec(m), 0).done).toBe(true); // popping straight up
    }
  });
});
