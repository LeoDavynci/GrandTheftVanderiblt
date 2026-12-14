import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { avatarPose, type AvatarState } from "../../src/player/avatarAnim";
import { mountedStrike } from "../../src/player/mountedStrike";

describe("mounted strikes", () => {
  it("chooses the camera side relative to the bike heading", () => {
    const heading = 2 * Math.PI - 0.25;
    expect(mountedStrike("slap", heading, 0.5)).toBe("slapRight");
    expect(mountedStrike("kick", heading, heading - 1)).toBe("kickLeft");
  });

  it("moves the striking limb while the opposite limb keeps its riding pose", () => {
    const riding: AvatarState = { mode: "walk", speed: 4, grounded: true, vy: 0, slide: false, ride: "bike", phase: 0, time: 0, climbT: 0 };
    const base = avatarPose(riding);
    const elapsed = CONFIG.avatar.mountedStrike.contactSec;
    const slap = avatarPose({ ...riding, mountedStrike: { kind: "slapLeft", elapsed } });
    expect(slap.armL).not.toBe(base.armL);
    expect(slap.armR).toBe(base.armR);
    const kick = avatarPose({ ...riding, mountedStrike: { kind: "kickRight", elapsed } });
    expect(kick.legR).not.toBe(base.legR);
    expect(kick.legL).toBe(base.legL);
  });
});
