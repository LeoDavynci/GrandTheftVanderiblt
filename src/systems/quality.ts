import type { Engine } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { PostProcess } from "./postProcess";
import { isTouchDevice } from "../ui/touch";
import type { System } from "../core/game";
import { adaptLevel, adaptTarget, newAdaptState, pickTier, renderScale, resolutionLevel, type Tier } from "./qualityMath";

type Nav = Navigator & { deviceMemory?: number };

/** URL ?q= beats the saved choice, which beats the hardware guess. */
export function resolveTier(saved?: Tier): Tier {
  const n = navigator as Nav;
  return pickTier({ urlParam: new URLSearchParams(location.search).get("q"), saved, cores: n.hardwareConcurrency, memGb: n.deviceMemory, touch: isTouchDevice() });
}

export const tierSettings = (t: Tier): (typeof CONFIG.quality.tiers)[Tier] => CONFIG.quality.tiers[t];

// Live: render resolution and post-process. Needs a reload: shadow map size and cascades (Lighting constructor), and LOD and crowd multipliers, which loaders read via tierSettings.
export class Quality implements System {
  private base = 1;
  private level = 1;
  private adaptive = false;
  private fps = 60;
  private target = adaptTarget(CONFIG.frame.capFps);
  private st = newAdaptState();
  constructor(private engine: Engine, private post: PostProcess) {}

  /** Auto resolution: coarsen when the frame rate sags below the cap, refine back toward the chosen resolution when there is headroom. */
  update(dt: number): void {
    if (!this.adaptive || dt <= 0) return;
    this.fps += (1 / dt - this.fps) * 0.05;
    const next = adaptLevel(this.level, this.base, this.fps, dt, this.st, this.target);
    if (next !== this.level) this.setLevel(next);
  }

  private setLevel(level: number): void {
    this.level = level;
    this.engine.setHardwareScalingLevel(level);
    const canvas = this.engine.getRenderingCanvas();
    if (canvas) canvas.style.imageRendering = level > 1 ? "pixelated" : "auto"; // hard pixel edges, no blur
  }

  /** resolution: the player's fraction from settings; unset keeps the tier and pixel-look default. auto: lower it when the frame rate sags. capFps: the frame cap it aims for (0 uncapped). */
  apply(t: Tier, resolution: number | undefined, auto: boolean, capFps: number): void {
    const s = tierSettings(t);
    const level = resolution ? resolutionLevel(resolution) : renderScale(s.scaling, CONFIG.pixel);
    this.base = level;
    this.adaptive = auto;
    this.target = adaptTarget(capFps);
    this.st = newAdaptState();
    this.fps = this.target;
    this.setLevel(level);
    this.post.setEnabled(s.post);
  }
}
