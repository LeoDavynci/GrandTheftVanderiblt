import { MeshBuilder, NullEngine, Scene, StandardMaterial } from "@babylonjs/core";
import { afterEach, expect, it, vi } from "vitest";
import { CONFIG } from "../../src/core/config";
import { Input } from "../../src/core/input";
import { Walker } from "../../src/player/walker";
import { Colliders, type Circle } from "../../src/props/colliders";
import { Crowd } from "../../src/systems/crowd";

afterEach(() => vi.unstubAllGlobals());

it.each([60, 144])("accelerates off a patio and lands at %i fps", (fps) => {
  const keyboard = new EventTarget();
  vi.stubGlobal("window", keyboard);
  const engine = new NullEngine();
  const scene = new Scene(engine);
  try {
    const patio = MeshBuilder.CreateBox("patio", { width: 4, height: 2, depth: 2 }, scene);
    const ground = MeshBuilder.CreateGround("ground", { width: 20, height: 20 }, scene);
    patio.material = ground.material = new StandardMaterial("surface", scene);
    patio.checkCollisions = ground.checkCollisions = true;
    ground.position.y = -1;
    ground.computeWorldMatrix(true);
    patio.computeWorldMatrix(true);
    const input = new Input(new EventTarget() as HTMLCanvasElement);
    const walker = new Walker(scene, input, { x: 0, y: 1.1, z: 0 });
    const dt = 1 / fps;
    const update = () => {
      scene.incrementRenderId();
      walker.update(dt);
    };
    for (let i = 0; i < fps; i++) update();
    expect(walker.pose.y).toBeCloseTo(1, 1);
    keyboard.dispatchEvent(Object.assign(new Event("keydown"), { code: "KeyW" }));
    for (let i = 0; i < 2 * fps && walker.pose.z <= 1 + CONFIG.student.radius; i++) update();
    expect(walker.pose.z).toBeGreaterThan(1 + CONFIG.student.radius);
    const y = walker.pose.y;
    for (let i = 0; i < Math.round(fps / 4); i++) update();
    expect(y - walker.pose.y).toBeGreaterThan(0.5);
    for (let i = 0; i < fps; i++) update();
    expect(walker.pose.y).toBeCloseTo(-1, 1);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});

it("roams without path data and keeps moving NPCs out of blocked terrain", () => {
  const engine = new NullEngine();
  const scene = new Scene(engine);
  try {
    const colliders = new Colliders();
    const prop = { x: -40, z: 0, r: 5, y0: 0, h: 2 };
    colliders.add(prop);
    const crowd = new Crowd(scene, () => 0, () => ({ x: 0, z: 0 }), colliders,
      (x, z) => Math.hypot(x, z) < 85, (x) => x >= 0);
    const positions = () => {
      const result: Circle[] = [];
      crowd.colliderSource((c) => result.push(c));
      return result;
    };
    crowd.update(0.1);
    const start = positions();
    expect(start).toHaveLength(CONFIG.crowd.count);
    for (let i = 0; i < 300; i++) {
      crowd.update(0.1);
      for (const c of positions()) {
        expect(c.x + c.r).toBeLessThan(0);
        expect(Math.hypot(c.x, c.z)).toBeLessThan(85);
        expect(Math.hypot(c.x - prop.x, c.z - prop.z)).toBeGreaterThanOrEqual(c.r + prop.r);
      }
    }
    expect(positions().filter((c, i) => Math.hypot(c.x - start[i]!.x, c.z - start[i]!.z) > 5).length)
      .toBeGreaterThan(CONFIG.crowd.count / 2);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});

// The collision ellipsoid slides up any edge below its middle. A planter wall with a rail on top must still stop you.
it.each([[0.5, 60], [0.7, 60], [0.7, 144], [0.5, 30]])("does not ride up and over a %f m wall at %i fps", (h, fps) => {
  const keyboard = new EventTarget();
  vi.stubGlobal("window", keyboard);
  const engine = new NullEngine();
  const scene = new Scene(engine);
  try {
    const ground = MeshBuilder.CreateBox("ground", { width: 20, height: 1, depth: 20 }, scene);
    const wall = MeshBuilder.CreateBox("wall", { width: 6, height: h, depth: 0.6 }, scene);
    ground.material = wall.material = new StandardMaterial("surface", scene);
    ground.checkCollisions = wall.checkCollisions = true;
    ground.position.y = -0.5;
    wall.position.set(0, h / 2, 2);
    ground.computeWorldMatrix(true);
    wall.computeWorldMatrix(true);
    const walker = new Walker(scene, new Input(new EventTarget() as HTMLCanvasElement), { x: 0, y: 0.1, z: 0 });
    const update = () => { scene.incrementRenderId(); walker.update(1 / fps); };
    for (let i = 0; i < fps / 2; i++) update();
    keyboard.dispatchEvent(Object.assign(new Event("keydown"), { code: "KeyW" }));
    for (let i = 0; i < 3 * fps; i++) update();
    expect(walker.pose.z).toBeLessThan(2 - 0.3);
    expect(walker.pose.y).toBeLessThan(CONFIG.student.stepHeight + 0.01);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});

it("still walks up a stair of 0.17 m risers", () => {
  const keyboard = new EventTarget();
  vi.stubGlobal("window", keyboard);
  const engine = new NullEngine();
  const scene = new Scene(engine);
  try {
    const mat = new StandardMaterial("surface", scene);
    const ground = MeshBuilder.CreateBox("ground", { width: 20, height: 1, depth: 30 }, scene);
    ground.position.y = -0.5;
    const steps = [ground];
    for (let i = 1; i <= 10; i++) {
      const step = MeshBuilder.CreateBox(`step${i}`, { width: 2, height: 0.17 * i, depth: 0.28 }, scene);
      step.position.set(0, 0.085 * i, 1 + 0.28 * i);
      steps.push(step);
    }
    const top = MeshBuilder.CreateBox("top", { width: 2, height: 1.7, depth: 4 }, scene);
    top.position.set(0, 0.85, 1 + 0.28 * 10 + 0.14 + 2);
    steps.push(top);
    for (const m of steps) { m.material = mat; m.checkCollisions = true; m.computeWorldMatrix(true); }
    const walker = new Walker(scene, new Input(new EventTarget() as HTMLCanvasElement), { x: 0, y: 0.1, z: 0 });
    const update = () => { scene.incrementRenderId(); walker.update(1 / 60); };
    for (let i = 0; i < 30; i++) update();
    keyboard.dispatchEvent(Object.assign(new Event("keydown"), { code: "KeyW" }));
    for (let i = 0; i < 4 * 60; i++) update();
    expect(walker.pose.y).toBeCloseTo(1.7, 1);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});
