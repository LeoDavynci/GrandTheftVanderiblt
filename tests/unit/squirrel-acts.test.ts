import { MeshBuilder, NullEngine, Scene, StandardMaterial } from "@babylonjs/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CONFIG } from "../../src/core/config";
import { Input } from "../../src/core/input";
import { Walker } from "../../src/player/walker";
import { Colliders, type Circle } from "../../src/props/colliders";
import { Crowd } from "../../src/systems/crowd";
import { SquirrelRig } from "../../src/world/squirrelMesh";
import {
  ACORN, BEG_FINDS, BIN_FINDS, acornsFor, addCache, hopArc, nearestWithin, newUseKey, pickFind, pickLine, stepUse, takeCache, type UseKey,
} from "../../src/player/squirrelActs";

afterEach(() => vi.unstubAllGlobals());

describe("squirrel acts", () => {
  it("bin finds cover food and junk, and every weighted pick lands on a real find", () => {
    expect(BIN_FINDS.some((f) => f.kind === "food")).toBe(true);
    expect(BIN_FINDS.some((f) => f.kind === "junk")).toBe(true);
    const seen = new Set<string>();
    for (let r = 0; r < 1; r += 0.001) seen.add(pickFind(r).id);
    expect(seen.size).toBe(BIN_FINDS.length); // every find can turn up
    expect(pickFind(0.999999).id).toBe(BIN_FINDS[BIN_FINDS.length - 1]!.id);
    expect(BEG_FINDS.every((f) => f.kind === "food")).toBe(true);
    expect(ACORN.kind).toBe("food");
  });

  it("lines have no em dashes and picks stay in the list", () => {
    for (const f of [...BIN_FINDS, ...BEG_FINDS, ACORN]) expect(f.line).not.toMatch(/\u2014/);
    expect(pickLine(["a", "b"], 0)).toBe("a");
    expect(pickLine(["a", "b"], 0.9999)).toBe("b");
  });

  it("E tapped is a tap, E held is one hold and no tap on release", () => {
    const run = (frames: boolean[]): { tap: number; hold: number } => {
      let k: UseKey = newUseKey(), tap = 0, hold = 0;
      for (const held of frames) { const r = stepUse(k, held, 1 / 60, 0.45); k = r.key; tap += +r.tap; hold += +r.hold; }
      return { tap, hold };
    };
    expect(run([...Array(5).fill(true), false])).toEqual({ tap: 1, hold: 0 });
    expect(run([...Array(60).fill(true), false, false])).toEqual({ tap: 0, hold: 1 });
    expect(run([false, false])).toEqual({ tap: 0, hold: 0 });
  });

  it("acorns are the same for a tree every time and lie in the ring around it", () => {
    for (let t = 0; t < 50; t++) {
      const a = acornsFor(t, 10, -5, 3, 0.6, 2.4), b = acornsFor(t, 10, -5, 3, 0.6, 2.4);
      expect(a).toEqual(b);
      expect(a.length).toBeLessThanOrEqual(3);
      for (const p of a) { const d = Math.hypot(p.x - 10, p.z + 5); expect(d).toBeGreaterThanOrEqual(0.6 - 1e-9); expect(d).toBeLessThanOrEqual(2.4 + 1e-9); }
    }
    expect(Array.from({ length: 200 }, (_, t) => acornsFor(t, 0, 0, 3, 0.6, 2.4).length).some((n) => n === 0)).toBe(true); // some trees have none
  });

  it("the stash forgets the oldest past its size, and digging one up removes only that one", () => {
    let list = addCache([], { x: 0, z: 0, id: "acorn" }, 3);
    for (let i = 1; i < 5; i++) list = addCache(list, { x: i, z: 0, id: "acorn" }, 3);
    expect(list.map((c) => c.x)).toEqual([2, 3, 4]);
    expect(takeCache(list, 1).map((c) => c.x)).toEqual([2, 4]);
    expect(nearestWithin(list, 3.2, 0, 0.5)).toBe(1);
    expect(nearestWithin(list, 3.2, 0, 0.1)).toBe(-1);
    expect(nearestWithin(list, 3.2, 0, 2, (i) => i === 1)).toBe(2);
  });

  it("the hop onto a bin starts and ends where it should and rises above both", () => {
    expect(hopArc(0, 0.9, 0)).toBeCloseTo(0);
    expect(hopArc(0, 0.9, 1)).toBeCloseTo(0.9);
    expect(hopArc(0, 0.9, 0.5)).toBeGreaterThan(0.45);
    expect(hopArc(0.9, 0, 0.5)).toBeGreaterThan(0.45);
  });
});

