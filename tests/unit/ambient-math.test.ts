import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import {
  birdPose, birdsAbroad, mulberry32, nearestTree, newSquirrel, spawnLeaf, stepLeaf, stepSquirrel, type Squirrel,
} from "../../src/props/ambientMath";

const P = CONFIG.ambient;
const tree = { x: 10, z: 0, height: 10, crownRadius: 3 };
const ctx = (px: number, pz: number) => ({ px, pz, rng: mulberry32(1), findTree: () => tree });
const base: Squirrel = { ...newSquirrel(mulberry32(1)), state: "idle", t: 5, x: 0, z: 0 };

describe("squirrel state machine", () => {
  it("is deterministic for a seed", () => {
    expect(mulberry32(7)()).toBe(mulberry32(7)());
  });
  it("freezes when the player is within freeze distance but beyond bolt distance", () => {
    expect(stepSquirrel(base, 0.1, ctx(4, 0), P)).toEqual(base);
  });
  it("bolts toward the nearest tree when the player is very close", () => {
    const s = stepSquirrel(base, 0.1, ctx(-1, 0), P);
    expect(s.state).toBe("flee");
    expect(s.treeX).toBe(10);
    expect(Math.sin(s.heading)).toBeGreaterThan(0.99); // faces east
  });
  it("flees, climbs, vanishes, then respawns away from the player", () => {
    let s = stepSquirrel(base, 0.1, ctx(-1, 0), P);
    const c = ctx(-1, 0);
    for (let i = 0; i < 400 && s.state === "flee"; i++) s = stepSquirrel(s, 0.05, c, P);
    expect(s.state).toBe("climb");
    for (let i = 0; i < 400 && s.state === "climb"; i++) s = stepSquirrel(s, 0.05, c, P);
    expect(s.state).toBe("gone");
    for (let i = 0; i < 400 && s.state === "gone"; i++) s = stepSquirrel(s, 0.05, c, P);
    expect(s.state).toBe("idle");
    const d = Math.hypot(s.x + 1, s.z);
    expect(d).toBeGreaterThanOrEqual(P.spawnMin - 1e-6);
    expect(d).toBeLessThanOrEqual(P.spawnMax + 1e-6);
  });
  it("runs away and vanishes when no tree is near", () => {
    let s = stepSquirrel(base, 0.1, { ...ctx(-1, 0), findTree: () => null }, P);
    expect(s.hasTree).toBe(false);
    for (let i = 0; i < 100 && s.state === "flee"; i++) s = stepSquirrel(s, 0.05, ctx(-1, 0), P);
    expect(s.state).toBe("gone");
  });
  it("never forages into a building", () => {
    const wall = (x: number): boolean => x > 0.05;
    let s: Squirrel = { ...base, state: "forage", t: 5, heading: Math.PI / 2 }; // heading east, wall just ahead
    for (let i = 0; i < 20; i++) s = stepSquirrel(s, 0.1, { ...ctx(40, 0), blocked: wall }, P);
    expect(s.x).toBeLessThanOrEqual(0.05);
  });
  it("vanishes instead of running through a building when it flees with no tree", () => {
    const wall = (x: number): boolean => x > 0.5;
    let s = stepSquirrel({ ...base, x: 0, z: 0 }, 0.1, { ...ctx(-1, 0), findTree: () => null, blocked: wall }, P);
    for (let i = 0; i < 100 && s.state === "flee"; i++) s = stepSquirrel(s, 0.05, { ...ctx(-1, 0), findTree: () => null, blocked: wall }, P);
    expect(s.state).toBe("gone");
    expect(s.x).toBeLessThanOrEqual(0.5);
  });
  it("respawns outside buildings", () => {
    const inside = (x: number): boolean => x > 0; // east half is a building
    const s = stepSquirrel({ ...base, state: "gone", t: 0 }, 0.1, { ...ctx(0, 0), blocked: inside }, P);
    expect(s.x).toBeLessThanOrEqual(0);
  });
  it("respawns when the player leaves it behind", () => {
    const s = stepSquirrel(base, 0.1, ctx(P.leash + 10, 0), P);
    expect(Math.hypot(s.x - (P.leash + 10), s.z)).toBeLessThanOrEqual(P.spawnMax + 1e-6);
  });
});

describe("tree lookup", () => {
  it("returns the nearest tree within range or null", () => {
    expect(nearestTree([tree], 0, 0, 25)).toBe(tree);
    expect(nearestTree([tree], 0, 0, 5)).toBeNull();
  });
});

describe("birds", () => {
  it("fly by day and not by night", () => {
    expect(birdsAbroad(40, P)).toBe(true);
    expect(birdsAbroad(-20, P)).toBe(false);
  });
  it("orbit within the configured radius and altitude, flap in range", () => {
    for (let i = 0; i < P.birdCount; i++) {
      const b = birdPose(i, 12.3, 100, 200, P);
      const r = Math.hypot(b.x - 100, b.z - 200);
      expect(r).toBeGreaterThanOrEqual(P.radiusMin - 1e-6);
      expect(r).toBeLessThanOrEqual(P.radiusMax + 1e-6);
      expect(b.y).toBeGreaterThan(P.altMin - 2.01);
      expect(b.y).toBeLessThan(P.altMax + 2.01);
      expect(b.flap).toBeGreaterThanOrEqual(-0.6 - 1e-9);
      expect(b.flap).toBeLessThanOrEqual(1 + 1e-9);
    }
  });
});

describe("leaves", () => {
  it("spawn in the crown and fall until they land", () => {
    expect(stepLeaf(spawnLeaf({ ...tree, color: [0.6, 0.2, 0.1] }, 5, mulberry32(3)), 0.1, 0, { fallSpeed: 1, sway: 1 }).leaf.color).toEqual([0.6, 0.2, 0.1]); // keeps its tree color
    let l = spawnLeaf(tree, 5, mulberry32(3));
    expect(Math.hypot(l.x - tree.x, l.z - tree.z)).toBeLessThanOrEqual(tree.crownRadius);
    expect(l.y).toBeCloseTo(13);
    let landed = false;
    for (let i = 0; i < 5000 && !landed; i++) { const r = stepLeaf(l, 0.05, 5, P); l = r.leaf; landed = r.landed; }
    expect(landed).toBe(true);
    expect(l.y).toBeLessThanOrEqual(5);
  });
});
