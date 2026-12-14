import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { zipLaunch } from "../../src/player/funMoves";
import { newWebTrack, remoteWebState } from "../../src/player/remoteWebPose";
import type { NetWeb } from "../../src/net/protocol";

const web = (mode: 1 | 2 | 3, zip?: NetWeb["zip"]): NetWeb => ({ mode, hand: 1, tilt: 1, ax: 30, ay: 2, az: 0, ...(zip ? { zip } : {}) });

describe("remote web poses", () => {
  it("shows the catch leaning at the anchor, then the fling with the same flight time the player has", () => {
    const tr = newWebTrack();
    expect(remoteWebState(tr, web(2), undefined, 0, 0, 0, 0, 0, 0.05).web).toBe("zip");
    const f = remoteWebState(tr, web(3, "flip"), undefined, 0, 0, 0, 20, 0, 0.05);
    expect(f.web).toBe("squirrel");
    expect(f.zipSec).toBeCloseTo(zipLaunch({ x: 0, y: 0, z: 0 }, { x: 30, y: 2, z: 0 }, CONFIG.student.gravity).sec);
    expect(f.zipFlip).toBe(true);
    expect(f.zipT).toBe(0);
    const later = remoteWebState(tr, web(3, "fling"), undefined, 10, 1, 0, 20, 0, 0.1); // the flip bit is gone while rolling: keep what we saw
    expect(later.zipT).toBeCloseTo(0.1); expect(later.zipFlip).toBe(true); expect(later.zipSec).toBe(f.zipSec);
  });
  it("a plain superman (leaping off a ride) has no flight time", () => {
    const s = remoteWebState(newWebTrack(), web(3), undefined, 0, 0, 0, 0, 0, 0.05);
    expect(s.web).toBe("squirrel"); expect(s.zipSec).toBeUndefined();
  });
  it("plays a flip from when it is first seen, then stops when it ends", () => {
    const tr = newWebTrack();
    expect(remoteWebState(tr, null, 2, 0, 0, 0, 0, 0, 0.05)).toEqual({ tumbleP: 0, flip: 2 });
    expect(remoteWebState(tr, null, 2, 0, 0, 0, 0, 0, CONFIG.avatar.releaseFlip.sec / 2).tumbleP).toBeCloseTo(0.5);
    expect(remoteWebState(tr, null, 2, 0, 0, 0, 0, 0, 5).tumbleP).toBe(1);
    expect(remoteWebState(tr, null, undefined, 0, 0, 0, 0, 0, 0.05)).toEqual({});
  });
});
