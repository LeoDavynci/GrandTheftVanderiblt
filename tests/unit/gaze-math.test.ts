import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { mulberry32 } from "../../src/props/ambientMath";
import { pickGaze, type GazeCfg } from "../../src/npc/gazeMath";

const cfg: GazeCfg = CONFIG.crowd.gaze;
const me = 0; // person 0 stands at the origin facing north (yaw 0)
const ring = (pts: [number, number][]): { xs: number[]; zs: number[]; live: boolean[] } => ({ xs: [0, ...pts.map((p) => p[0])], zs: [0, ...pts.map((p) => p[1])], live: [true, ...pts.map(() => true)] });
const far = { x: 500, z: 500 };

describe("idle gaze", () => {
  it("usually looks at nothing when nothing is around", () => {
    const w = ring([]);
    for (let k = 0; k < 20; k++) expect(pickGaze(me, w.xs, w.zs, w.live, 0, far, false, -1, cfg, mulberry32(k))).toBeNull();
  });

  it("a roll of zero picks nothing (the first weight), a high roll the last candidate", () => {
    const w = ring([[0, 3]]); // someone ahead
    const none = [0, 0.5, 0.5]; let n = 0;
    expect(pickGaze(me, w.xs, w.zs, w.live, 0, far, false, -1, cfg, () => none[n++ % 3]!)).toBeNull();
    const g = pickGaze(me, w.xs, w.zs, w.live, 0, far, false, -1, cfg, () => 0.999)!;
    expect(g.who).toBe(1);
  });

  it("looks at a passerby in front but never at one behind", () => {
    const ahead = ring([[0, 3]]), behind = ring([[0, -3]]);
    expect(pickGaze(me, ahead.xs, ahead.zs, ahead.live, 0, far, false, -1, cfg, () => 0.999)?.who).toBe(1);
    expect(pickGaze(me, behind.xs, behind.zs, behind.live, 0, far, false, -1, cfg, () => 0.999)).toBeNull();
  });

  it("ignores people past passRange and dead slots", () => {
    const w = ring([[0, cfg.passRange + 1], [0, 2]]);
    w.live[2] = false;
    expect(pickGaze(me, w.xs, w.zs, w.live, 0, far, false, -1, cfg, () => 0.999)).toBeNull();
  });

  it("the player draws far more looks when odd", () => {
    const w = ring([]), player = { x: 0, z: 6 };
    const count = (odd: boolean): number => { const rnd = mulberry32(3); let n = 0; for (let k = 0; k < 2000; k++) if (pickGaze(me, w.xs, w.zs, w.live, 0, player, odd, -1, cfg, rnd)?.who === -2) n++; return n; };
    expect(count(true)).toBeGreaterThan(count(false) * 2);
  });

  it("does not look at a player behind them or out of range", () => {
    const w = ring([]);
    expect(pickGaze(me, w.xs, w.zs, w.live, 0, { x: 0, z: -4 }, true, -1, cfg, () => 0.999)).toBeNull();
    expect(pickGaze(me, w.xs, w.zs, w.live, 0, { x: 0, z: cfg.range + 1 }, true, -1, cfg, () => 0.999)).toBeNull();
  });

  it("a companion is picked even when beside or behind", () => {
    const w = ring([[0, -2]]);
    expect(pickGaze(me, w.xs, w.zs, w.live, 0, far, false, 1, cfg, () => 0.999)?.who).toBe(1);
    expect(pickGaze(me, w.xs, w.zs, w.live, 0, far, false, 1, cfg, () => 0.999)?.again).toBe(false);
  });

  it("only an odd player earns a double-take, and the look lasts within the span", () => {
    const w = ring([]), player = { x: 0, z: 6 };
    const rolls = [0.999, 0.5, 0.1]; let n = 0; // pick the last candidate, a middling length, a lucky double-take roll
    const odd = pickGaze(me, w.xs, w.zs, w.live, 0, player, true, -1, cfg, () => rolls[n++]!)!;
    expect(odd.who).toBe(-2); expect(odd.again).toBe(true);
    expect(odd.sec).toBeGreaterThanOrEqual(cfg.sec[0]); expect(odd.sec).toBeLessThanOrEqual(cfg.sec[1]);
    n = 0;
    expect(pickGaze(me, w.xs, w.zs, w.live, 0, player, false, -1, cfg, () => rolls[n++]!)!.again).toBe(false);
  });
});
