import { Color4, DynamicTexture, ParticleSystem, Vector3, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";

const X = CONFIG.transition;
const POOL = 3; // bursts in one frame (a vanish beside a spawn) each get their own emitter

/** One burst: its own particle system so two puffs in a frame can sit at different places. */
function burst(scene: Scene, name: string, tex: DynamicTexture | null, o: { count: number; size: readonly [number, number]; lifeSec: number; color: readonly [number, number, number]; alpha: number; spread: number; rise: number; additive: boolean; gravity: number }): ParticleSystem {
  const ps = new ParticleSystem(name, o.count * 3, scene), [r, g, b] = o.color;
  if (tex) ps.particleTexture = tex;
  ps.emitter = Vector3.Zero();
  ps.emitRate = 0;
  ps.minLifeTime = o.lifeSec * 0.6; ps.maxLifeTime = o.lifeSec;
  ps.addSizeGradient(0, o.size[0]);
  ps.addSizeGradient(1, o.size[1]);
  ps.addColorGradient(0, new Color4(r, g, b, o.alpha));
  ps.addColorGradient(1, new Color4(r, g, b, 0));
  ps.minEmitPower = o.spread * 0.4; ps.maxEmitPower = o.spread;
  ps.gravity = new Vector3(0, o.gravity, 0);
  ps.blendMode = o.additive ? ParticleSystem.BLENDMODE_ADD : ParticleSystem.BLENDMODE_STANDARD;
  ps.minEmitBox = new Vector3(-0.25, 0, -0.25); ps.maxEmitBox = new Vector3(0.25, 0.1, 0.25);
  ps.direction1 = new Vector3(-1, o.rise, -1); ps.direction2 = new Vector3(1, o.rise * 1.8, 1);
  ps.start();
  return ps;
}

/** Puffs of dust and sparkles for the mode switch animations. Particle systems idle between bursts and cost nothing then. */
export class TransitionFx {
  private readonly puffs: ParticleSystem[] = [];
  private readonly sparkles: ParticleSystem[] = [];
  private nextPuff = 0;
  private nextSparkle = 0;
  private readonly tex: DynamicTexture | null = null;

  constructor(scene: Scene) {
    if (typeof document !== "undefined") { // no canvas in the unit tests
      const n = 64, tex = (this.tex = new DynamicTexture("transitionFxTex", { width: n, height: n }, scene, false));
      const g = tex.getContext() as CanvasRenderingContext2D, grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, n, n);
      tex.hasAlpha = true;
      tex.update();
    }
    for (let i = 0; i < POOL; i++) {
      this.puffs.push(burst(scene, "transitionPuff", this.tex, { ...X.puff, additive: false, gravity: 0.3 }));
      this.sparkles.push(burst(scene, "transitionSparkle", this.tex, { ...X.sparkle, alpha: 1, rise: 0.5, additive: true, gravity: 1.2 }));
    }
  }

  private fire(ps: ParticleSystem, x: number, y: number, z: number, count: number): void {
    (ps.emitter as Vector3).set(x, y, z);
    ps.manualEmitCount = Math.max(1, Math.round(count));
  }

  /** A cloud of dust at a place on the ground; scale 1 is a body sized puff. */
  puff(x: number, y: number, z: number, scale = 1): void {
    const ps = this.puffs[this.nextPuff++ % POOL]!;
    ps.minSize = ps.maxSize = 1; // sizes come from the gradient
    this.fire(ps, x, y, z, X.puff.count * scale);
  }

  /** A shower of sparkles around a point. */
  sparkle(x: number, y: number, z: number, scale = 1): void { this.fire(this.sparkles[this.nextSparkle++ % POOL]!, x, y, z, X.sparkle.count * scale); }

  dispose(): void {
    for (const ps of [...this.puffs, ...this.sparkles]) ps.dispose();
    this.tex?.dispose();
  }
}
