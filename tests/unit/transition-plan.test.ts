import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { SLOTS, type ModeId } from "../../src/ui/hotbarMath";
import {
  advanceRun, dropOffset, hopArc, isVehicle, landState, launchState, morphScale, planSec, popScale, startRun, stepSec, transitionPlan, webSpinYaw, throwPhase, throwArm, throwFlight, zoomK, liftP, type Step,
} from "../../src/systems/transitionPlan";

const MODES = SLOTS.map((s) => s.id);
const kinds = (steps: Step[]): string[] => steps.map((s) => (s.kind === "web" ? `web ${s.on ? "on" : "off"}` : s.kind === "morph" ? `morph ${s.to}` : "vehicle" in s ? `${s.kind} ${s.vehicle}` : s.kind));

describe("transition plan", () => {
  it("has no steps for staying put", () => {
    for (const m of MODES) expect(transitionPlan(m, m)).toEqual([]);
  });
  it("morphs between the student and the squirrel", () => {
    expect(kinds(transitionPlan("walk", "squirrel"))).toEqual(["morph squirrel"]);
    expect(kinds(transitionPlan("squirrel", "walk"))).toEqual(["morph human"]);
  });
  it("morphs a squirrel back to a human before the ride appears, then spawns it, then mounts", () => {
    for (const v of ["bike", "scooter", "car"] as const) expect(kinds(transitionPlan("squirrel", v))).toEqual(["morph human", `spawn ${v}`, `mount ${v}`]);
  });
  it("dismounts first when leaving a ride, and the ride vanishes", () => {
    expect(kinds(transitionPlan("bike", "walk"))).toEqual(["dismount bike", "vanish bike"]);
    expect(kinds(transitionPlan("car", "squirrel"))).toEqual(["dismount car", "vanish car", "morph squirrel"]);
    expect(kinds(transitionPlan("scooter", "drone"))).toEqual(["dismount scooter", "vanish scooter", "launch"]);
    expect(kinds(transitionPlan("bike", "car"))).toEqual(["dismount bike", "vanish bike", "spawn car", "mount car"]);
  });
  it("launches and lands the drone, and jumps and spins for swing on and off", () => {
    expect(kinds(transitionPlan("walk", "drone"))).toEqual(["launch"]);
    expect(kinds(transitionPlan("drone", "walk"))).toEqual(["land"]);
    expect(kinds(transitionPlan("drone", "bike"))).toEqual(["land", "spawn bike", "mount bike"]);
    expect(kinds(transitionPlan("walk", "swing"))).toEqual(["web on"]);
    expect(kinds(transitionPlan("swing", "walk"))).toEqual(["web off"]);
  });
  it("holds the same shape for every pair of modes", () => {
    for (const from of MODES) for (const to of MODES) {
      if (from === to) continue;
      const plan = transitionPlan(from, to), k = kinds(plan);
      // whatever you are in ends before the new mode starts
      if (isVehicle(from)) expect(k.slice(0, 2)).toEqual([`dismount ${from}`, `vanish ${from}`]);
      if (from === "squirrel") expect(k[0]).toBe("morph human");
      if (from === "drone") expect(k[0]).toBe("land");
      // a ride is spawned once, then mounted, and only a ride you asked for
      const spawns = plan.filter((s) => s.kind === "spawn"), mounts = plan.filter((s) => s.kind === "mount");
      expect(spawns.length).toBe(isVehicle(to) ? 1 : 0);
      expect(mounts.length).toBe(spawns.length);
      if (isVehicle(to)) expect(k.indexOf(`spawn ${to}`)).toBe(k.indexOf(`mount ${to}`) - 1);
      // never a ride dismounted that you were not in, never a vanish without its dismount
      expect(plan.filter((s) => s.kind === "dismount").length).toBe(isVehicle(from) ? 1 : 0);
      expect(plan.filter((s) => s.kind === "vanish").length).toBe(isVehicle(from) ? 1 : 0);
      // the last step belongs to where you end up
      const last = plan[plan.length - 1]!;
      if (to === "walk") expect(["morph", "dismount", "vanish", "land", "web"]).toContain(last.kind);
      else expect(["morph", "mount", "launch", "web"]).toContain(last.kind);
      expect(planSec(plan)).toBeGreaterThan(0);
    }
  });
  it("never takes longer than the drone throw plus a dismount", () => {
    for (const from of MODES) for (const to of MODES) expect(planSec(transitionPlan(from, to))).toBeLessThan(3.5);
  });
  it("waits on each step as configured, and for no time at all on a vanish", () => {
    const T = CONFIG.transition;
    expect(stepSec({ kind: "morph", to: "squirrel" })).toBe(T.morphSec);
    expect(stepSec({ kind: "vanish", vehicle: "bike" })).toBe(0);
    expect(stepSec({ kind: "mount", vehicle: "car" })).toBeGreaterThan(stepSec({ kind: "mount", vehicle: "bike" }));
    expect(stepSec({ kind: "launch" })).toBe(T.droneLaunchSec);
  });
});

