import { Engine, Scene } from "@babylonjs/core";
import { EventBus } from "./events";

// A System is one feature (player, chunks, npc, audio...). Game calls update(dt) in registration order.
export interface System {
  update(dt: number): void;
  runWhenPaused?: boolean; // UI systems keep updating while the game is paused
  dispose?(): void;
}

export class Game {
  readonly engine: Engine;
  readonly scene: Scene;
  readonly events = new EventBus();
  private systems: System[] = [];
  paused = false;

  constructor(canvas: HTMLCanvasElement) {
    // shortcut: WebGL2 only, swap to WebGPUEngine with fallback in Phase 2 after the perf baseline.
    this.engine = new Engine(canvas, true, { stencil: true });
    this.scene = new Scene(this.engine);
    window.addEventListener("resize", () => this.engine.resize());
    this.events.on("pauseChanged", ({ paused }) => { this.paused = paused; });
  }

  add<T extends System>(system: T): T {
    this.systems.push(system);
    return system;
  }

  start(): void {
    this.engine.runRenderLoop(() => {
      const dt = Math.min(this.engine.getDeltaTime() / 1000, 0.1); // clamp so tab switches do not teleport
      for (const s of this.systems) if (!this.paused || s.runWhenPaused) s.update(dt);
      this.scene.render();
    });
  }
}
