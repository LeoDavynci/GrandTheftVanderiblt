import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { findChatPairsGrid, keepRightPush, separationPushGrid } from "../../src/npc/flowMath";
import { SpatialGrid } from "../../src/npc/grid";
import { mulberry32 } from "../../src/props/ambientMath";
import { findChatPairs, separationPush } from "../../src/props/crowdMath";

/** n people scattered over a square of side m, about a fifth gone, some stacked exactly on another, positions negative as well as positive. */
function crowd(n: number, m: number, seed: number): { xs: number[]; zs: number[]; live: boolean[] } {
  const r = mulberry32(seed), xs: number[] = [], zs: number[] = [], live: boolean[] = [];
  for (let i = 0; i < n; i++) {
    const stack = i > 2 && r() < 0.03;
    xs.push(stack ? xs[i - 1]! : (r() - 0.5) * m); zs.push(stack ? zs[i - 1]! : (r() - 0.5) * m); live.push(r() > 0.2);
  }
  return { xs, zs, live };
}
const bruteNear = (xs: number[], zs: number[], live: boolean[], x: number, z: number, r: number): number[] =>
  xs.map((_, j) => j).filter((j) => live[j] && Math.hypot(xs[j]! - x, zs[j]! - z) <= r);

describe("spatial grid", () => {
  it("finds exactly who is in range, lowest index first, at any radius", () => {
    for (const seed of [1, 2, 3]) {
      const { xs, zs, live } = crowd(250, 70, seed), grid = new SpatialGrid(4, 250), out: number[] = [];
      grid.rebuild(xs, zs, live);
      const r = mulberry32(seed + 9);
      for (let q = 0; q < 200; q++) {
        const x = (r() - 0.5) * 80, z = (r() - 0.5) * 80, rad = 0.5 + r() * 9, n = grid.query(x, z, rad, out);
        expect(out.slice(0, n)).toEqual(bruteNear(xs, zs, live, x, z, rad));
      }
    }
  });
  it("handles an empty crowd and rebuilds when people move", () => {
    const grid = new SpatialGrid(4, 4), out: number[] = [];
    grid.rebuild([0, 1, 2, 3], [0, 0, 0, 0], [false, false, false, false]);
    expect(grid.query(0, 0, 50, out)).toBe(0);
    const xs = [0, 1, 20, 3], zs = [0, 0, 0, 0];
    grid.rebuild(xs, zs, [true, true, true, true]);
    expect(out.slice(0, grid.query(0, 0, 5, out))).toEqual([0, 1, 3]);
    xs[3] = 40; grid.rebuild(xs, zs, [true, true, true, true]);
    expect(out.slice(0, grid.query(0, 0, 5, out))).toEqual([0, 1]);
  });
});

describe("same answers as the brute force loops", () => {
  it("separation push is identical for everyone", () => {
    for (const seed of [4, 5]) {
      const { xs, zs, live } = crowd(160, 40, seed), grid = new SpatialGrid(CONFIG.crowd.grid.cell, 160), scratch: number[] = [], out = { x: 0, z: 0 };
      grid.rebuild(xs, zs, live);
      for (let i = 0; i < xs.length; i++) {
        separationPushGrid(i, xs, zs, grid, CONFIG.crowd.sepRadius, scratch, out);
        expect(out).toEqual(separationPush(i, xs, zs, live, CONFIG.crowd.sepRadius));
      }
    }
  });
  it("chat pairs are identical for the same random stream", () => {
    for (const seed of [6, 7, 8]) {
      const { xs, zs, live } = crowd(160, 40, seed), grid = new SpatialGrid(CONFIG.crowd.grid.cell, 160), scratch: number[] = [];
      const eligible = live.map((l, i) => l && i % 5 !== 0);
      grid.rebuild(xs, zs, live);
      for (const chance of [0.05, 0.5, 1]) {
        expect(findChatPairsGrid(xs, zs, eligible, grid, 2.2, chance, mulberry32(seed), scratch)).toEqual(findChatPairs(xs, zs, eligible, 2.2, chance, mulberry32(seed)));
      }
    }
  });
});

describe("keep right", () => {
  const cfg = CONFIG.crowd.flow, out = { x: 0, z: 0 }, scratch: number[] = [];
  /** people given as [x, z, yaw, speed]. */
  const push = (people: [number, number, number, number][], i = 0): { x: number; z: number } => {
    const xs = people.map((p) => p[0]), zs = people.map((p) => p[1]), grid = new SpatialGrid(4, people.length);
    grid.rebuild(xs, zs, people.map(() => true));
    keepRightPush(i, xs, zs, people.map((p) => p[2]), people.map((p) => p[3]), grid, cfg, scratch, out);
    return { ...out };
  };
  const mag = (p: { x: number; z: number }): number => Math.hypot(p.x, p.z);
  it("two people heading at each other each edge to their own right, so they pass on opposite sides", () => {
    const a = push([[0, 0, 0, 1.5], [0, 4, Math.PI, 1.5]], 0), b = push([[0, 0, 0, 1.5], [0, 4, Math.PI, 1.5]], 1);
    expect(a.x).toBeGreaterThan(0.1); expect(a.z).toBeCloseTo(0);   // facing north: right is east
    expect(b.x).toBeLessThan(-0.1); expect(b.z).toBeCloseTo(0);     // facing south: right is west
  });
  it("pushes harder the closer they are", () => {
    expect(push([[0, 0, 0, 1.5], [0, 1.5, Math.PI, 1.5]]).x).toBeGreaterThan(push([[0, 0, 0, 1.5], [0, 4, Math.PI, 1.5]]).x);
  });
  it("leaves alone people going the same way, behind, well off to the side, too far or standing still", () => {
    expect(mag(push([[0, 0, 0, 1.5], [0, 3, 0, 1.5]]))).toBe(0);
    expect(mag(push([[0, 0, 0, 1.5], [0, -3, Math.PI, 1.5]]))).toBe(0);
    expect(mag(push([[0, 0, 0, 1.5], [cfg.width + 0.5, 3, Math.PI, 1.5]]))).toBe(0);
    expect(mag(push([[0, 0, 0, 1.5], [0, cfg.look + 1, Math.PI, 1.5]]))).toBe(0);
    expect(mag(push([[0, 0, 0, 1.5], [0, 3, Math.PI, 0.1]]))).toBe(0);
    expect(mag(push([[0, 0, 0, 0.1], [0, 3, Math.PI, 1.5]]))).toBe(0);
  });
  it("never pushes more than push meters", () => {
    const p = push([[0, 0, 0, 1.5], [0, 0.2, Math.PI, 1.5], [0.1, 0.5, Math.PI, 1.5]]);
    expect(Math.hypot(p.x, p.z)).toBeLessThanOrEqual(cfg.push + 1e-9);
  });
});
