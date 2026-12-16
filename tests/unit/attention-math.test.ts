import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { mulberry32 } from "../../src/props/ambientMath";
import { glanceToward, planReactions, type AttentionCfg, type Listener } from "../../src/npc/attentionMath";

const cfg: AttentionCfg = CONFIG.crowd.attention;
const at = (i: number, x: number, z = 0): Listener => ({ i, x, z });
const bop = { kind: "bop" as const, x: 0, z: 0, strength: 1 };

describe("who reacts", () => {
  it("ignores people out of reach", () => {
    expect(planReactions(bop, [at(0, cfg.kinds.bop.range + 1)], cfg, () => 0)).toEqual([]);
  });

  it("a weaker event carries less far", () => {
    const who = [at(0, 8)];
    expect(planReactions(bop, who, cfg, () => 0)).toHaveLength(1);
    expect(planReactions({ ...bop, strength: 0.1 }, who, cfg, () => 0)).toHaveLength(0);
  });

  it("never turns more than max people, nearest first", () => {
    const who = Array.from({ length: 30 }, (_, i) => at(i, 1 + i * 0.2));
    const out = planReactions(bop, who, { ...cfg, max: 5 }, () => 0);
    expect(out).toHaveLength(5);
    expect(out.map((p) => p.i)).toEqual([0, 1, 2, 3, 4]);
  });

  it("reaction odds fall with distance", () => {
    const rnd = mulberry32(7);
    const count = (d: number): number => planReactions(bop, Array.from({ length: 400 }, (_, i) => at(i, d, 0)), { ...cfg, max: 1000, spread: { ...cfg.spread, odds: 0 } }, rnd).length;
    expect(count(1)).toBeGreaterThan(count(cfg.kinds.bop.range * 0.95) * 1.5);
  });

  it("close people stop for a bop, kinds with stop 0 only look", () => {
    expect(planReactions(bop, [at(0, 1)], cfg, () => 0)[0]!.reaction).toBe("stop");
    const quiet = { ...cfg, kinds: { ...cfg.kinds, bop: { ...cfg.kinds.bop, stop: 0 } } };
    expect(planReactions(bop, [at(0, 1)], quiet, () => 0)[0]!.reaction).toBe("look");
  });

  it("farther people take longer to react", () => {
    const [near, far] = planReactions(bop, [at(0, 2), at(1, 10)], cfg, () => 0);
    expect(far!.delay).toBeGreaterThan(near!.delay);
    expect(near!.delay).toBeCloseTo(cfg.baseDelay + 2 * cfg.delayPerM);
  });

  it("a failed odds roll means no reaction, and a point blank pass lasts the shortest stop", () => {
    expect(planReactions(bop, [at(0, 1)], cfg, () => 0.999)).toEqual([]);
    expect(planReactions(bop, [at(0, 0)], cfg, () => 0)[0]!.sec).toBeCloseTo(cfg.stopSec[0]);
  });
});

describe("spreading the word", () => {
  it("a neighbor of someone who stopped looks too, later than they did", () => {
    const out = planReactions(bop, [at(0, 2), at(1, 2, 3)], { ...cfg, kinds: { ...cfg.kinds, bop: { ...cfg.kinds.bop, range: 3 } } }, () => 0);
    const first = out.find((p) => p.i === 0)!, copy = out.find((p) => p.i === 1)!;
    expect(first.reaction).toBe("stop");
    expect(copy.reaction).toBe("look");
    expect(copy.delay).toBeGreaterThanOrEqual(first.delay + cfg.spread.delay);
  });

  it("does not spread past the cap or to people far from the one who stopped", () => {
    const who = [at(0, 1), at(1, 1, cfg.spread.range + 5)];
    const small = { ...cfg, kinds: { ...cfg.kinds, bop: { ...cfg.kinds.bop, range: 2 } } };
    expect(planReactions(bop, who, small, () => 0).map((p) => p.i)).toEqual([0]);
    expect(planReactions(bop, [at(0, 1), at(1, 1.5)], { ...cfg, max: 1 }, () => 0)).toHaveLength(1);
  });
});

describe("head turn", () => {
  it("turns toward the spot, right is positive", () => {
    expect(glanceToward(0, 0, 0, 10, 10, 1)).toBeCloseTo(Math.PI / 4); // facing north, spot north east
    expect(glanceToward(0, 0, 0, -10, 10, 1)).toBeCloseTo(-Math.PI / 4);
  });
  it("holds within the clamp, whichever way is shorter", () => {
    expect(glanceToward(0, 0, 0, 10, 0, 1)).toBe(1);
    expect(glanceToward(0, 0, 0, -10, 0, 1)).toBe(-1);
    expect(glanceToward(3, 0, 0, -1, -10, 1)).toBeCloseTo(0.2413, 3); // wraps across +-PI
  });
});
