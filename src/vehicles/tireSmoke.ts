import { Color4, DynamicTexture, ParticleSystem, Vector3, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { bodyMiddle } from "./carPhysics";
import { wheelPoints, type SkidCar } from "./skidMarks";

const S = CONFIG.tireSmoke;

/** Pure: smoke puffs a second from each rear wheel of a car. None until the rear slides hard enough at enough speed. */
export function smokeRate(c: Pick<SkidCar, "rear" | "speed">): number {
  if (c.rear < S.from || c.speed < S.minSpeed) return 0;
  return S.rate * Math.min(1, c.rear) * Math.min(1, c.speed / S.fullSpeed);
}

/** Soft round puff, drawn once: white in the middle fading to clear at the edge. */
function puffTexture(scene: Scene): DynamicTexture {
  const n = 64, tex = new DynamicTexture("tireSmokeTex", { width: n, height: n }, scene, false);
  const g = tex.getContext() as CanvasRenderingContext2D, grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.5, "rgba(255,255,255,0.6)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, n, n);
  tex.hasAlpha = true;
  tex.update();
  return tex;
}

/**
 * Tire smoke off the rear wheels of every sliding car on screen. One particle system (one draw call, capped at maxPuffs):
 * each frame queues puffs at the wheels and the system's start position takes them from the queue.
 */
export class TireSmoke {
  private readonly ps: ParticleSystem;
  private readonly queue: Vector3[] = [];
  private readonly carry = new Map<number, number>(); // fractional puffs owed per car
  private head = 0;

  constructor(scene: Scene, private readonly cars: () => readonly SkidCar[]) {
    const ps = (this.ps = new ParticleSystem("tireSmoke", S.maxPuffs, scene));
    if (typeof document !== "undefined") ps.particleTexture = puffTexture(scene); // no canvas in the unit tests
    ps.emitter = Vector3.Zero();
    ps.emitRate = 0; // puffs only come from manualEmitCount
    ps.minLifeTime = S.lifeSec[0]; ps.maxLifeTime = S.lifeSec[1];
    ps.addSizeGradient(0, S.size[0]);
    ps.addSizeGradient(1, S.size[1]);
    const [r, g, b] = S.color;
    ps.addColorGradient(0, new Color4(r, g, b, 0));
    ps.addColorGradient(0.1, new Color4(r, g, b, S.alpha));
    ps.addColorGradient(1, new Color4(r, g, b, 0));
    ps.minEmitPower = S.spread; ps.maxEmitPower = S.spread;
    ps.gravity = new Vector3(0, S.rise, 0);
    ps.minAngularSpeed = -1; ps.maxAngularSpeed = 1;
    ps.blendMode = ParticleSystem.BLENDMODE_STANDARD;
    ps.startPositionFunction = (_m, out) => {
      const p = this.queue[this.head++];
      if (p) out.copyFrom(p); else out.set(0, -1000, 0); // nothing queued: hide it underground for its short life
    };
    ps.startDirectionFunction = (_m, out) => out.set(Math.random() * 2 - 1, Math.random() * 0.6, Math.random() * 2 - 1);
    ps.start();
  }

  update(dt: number): void {
    this.queue.length = 0;
    this.head = 0;
    const cars = this.cars();
    for (const id of this.carry.keys()) if (!cars.some((c) => c.id === id)) this.carry.delete(id);
    for (const c of cars) {
      const rate = smokeRate(c);
      if (rate <= 0) { this.carry.delete(c.id); continue; }
      let owed = (this.carry.get(c.id) ?? 0) + rate * dt;
      const mid = bodyMiddle(c.x, c.z, c.yaw);
      const wheels = wheelPoints(mid.x, mid.z, c.yaw, CONFIG.traffic.axle, CONFIG.skid.track).slice(2); // the rear pair
      while (owed >= 1) {
        for (const w of wheels) this.queue.push(new Vector3(w.x + (Math.random() - 0.5) * 0.3, c.y + S.height, w.z + (Math.random() - 0.5) * 0.3));
        owed -= 1;
      }
      this.carry.set(c.id, owed);
    }
    this.ps.manualEmitCount = this.queue.length;
  }
}
