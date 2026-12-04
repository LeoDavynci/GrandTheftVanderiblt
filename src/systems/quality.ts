import type { Engine } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { PostProcess } from "./postProcess";
import { pickTier, renderScale, type Tier } from "./qualityMath";

type Nav = Navigator & { deviceMemory?: number };

/** URL ?q= beats the saved choice, which beats the hardware guess. */
export function resolveTier(saved?: Tier): Tier {
  const n = navigator as Nav;
  return pickTier({ urlParam: new URLSearchParams(location.search).get("q"), saved, cores: n.hardwareConcurrency, memGb: n.deviceMemory });
}

export const tierSettings = (t: Tier): (typeof CONFIG.quality.tiers)[Tier] => CONFIG.quality.tiers[t];

// Live: render resolution and post-process. Needs a reload: shadow map size and cascades (Lighting constructor), and LOD and crowd multipliers, which loaders read via tierSettings.
export class Quality {
  constructor(private engine: Engine, private post: PostProcess) {}

  apply(t: Tier): void {
    const s = tierSettings(t);
    this.engine.setHardwareScalingLevel(renderScale(s.scaling, CONFIG.pixel));
    const canvas = this.engine.getRenderingCanvas();
    if (canvas) canvas.style.imageRendering = CONFIG.pixel.enabled ? "pixelated" : "auto"; // hard pixel edges, no blur
    this.post.setEnabled(s.post);
  }
}