describe("running a plan", () => {
  const durations = [0.5, 0, 0.4];
  const run = (dts: number[]): { events: string[]; index: number } => {
    let r = startRun();
    const events: string[] = [];
    for (const dt of dts) { const a = advanceRun(r, durations, dt); r = a.run; events.push(...a.events.map((e) => `${e.kind}${e.index}`)); }
    return { events, index: r.index };
  };
  it("begins a step on entry and ends it when its time is up", () => {
    expect(run([0.1]).events).toEqual(["begin0"]);
    expect(run([0.1, 0.4]).events).toEqual(["begin0", "end0", "begin1", "end1", "begin2"]);
  });
  it("passes a zero length step in the same frame", () => {
    expect(run([0.5]).events).toEqual(["begin0", "end0", "begin1", "end1", "begin2"]);
  });
  it("finishes, and one long frame passes every step in order", () => {
    const r = run([5]);
    expect(r.events).toEqual(["begin0", "end0", "begin1", "end1", "begin2", "end2"]);
    expect(r.index).toBe(3);
    expect(run([5, 1]).events).toHaveLength(6); // nothing more after the end
  });
  it("is the same however the time is cut up", () => {
    const whole = run([0.9]).events, cut = run(Array.from({ length: 90 }, () => 0.01)).events;
    expect(cut).toEqual(whole);
  });
  it("an empty plan is finished at once", () => {
    expect(advanceRun(startRun(), [], 0.1)).toEqual({ run: { index: 0, t: 0, begun: false }, events: [] });
  });
  it("ignores a negative step in time", () => {
    expect(advanceRun(startRun(), durations, -1).events).toEqual([{ kind: "begin", index: 0 }]);
  });
});

