import { NullEngine, Scene } from "@babylonjs/core";
import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { boltFrom, mulberry32, newSquirrel } from "../../src/props/ambientMath";
import {
  lawnSpot, makeLawns, newRabbit, newRaptor, onLawn, rabbitPose, raptorKindFor, raptorWings, stepRabbit, stepRaptor,
  type Prey, type Rabbit, type Raptor, type RaptorCtx, type RaptorEvent,
} from "../../src/props/wildlifeMath";
import { buildWildlifeMeshes } from "../../src/world/wildlifeMesh";

const RB = CONFIG.wildlife.rabbits, RP = CONFIG.wildlife.raptors;
const square = (cx: number, cz: number, h: number): [number, number][] => [[cx - h, cz - h], [cx + h, cz - h], [cx + h, cz + h], [cx - h, cz + h]];
const lawns = makeLawns([square(0, 30, 25)]); // a big lawn north of the player at the origin

describe("lawns", () => {
  it("knows what is lawn and spawns only on it", () => {
    expect(onLawn(lawns, 0, 30)).toBe(true);
    expect(onLawn(lawns, 0, -30)).toBe(false);
    const rng = mulberry32(3);
    for (let i = 0; i < 50; i++) {
      const p = lawnSpot(lawns, 0, 0, 15, 50, rng);
      if (p) expect(onLawn(lawns, p.x, p.z)).toBe(true);
    }
    expect(lawnSpot([], 0, 0, 15, 50, rng)).toBeNull();
  });
});

describe("rabbits", () => {
  const ctx = (px: number, pz: number, fear = 1) => ({ px, pz, fear, lawns, rng: mulberry32(7) });
  const placed = (x: number, z: number): Rabbit => ({ ...newRabbit(mulberry32(1)), state: "graze", t: 2, x, z });

  it("appear on a lawn and stay within it while hopping about", () => {
    let r = newRabbit(mulberry32(2));
    const c = ctx(0, 0);
    for (let k = 0; k < 600; k++) r = stepRabbit(r, 0.1, c, RB);
    expect(r.state).not.toBe("gone");
    for (let k = 0; k < 3000; k++) { r = stepRabbit(r, 0.05, c, RB); expect(Number.isFinite(r.x + r.z)).toBe(true); }
    expect(onLawn(lawns, r.x, r.z)).toBe(true);
  });

  it("freeze when the player comes near, then bolt zig-zagging when very near", () => {
    let r = stepRabbit(placed(0, 30), 0.1, ctx(0, 30 - RB.freezeDist + 1), RB);
    expect(r.state).toBe("freeze");
    expect(rabbitPose(r, 0, RB).squash).toBeLessThan(1);
    r = stepRabbit(r, 0.1, ctx(0, 30 - RB.boltDist + 1), RB);
    expect(r.state).toBe("bolt");
    const headings = new Set<number>(), c = ctx(0, 30 - RB.boltDist + 1);
    const d0 = Math.hypot(r.x - c.px, r.z - c.pz);
    for (let k = 0; k < 20; k++) { r = stepRabbit(r, 0.1, c, RB); headings.add(Math.round(r.heading * 100)); }
    expect(headings.size).toBeGreaterThan(1); // it cut sideways at least once
    expect(Math.hypot(r.x - c.px, r.z - c.pz)).toBeGreaterThan(d0 + 5);
    for (let k = 0; k < 40 && r.state === "bolt"; k++) r = stepRabbit(r, 0.1, c, RB);
    expect(r.state).toBe("freeze"); // a sprint ends in a freeze, not a vanishing act
  });

  it("barely mind a squirrel", () => {
    const r = stepRabbit(placed(0, 30), 0.1, ctx(0, 30 - RB.freezeDist + 1, RB.squirrelFearMul), RB);
    expect(r.state).toBe("graze");
  });

  it("draw a hop arc and a twisting binky", () => {
    const hop = rabbitPose({ ...placed(0, 30), state: "hop", t: RB.hopSec / 2 }, 0, RB);
    expect(hop.lift).toBeCloseTo(RB.hopHeight, 5);
    const binky = rabbitPose({ ...placed(0, 30), state: "binky", t: RB.binkySec * 0.75 }, 0, RB);
    expect(binky.lift).toBeGreaterThan(0);
    expect(Math.abs(binky.twist)).toBeGreaterThan(0.5);
  });
});

