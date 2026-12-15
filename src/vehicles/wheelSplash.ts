import { Color3, Mesh, MeshBuilder, StandardMaterial, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { splashFade, splashKick, splashLife, splashSize } from "./wheelTrailMath";

const S = CONFIG.wheelTrails.splash;

/**
 * Water spray flicked up and back behind the wheels in rain. Every drop is one thin instance of one small sphere (one draw call,
 * capped at max), moved by simple ballistics here and not by a particle library. Alive drops are packed at the front of the arrays;
 * a dead one is replaced by the last alive. Nothing allocates per frame.
 */
export class WheelSplash {
  private readonly mesh: Mesh;
  private readonly mat: StandardMaterial;
  private readonly matrix: Float32Array;
  private readonly color: Float32Array;
  private readonly px = new Float32Array(S.max);
  private readonly py = new Float32Array(S.max);
  private readonly pz = new Float32Array(S.max);
  private readonly vx = new Float32Array(S.max);
  private readonly vy = new Float32Array(S.max);
  private readonly vz = new Float32Array(S.max);
  private readonly floor = new Float32Array(S.max); // ground height the drop splashes down on
  private readonly age = new Float32Array(S.max);
  private readonly life = new Float32Array(S.max);
  private readonly size = new Float32Array(S.max);
  private readonly kick: number[] = [0, 0, 0];
  private n = 0;

  constructor(scene: Scene) {
    this.mesh = MeshBuilder.CreateSphere("wheelSplash", { diameter: 1, segments: 4 }, scene);
    this.mat = new StandardMaterial("wheelSplash", scene);
    const [r, g, b] = S.color;
    this.mat.disableLighting = true;
    this.mat.emissiveColor = new Color3(r, g, b);
    this.mat.alpha = S.alpha;
    this.mat.backFaceCulling = false;
    this.mesh.material = this.mat;
    this.mesh.isPickable = false;
    this.mesh.alwaysSelectAsActiveMesh = true;
    this.matrix = new Float32Array(S.max * 16);
    this.color = new Float32Array(S.max * 4);
    for (let i = 0; i < S.max; i++) { this.matrix[i * 16 + 15] = 1; this.color[i * 4] = this.color[i * 4 + 1] = this.color[i * 4 + 2] = 1; }
    this.mesh.thinInstanceSetBuffer("matrix", this.matrix, 16, false);
    this.mesh.thinInstanceSetBuffer("color", this.color, 4, false);
    this.mesh.thinInstanceCount = 0;
    this.mesh.setEnabled(false);
  }

  get count(): number { return this.n; }

  /** Throw one drop from a wheel's contact point, with the ride heading yaw at speed m/s. */
  emit(x: number, y: number, z: number, yaw: number, speed: number): void {
    if (this.n >= S.max) return;
    const i = this.n++;
    splashKick(yaw, speed, Math.random(), Math.random(), Math.random(), this.kick);
    this.px[i] = x + (Math.random() - 0.5) * 0.12; this.py[i] = y + S.height; this.pz[i] = z + (Math.random() - 0.5) * 0.12;
    this.vx[i] = this.kick[0]!; this.vy[i] = this.kick[1]!; this.vz[i] = this.kick[2]!;
    this.floor[i] = y;
    this.age[i] = 0;
    this.life[i] = splashLife(Math.random());
    this.size[i] = splashSize(Math.random());
  }

  update(dt: number): void {
    let i = 0;
    while (i < this.n) {
      this.age[i]! += dt;
      this.vy[i]! -= S.gravity * dt;
      this.px[i]! += this.vx[i]! * dt; this.py[i]! += this.vy[i]! * dt; this.pz[i]! += this.vz[i]! * dt;
      if (this.age[i]! >= this.life[i]! || this.py[i]! < this.floor[i]!) { this.remove(i); continue; }
      i++;
    }
    this.mesh.setEnabled(this.n > 0);
    if (this.n === 0) { this.mesh.thinInstanceCount = 0; return; }
    for (let k = 0; k < this.n; k++) {
      const f = splashFade(this.age[k]!, this.life[k]!), s = this.size[k]! * (0.6 + 0.4 * f), o = k * 16;
      this.matrix[o] = this.matrix[o + 5] = this.matrix[o + 10] = s;
      this.matrix[o + 12] = this.px[k]!; this.matrix[o + 13] = this.py[k]!; this.matrix[o + 14] = this.pz[k]!;
      this.color[k * 4 + 3] = f;
    }
    this.mesh.thinInstanceCount = this.n;
    this.mesh.thinInstanceBufferUpdated("matrix");
    this.mesh.thinInstanceBufferUpdated("color");
  }

  /** Swap the last alive drop into slot i. */
  private remove(i: number): void {
    const l = --this.n;
    if (i === l) return;
    this.px[i] = this.px[l]!; this.py[i] = this.py[l]!; this.pz[i] = this.pz[l]!;
    this.vx[i] = this.vx[l]!; this.vy[i] = this.vy[l]!; this.vz[i] = this.vz[l]!;
    this.floor[i] = this.floor[l]!; this.age[i] = this.age[l]!; this.life[i] = this.life[l]!; this.size[i] = this.size[l]!;
  }
}
