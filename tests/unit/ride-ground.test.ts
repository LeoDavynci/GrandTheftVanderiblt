import { MeshBuilder, NullEngine, Scene } from "@babylonjs/core";
import { afterEach, expect, it, vi } from "vitest";
import { CONFIG } from "../../src/core/config";
import { Input } from "../../src/core/input";
import { Walker } from "../../src/player/walker";

afterEach(() => vi.unstubAllGlobals());

// Catches the crawl: wheels that only touch now and then lose a little way each time, which reads as hitting something.
it.each([["car", 30], ["car", 60], ["car", 144], ["bike", 60]] as const)("a %s gets up to speed on flat ground at %i fps", (kind, fps) => {
  const keyboard = new EventTarget();
  vi.stubGlobal("window", keyboard);
  const engine = new NullEngine();
  const scene = new Scene(engine);
  try {
    const ground = MeshBuilder.CreateGround("ground", { width: 40, height: 400, subdivisions: 8 }, scene);
    ground.checkCollisions = true;
    ground.computeWorldMatrix(true);
    const walker = new Walker(scene, new Input(new EventTarget() as HTMLCanvasElement), { x: 0, y: 0.1, z: -150 });
    const update = () => { scene.incrementRenderId(); walker.update(1 / fps); };
    for (let i = 0; i < fps; i++) update();
    walker.mount(CONFIG[kind]);
    keyboard.dispatchEvent(Object.assign(new Event("keydown"), { code: "KeyW" }));
    for (let i = 0; i < 3 * fps; i++) update();
    expect(walker.netState.speed).toBeGreaterThan(kind === "car" ? 15 : 8);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});