describe("birds of prey", () => {
  const flat = () => 0;
  const base = (prey: Prey[], night = false, seed = 5): RaptorCtx => ({ px: 0, pz: 0, night, groundAt: flat, prey, perches: [{ x: 10, z: 10, height: 12 }], rng: mulberry32(seed) });
  /** Run until an event of this kind or the step budget runs out. Hunting is forced by a rate of 1. */
  const P = { ...RP, falcon: { ...RP.falcon, huntRate: 1e6, perchRate: 0, callRate: 0 }, owl: { ...RP.owl, huntRate: 1e6, perchRate: 0, callRate: 0 } };
  function runUntil(r: Raptor, c: RaptorCtx, kind: RaptorEvent["kind"], steps = 4000): { r: Raptor; events: RaptorEvent[] } {
    const events: RaptorEvent[] = [];
    for (let k = 0; k < steps; k++) {
      const out = stepRaptor(r, 0.05, c, P);
      r = out.r;
      if (out.ev) { events.push(out.ev); if (out.ev.kind === kind) break; }
    }
    return { r, events };
  }

  it("falcons fly by day and owls by night", () => {
    expect(raptorKindFor(false)).toBe("falcon");
    expect(raptorKindFor(true)).toBe("owl");
    const day = runUntil(newRaptor(mulberry32(1)), base([]), "spot", 800).r;
    expect(day.kind).toBe("falcon");
    const night = runUntil(newRaptor(mulberry32(1)), base([], true), "spot", 800).r;
    expect(night.kind).toBe("owl");
  });

  it("spot, circle, dive and always miss", () => {
    const prey: Prey[] = [{ id: "s0", x: 3, y: 0, z: 4 }];
    const { r, events } = runUntil(newRaptor(mulberry32(2)), base(prey), "miss");
    expect(events.map((e) => e.kind)).toEqual(expect.arrayContaining(["spot", "dive", "miss"]));
    expect(r.state).toBe("climb");
    expect(r.cool).toBeGreaterThan(0);
    expect(r.y).toBeGreaterThan(0.3); // pulled up off the grass
  });

  it("give up when the player squirrel reaches cover", () => {
    const prey: Prey[] = [{ id: "player", x: 3, y: 0, z: 4, safe: false }];
    let { r } = runUntil(newRaptor(mulberry32(3)), base(prey), "spot");
    expect(r.state).toBe("stalk");
    prey[0]!.safe = true;
    const out = runUntil(r, base(prey), "abort", 400);
    r = out.r;
    expect(out.events.at(-1)?.kind).toBe("abort");
    expect(out.events.some((e) => e.kind === "miss")).toBe(false);
  });

  it("leave when their shift ends", () => {
    let r = newRaptor(mulberry32(4));
    for (let k = 0; k < 2000 && r.state === "gone"; k++) r = stepRaptor(r, 0.05, base([]), P).r;
    expect(r).toMatchObject({ kind: "falcon", state: "soar" });
    r = stepRaptor(r, 0.05, base([], true), P).r;
    expect(r.state).toBe("leave");
    for (let k = 0; k < 400; k++) r = stepRaptor(r, 0.05, base([], true), P).r;
    expect(r.state).toBe("gone");
  });

  it("perch on a tree crown with folded wings", () => {
    const perchy = { ...RP, falcon: { ...RP.falcon, huntRate: 0, perchRate: 1e6, callRate: 0 } };
    let r = newRaptor(mulberry32(6)), ev: RaptorEvent | null = null;
    for (let k = 0; k < 4000 && ev?.kind !== "perch"; k++) ({ r, ev } = stepRaptor(r, 0.05, base([]), perchy));
    expect(r.state).toBe("perch");
    expect(r.y).toBeCloseTo(12 * 0.95, 3);
    expect(raptorWings(r, 1, 4, 0).perched).toBe(true);
  });
});

describe("ambient squirrels", () => {
  it("bolt for a tree, or straight away from the alarm with none", () => {
    const s = { ...newSquirrel(mulberry32(1)), state: "forage" as const, x: 0, z: 0 };
    expect(boltFrom(s, 5, 0, { x: 0, z: 3, height: 8, crownRadius: 3 }, CONFIG.ambient)).toMatchObject({ state: "flee", hasTree: true });
    const away = boltFrom(s, 5, 0, null, CONFIG.ambient);
    expect(away.hasTree).toBe(false);
    expect(Math.sin(away.heading)).toBeLessThan(-0.9); // west, away from the alarm in the east
  });
});

describe("wildlife meshes", () => {
  it("build rabbits, falcons and owls with finite geometry", () => {
    const m = buildWildlifeMeshes(new Scene(new NullEngine()));
    for (const mesh of [m.rabbit, m.falcon.fly, m.falcon.wings, m.falcon.perched, m.owl.fly, m.owl.wings, m.owl.perched]) {
      const pos = mesh.getVerticesData("position")!;
      expect(pos.length).toBeGreaterThan(9);
      expect(pos.every(Number.isFinite)).toBe(true);
    }
  });
});
