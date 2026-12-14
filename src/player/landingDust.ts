// A puff of dust at the feet after a fall, bigger the harder you land. One particle system, so one draw call, idle between landings.
import { Color4, DynamicTexture, ParticleSystem, Vector3, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";

const D = CONFIG.jump.dust;

export interface Landing { n: number; x: number; y: number; z: number; speed: number } // n counts landings, speed is downward m/s

/** Pure: how many puffs a landing at `speed` kicks up. */
export function dustCount(speed: number): number {
  if (speed < D.minSpeed) return 0;
  return Math.round(D.puffs * Math.min(1, speed / D.fullSpeed));
}

export class LandingDust implements System {
  private readonly ps: ParticleSystem;
  private seen = 0;

  constructor(scene: Scene, private readonly landing: () => Landing) {
    const ps = (this.ps = new ParticleSystem("landingDust", D.puffs * 2, scene));
    if (typeof document !== "undefined") { // no canvas in the unit tests
      const n = 64, tex = new DynamicTexture("landingDustTex", { width: n, height: n }, scene, false);
      const g = tex.getContext() as CanvasRenderingContext2D, grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, n, n);
      tex.hasAlpha = true;
      tex.update();
      ps.particleTexture = tex;
    }
    const [r, gr, b] = D.color;
    ps.emitter = Vector3.Zero();
    ps.emitRate = 0;
    ps.minLifeTime = D.lifeSec * 0.6; ps.maxLifeTime = D.lifeSec;
    ps.addSizeGradient(0, D.size[0]);
    ps.addSizeGradient(1, D.size[1]);
    ps.addColorGradient(0, new Color4(r, gr, b, D.alpha));
    ps.addColorGradient(1, new Color4(r, gr, b, 0));
    ps.minEmitPower = D.spread * 0.5; ps.maxEmitPower = D.spread;
    ps.gravity = new Vector3(0, 0.3, 0);
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.minEmitBox = new Vector3(-0.2, 0.05, -0.2); ps.maxEmitBox = new Vector3(0.2, 0.15, 0.2);
    ps.direction1 = new Vector3(-1, 0.1, -1); ps.direction2 = new Vector3(1, 0.35, 1); // out along the ground
    ps.start();
  }

  update(): void {
    const l = this.landing();
    if (l.n === this.seen) return;
    this.seen = l.n;
    const count = dustCount(l.speed);
    if (!count) return;
    (this.ps.emitter as Vector3).set(l.x, l.y, l.z);
    this.ps.manualEmitCount = count;
  }
}
