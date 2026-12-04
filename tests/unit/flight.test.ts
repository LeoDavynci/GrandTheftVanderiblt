import { NullEngine, Scene } from "@babylonjs/core";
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
    walker.setFun({ ...defaultFun(), enabled: false }); // Fun Mode off keeps the original flight toggle (airborne in this test)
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
    const before = walker.pose;
    walker.update(dt);
    expect(walker.flying).toBe(true);
    expect(walker.pose.z - before.z).toBeCloseTo(CONFIG.flight.speed * dt);
    expect(walker.pose.y - before.y).toBeCloseTo(CONFIG.flight.verticalSpeed * dt);

    key("keyup", "Space", 120);
    key("keydown", "Space", 500);
    key("keyup", "Space", 520);
    key("keydown", "Space", 600);
    const altitude = walker.pose.y;
    walker.update(dt);
    expect(walker.flying).toBe(false);
    expect(walker.pose.y).toBeLessThan(altitude);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});