describe("transition curves", () => {
  const ps = Array.from({ length: 41 }, (_, i) => i / 40);
  it("squashes, stretches and vanishes on the way out, and is the same backwards on the way in", () => {
    expect(morphScale(0, true)).toEqual({ xz: 1, y: 1 });
    expect(morphScale(1, true).y).toBeLessThan(0.05);
    expect(morphScale(1, false)).toEqual({ xz: 1, y: 1 });
    expect(morphScale(0, false).xz).toBeLessThan(0.05);
    const T = CONFIG.transition;
    expect(Math.max(...ps.map((p) => morphScale(p, true).xz))).toBeCloseTo(T.squash[0], 1); // goes wide
    expect(Math.min(...ps.map((p) => morphScale(p, true).y))).toBeLessThan(T.squash[1] + 0.05); // and flat
    expect(Math.max(...ps.map((p) => morphScale(p, true).y))).toBeGreaterThan(T.stretch[1] - 0.05); // then tall
    for (const p of ps) { const o = morphScale(p, true), i = morphScale(1 - p, false); expect(i.xz).toBeCloseTo(o.xz); expect(i.y).toBeCloseTo(o.y); }
  });
  it("never scales a body to zero or a negative size", () => {
    for (const out of [true, false]) for (const p of [...ps, -1, 2]) { const s = morphScale(p, out); expect(s.xz).toBeGreaterThan(0); expect(s.y).toBeGreaterThan(0); }
  });
  it("drops from height, lands, bounces a little and rests", () => {
    expect(dropOffset(0, 3)).toBe(3);
    expect(dropOffset(1, 3)).toBeCloseTo(0);
    expect(dropOffset(0.72, 3)).toBeCloseTo(0);
    const mid = dropOffset(0.86, 3, 0.2);
    expect(mid).toBeGreaterThan(0.1);
    expect(mid).toBeLessThanOrEqual(0.2 + 1e-9);
    for (let i = 1; i < 18; i++) expect(dropOffset(i / 25, 3)).toBeLessThanOrEqual(dropOffset((i - 1) / 25, 3)); // falls, never rises, until it lands
    for (const p of ps) expect(dropOffset(p, 3)).toBeGreaterThanOrEqual(-1e-9);
  });
  it("pops in from small to full size with a little overshoot", () => {
    expect(popScale(0)).toBeCloseTo(0.3);
    expect(popScale(1)).toBeCloseTo(1);
    expect(Math.max(...ps.map(popScale))).toBeGreaterThan(1);
  });
  it("hops up and back down", () => {
    expect(hopArc(0, 0.3)).toBe(0);
    expect(hopArc(0.5, 0.3)).toBeCloseTo(0.3);
    expect(hopArc(1, 0.3)).toBeCloseTo(0);
  });
  it("spins the props up before the drone lifts, and landing is launch in reverse", () => {
    expect(launchState(0)).toEqual({ spin: 0, height: 0 });
    expect(launchState(1).spin).toBe(1);
    expect(launchState(1).height).toBeCloseTo(CONFIG.transition.liftHeight);
    expect(launchState(0.15).spin).toBeGreaterThan(0.2);
    expect(launchState(0.15).height).toBeLessThan(0.1 * CONFIG.transition.liftHeight);
    for (const p of ps) { const l = landState(p), f = launchState(1 - p); expect(l.spin).toBeCloseTo(f.spin); expect(l.height).toBeCloseTo(f.height); }
    for (let i = 1; i < ps.length; i++) expect(launchState(ps[i]!).height).toBeGreaterThanOrEqual(launchState(ps[i - 1]!).height);
  });
  it("spins a full turn for the web flourish, the other way when it turns off", () => {
    expect(webSpinYaw(0, true)).toBe(0);
    expect(webSpinYaw(1, true)).toBeCloseTo(2 * Math.PI * CONFIG.transition.webSpins);
    expect(webSpinYaw(1, false)).toBeCloseTo(-2 * Math.PI * CONFIG.transition.webSpins);
  });
  it("covers every mode in the plan (types)", () => {
    const m: ModeId = "walk";
    expect(transitionPlan(m, "walk")).toEqual([]);
  });

  it("walks the drone through pocket, hand, air, lift and zoom in order", () => {
    const seen: string[] = [];
    for (let i = 0; i <= 100; i++) { const ph = throwPhase(i / 100); if (seen[seen.length - 1] !== ph) seen.push(ph); }
    expect(seen).toEqual(["pocket", "hand", "air", "lift", "zoom"]);
  });
  it("finishes the throw arm by throwEnd, and flies the drone from small to full size, landing flat", () => {
    expect(throwArm(0)).toBe(0);
    expect(throwArm(CONFIG.transition.droneThrow.throwEnd)).toBe(1);
    expect(throwFlight(0).scale).toBeCloseTo(CONFIG.transition.droneThrow.startScale);
    expect(throwFlight(1).scale).toBeCloseTo(1);
    expect(throwFlight(1).loft).toBeCloseTo(0);
    expect(throwFlight(0.5).loft).toBeGreaterThan(0.5);
    expect(throwFlight(1).tumble).toBeCloseTo(0);
  });
  it("lifts only after landing and zooms only after the lift", () => {
    const T = CONFIG.transition.droneThrow;
    expect(liftP(T.landAt)).toBe(0);
    expect(liftP(T.zoomFrom)).toBe(1);
    expect(zoomK(T.zoomFrom)).toBe(0);
    expect(zoomK(1)).toBe(1);
  });
});
