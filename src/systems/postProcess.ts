import { Camera, Color4, ColorCurves, DefaultRenderingPipeline, ImageProcessingConfiguration, Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { bloomFor, exposureFor } from "../world/nightMath";

const P = CONFIG.postProcess;
const NAME = "defaultPipeline";

// FXAA, mild bloom, ACES tone mapping, vignette and a warm grade on the walker camera (the drone camera gets none yet). Toggle with setEnabled.
export class PostProcess {
  enabled = false;
  private pipeline: DefaultRenderingPipeline | null = null;
  private night = 0;

  constructor(private scene: Scene, private camera: Camera) {
    this.setEnabled(P.enabled);
  }

  setEnabled(on: boolean): void {
    if (on === this.enabled) return;
    this.enabled = on;
    if (!on) { this.pipeline?.dispose(); this.pipeline = null; return; }
    // One camera only: Babylon refuses to share a pipeline's post processes across cameras (they are not reusable).
    const cams = [this.camera];
    const p = new DefaultRenderingPipeline(NAME, true, this.scene, cams); // HDR so the sun and lamps can bloom
    p.fxaaEnabled = P.fxaa;
    p.bloomEnabled = true;
    p.bloomThreshold = P.bloom.threshold;
    p.bloomWeight = P.bloom.weight;
    p.bloomKernel = P.bloom.kernel;
    p.bloomScale = P.bloom.scale;
    const ip = p.imageProcessing;
    p.imageProcessingEnabled = true;
    ip.toneMappingEnabled = P.toneMap;
    ip.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
    ip.exposure = P.exposure;
    ip.contrast = P.contrast;
    ip.vignetteEnabled = true;
    ip.vignetteWeight = P.vignette.weight;
    ip.vignetteStretch = P.vignette.stretch;
    ip.vignetteColor = new Color4(0, 0, 0, 0);
    if (P.warmGrade.enabled) {
      const c = new ColorCurves();
      c.globalHue = P.warmGrade.globalHue;
      c.globalDensity = P.warmGrade.globalDensity;
      c.globalSaturation = P.warmGrade.globalSaturation;
      ip.colorCurvesEnabled = true;
      ip.colorCurves = c;
    }
    this.pipeline = p;
    this.setNight(this.night);
  }

  /** 0 by day, 1 at full night: lowers the bloom threshold, raises bloom weight and exposure. */
  setNight(amount: number): void {
    this.night = amount;
    const p = this.pipeline;
    if (!p) return;
    const b = bloomFor(amount);
    p.bloomThreshold = b.threshold;
    p.bloomWeight = b.weight;
    p.imageProcessing.exposure = exposureFor(amount);
  }
}
