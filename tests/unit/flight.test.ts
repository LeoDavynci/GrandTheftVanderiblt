import { MeshBuilder, NullEngine, Scene } from "@babylonjs/core";
import { afterEach, expect, it, vi } from "vitest";
import { CONFIG } from "../../src/core/config";
import { defaultFun } from "../../src/core/save";
import { Input } from "../../src/core/input";
import { Walker } from "../../src/player/walker";

afterEach(() => vi.unstubAllGlobals());

it("toggles fast player flight with two distinct Space taps and resumes gravity on exit", () => {
  const keyboard = new EventTarget();
  vi.stubGlobal("window", keyboard);
  const input = new Input(new EventTarget() as HTMLCanvasElement);
  const engine = new NullEngine();
  const scene = new Scene(engine);
  try {
    const walker = new Walker(scene, input, { x: 0, y: 0, z: 0 });
    walker.setFun(defaultFun()); walker.swingMode = false; // Fun Mode off keeps the original flight toggle (airborne in this test)
    const key = (type: string, code: string, timeStamp: number, repeat = false) => {
      const event = Object.assign(new Event(type), { code, repeat });
      Object.defineProperty(event, "timeStamp", { value: timeStamp });
      keyboard.dispatchEvent(event);
    };
    const dt = 1 / 60;
    key("keydown", "Space", 0);
    walker.update(dt);
    key("keydown", "Space", 50, true);
    walker.update(dt);
    expect(walker.flying).toBe(false);
    key("keyup", "Space", 75);
    key("keydown", "Space", 100);
    key("keydown", "KeyW", 100);
    walker.update(dt);
    expect(walker.flying).toBe(true);
    const before = walker.pose; // the drawn body runs one physics step behind, so measure a full frame of flight
    walker.update(dt);
    expect(walker.pose.z - before.z).toBeCloseTo(CONFIG.flight.speed * dt);
    expect(walker.pose.y - before.y).toBeCloseTo(CONFIG.flight.verticalSpeed * dt);

    key("keyup", "Space", 120);
    key("keydown", "Space", 500);
    key("keyup", "Space", 520);
    key("keydown", "Space", 600);
    walker.update(dt);
    expect(walker.flying).toBe(false);
    const altitude = walker.pose.y; // the drawn body is a step behind, so start from the first frame out of flight
    walker.update(dt);
    walker.update(dt);
    expect(walker.pose.y).toBeLessThan(altitude);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});

// Fun on: a jump from the ground starts airtime, so the second tap of a quick double tap must still toggle flight.
function funRig(run: (walker: Walker, key: (type: string, code: string, t: number) => void, step: () => void) => void): void {
  const keyboard = new EventTarget();
  vi.stubGlobal("window", keyboard);
  const input = new Input(new EventTarget() as HTMLCanvasElement);
  const engine = new NullEngine();
  const scene = new Scene(engine);
  try {
    const floor = MeshBuilder.CreateBox("floor", { width: 20, height: 1, depth: 20 }, scene);
    floor.position.y = -0.5;
    floor.checkCollisions = true;
    floor.computeWorldMatrix(true); // no render runs here, so place the box by hand or collisions see it at the origin
    const walker = new Walker(scene, input, { x: 0, y: 0.01, z: 0 });
    walker.setFun(defaultFun()); walker.swingMode = true; // swing mode is off by default
    const key = (type: string, code: string, timeStamp: number) => {
      const event = Object.assign(new Event(type), { code, repeat: false });
      Object.defineProperty(event, "timeStamp", { value: timeStamp });
      keyboard.dispatchEvent(event);
    };
    const step = () => walker.update(1 / 60);
    for (let i = 0; i < 30; i++) step(); // settle on the floor
    run(walker, key, step);
  } finally {
    scene.dispose();
    engine.dispose();
  }
}

it("Fun on: a grounded double tap (ground jump then quick second tap) toggles flight", () => {
  funRig((walker, key, step) => {
    const gap = CONFIG.flight.doubleTapMs / 2;
    key("keydown", "Space", 1000);
    step();
    key("keyup", "Space", 1000 + gap / 2);
    key("keydown", "Space", 1000 + gap);
    step();
    expect(walker.flying).toBe(true);
  });
});

it("Fun on: a later air press is a double jump, not flight", () => {
  funRig((walker, key, step) => {
    key("keydown", "Space", 1000);
    step();
    key("keyup", "Space", 1010);
    const frames = Math.ceil((CONFIG.flight.doubleTapMs / 1000) * 60) + 3;
    for (let i = 0; i < frames; i++) step(); // airborne past the tap window
    key("keydown", "Space", 1000 + CONFIG.flight.doubleTapMs * 2);
    const vy = walker.pose.y;
    step();
    step();
    expect(walker.flying).toBe(false);
    expect(walker.pose.y).toBeGreaterThan(vy); // air jump gave an upward impulse
  });
});
