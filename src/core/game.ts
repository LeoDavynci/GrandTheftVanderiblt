import { Engine, Scene } from "@babylonjs/core";
import { CONFIG } from "./config";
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
    // Opaque canvas: foliage writes its leaf marker into alpha, which made copied frames (title cross fade) flash bright.
    this.engine = new Engine(canvas, true, { stencil: true, alpha: false });
    this.scene = new Scene(this.engine);
    window.addEventListener("resize", () => this.engine.resize());
    this.events.on("pauseChanged", ({ paused }) => { this.paused = paused; });
  }

  add<T extends System>(system: T): T {
    this.systems.push(system);
    return system;
  }

  /** Keep rendering the spawn view while Babylon prepares the materials and textures it can use there. */
  async warmUp(areaReady: () => boolean): Promise<void> {
    await new Promise<void>((resolve) => {
      let deadline: number | undefined;
      const observer = this.scene.onAfterRenderObservable.add(() => {
        if (!areaReady()) return;
        const now = performance.now();
        deadline ??= now + CONFIG.streaming.startupRenderTimeoutMs;
        let ready = this.scene.getWaitingItemsCount() === 0 && (this.scene.activeCamera?.isReady(true) ?? false);
        for (const mesh of this.scene.meshes) {
          // Inactive thin-instance hosts have no instances and must not compile as ordinary meshes.
          if (mesh.isVisible && mesh.isEnabled() && !mesh.isReady(true)) ready = false;
        }
        if (!ready && now < deadline) return;
        this.scene.onAfterRenderObservable.remove(observer);
        if (!ready) console.warn("Some startup materials are still unavailable. Continuing with the loaded world.");
        resolve();
      });
    });
  }

  start(): void {
    this.engine.runRenderLoop(() => {
      const dt = Math.min(this.engine.getDeltaTime() / 1000, 0.1); // clamp so tab switches do not teleport
      for (const s of this.systems) if (!this.paused || s.runWhenPaused) s.update(dt);
      this.scene.render();
    });
  }
}
