import { Engine, Scene, SceneInstrumentation } from "@babylonjs/core";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import { estimateTextureBytes, formatDebug } from "./debugFormat";

export interface DebugSources {
  position: () => { x: number; y: number; z: number };
  npcs?: () => number; // supplied by the crowd system later
  chunks?: () => number; // supplied by chunk streaming later
}

const REFRESH_SEC = 0.25; // text updates a few times a second so the overlay itself stays cheap

// F3 toggles a text overlay with the numbers listed in the PRD (section 10).
export class DebugOverlay implements System {
  private el: HTMLPreElement;
  private inst: SceneInstrumentation;
  private visible = false;
  private since = REFRESH_SEC;
  private heat = 0;

  constructor(private engine: Engine, private scene: Scene, private input: Input, events: EventBus, private src: DebugSources) {
    this.inst = new SceneInstrumentation(scene);
    this.inst.captureFrameTime = true;
    this.inst.captureRenderTime = false;
    events.on("heatChanged", ({ level }) => { this.heat = level; });
    this.el = document.createElement("pre");
    Object.assign(this.el.style, {
      position: "fixed", top: "8px", left: "8px", margin: "0", padding: "6px 8px", display: "none",
      font: "12px/1.4 ui-monospace, Menlo, monospace", color: "#fff", background: "rgba(0,0,0,0.55)",
      pointerEvents: "none", zIndex: "10", whiteSpace: "pre",
    });
    document.body.appendChild(this.el);
  }

  update(dt: number): void {
    if (this.input.pressed("F3")) {
      this.visible = !this.visible;
      this.el.style.display = this.visible ? "block" : "none";
      this.since = REFRESH_SEC;
    }
    if (!this.visible) return;
    this.since += dt;
    if (this.since < REFRESH_SEC) return;
    this.since = 0;
    const p = this.src.position();
    const textures = this.scene.textures.map((t) => t.getSize());
    this.el.textContent = formatDebug({
      fps: this.engine.getFps(),
      frameMs: this.inst.frameTimeCounter.average,
      drawCalls: this.inst.drawCallsCounter.current,
      triangles: this.scene.getActiveIndices() / 3,
      textureBytes: estimateTextureBytes(textures),
      npcs: this.src.npcs?.() ?? null,
      chunks: this.src.chunks?.() ?? null,
      heat: this.heat,
      ...p,
    }).join("\n");
  }

  dispose(): void {
    this.inst.dispose();
    this.el.remove();
  }
}