describe("squirrel rig moves", () => {
  const scene = new Scene(new NullEngine());
  it("a move plays over the gait, ends on time and can be cancelled", () => {
    const rig = new SquirrelRig(scene, 0);
    expect(rig.mouth.parent).not.toBeNull();
    rig.perform("nibble", 0.5);
    expect(rig.performing).toBe("nibble");
    for (let i = 0; i < 20; i++) rig.animate(0, true, false, 1 / 60);
    expect(rig.performing).toBe("nibble");
    for (let i = 0; i < 20; i++) rig.animate(0, true, false, 1 / 60);
    expect(rig.performing).toBeNull();
    rig.perform("dig", 2);
    rig.cancel();
    expect(rig.performing).toBeNull();
    rig.dispose();
  });

  it("every move keeps the pose finite", () => {
    const rig = new SquirrelRig(scene, 1);
    for (const kind of ["bite", "nibble", "dig", "chitter", "rummage", "beg", "tumble"] as const) {
      rig.perform(kind, 0.6);
      for (let i = 0; i < 40; i++) {
        rig.animate(i % 2 ? 3 : 0, true, false, 1 / 60);
        for (const n of rig.root.getChildTransformNodes(false)) {
          expect(Number.isFinite(n.rotation.x + n.rotation.y + n.rotation.z + n.position.y), `${kind} ${n.name}`).toBe(true);
        }
      }
    }
    rig.dispose();
  });
});

describe("squirrel walker", () => {
  it("stays put while busy, then runs again, and a fling throws it", () => {
    const keyboard = new EventTarget();
    vi.stubGlobal("window", keyboard);
    const engine = new NullEngine(), scene = new Scene(engine);
    try {
      const ground = MeshBuilder.CreateGround("ground", { width: 200, height: 200 }, scene);
      ground.material = new StandardMaterial("g", scene);
      ground.checkCollisions = true;
      ground.computeWorldMatrix(true);
      const walker = new Walker(scene, new Input(new EventTarget() as HTMLCanvasElement), { x: 0, y: 0.5, z: 0 });
      walker.setSquirrel(0);
      const step = (n: number) => { for (let i = 0; i < n; i++) { scene.incrementRenderId(); walker.update(1 / 60); } };
      step(30);
      walker.squirrelDo("nibble", 1);
      keyboard.dispatchEvent(Object.assign(new Event("keydown"), { code: "KeyW" }));
      const z0 = walker.pose.z;
      step(45);
      expect(walker.squirrelState!.busy).toBe(true);
      expect(Math.abs(walker.pose.z - z0)).toBeLessThan(0.05);
      step(30);
      expect(walker.squirrelState!.busy).toBe(false);
      step(30);
      expect(Math.hypot(walker.pose.x, walker.pose.z - z0)).toBeGreaterThan(0.5); // running again
      keyboard.dispatchEvent(Object.assign(new Event("keyup"), { code: "KeyW" }));
      step(60);
      const x0 = walker.pose.x;
      walker.fling(Math.PI / 2, 6, 4);
      step(10);
      expect(walker.pose.x - x0).toBeGreaterThan(0.4);
      expect(walker.squirrelState!.grounded).toBe(false);
    } finally {
      scene.dispose();
      engine.dispose();
    }
  });
});

describe("bitten people", () => {
  it("yelp, then run off or stomp over and punt the squirrel, then carry on", () => {
    const engine = new NullEngine(), scene = new Scene(engine);
    try {
      const me = { x: 0, z: 0 };
      const crowd = new Crowd(scene, () => 0, () => me, new Colliders(), (x, z) => Math.hypot(x, z) < 85, () => false);
      const live = () => { const out: Circle[] = []; crowd.colliderSource((c) => out.push(c)); return out; };
      for (let i = 0; i < 3; i++) crowd.update(0.1);
      let outcomes = 0, boots = 0;
      crowd.onBoot = () => boots++;
      for (let trial = 0; trial < 8; trial++) {
        const target = live()[trial]!;
        me.x = target.x; me.z = target.z;
        const hit = crowd.bite(target.x, target.z, 0);
        if (!hit) continue; // busy doing something else (sitting, chatting in a group)
        const bootsBefore = boots;
        let at = { x: hit.x, z: hit.z }, far = false;
        for (let i = 0; i < 50; i++) { // follow the bitten person from frame to frame
          crowd.update(0.1);
          const next = live().reduce<Circle | null>((b, c) => (Math.hypot(c.x - at.x, c.z - at.z) < (b ? Math.hypot(b.x - at.x, b.z - at.z) : 1.2) ? c : b), null);
          if (!next) break;
          at = next;
          if (Math.hypot(at.x - hit.x, at.z - hit.z) > 1.5) far = true;
        }
        if (boots > bootsBefore || far) outcomes++;
      }
      expect(outcomes).toBeGreaterThan(0);
      expect(crowd.bite(1000, 1000, 0)).toBeNull(); // nobody there
      expect(CONFIG.squirrelLife.bite.reach).toBeLessThan(CONFIG.avatar.punch.reach);
    } finally {
      scene.dispose();
      engine.dispose();
    }
  });
});
