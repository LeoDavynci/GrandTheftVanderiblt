import { Color3, Matrix, Mesh, MeshBuilder, Quaternion, type Scene, StandardMaterial, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { hash01, scheduleKind, stepWeights, stepWet, targetWeights, type WeatherKind, weatherEffects, type Weights } from "../world/weatherMath";
import type { Lighting } from "./lighting";

const W = CONFIG.weather, R = W.rain;
const wrap = (v: number, size: number): number => ((v % size) + size) % size;

// Picks weather from the schedule (or a dev override), blends it, feeds Lighting, draws rain, and wets the terrain.
export class Weather implements System {
  kind: WeatherKind = "clear";
  private forced: WeatherKind | null = null;
  private hours = W.startHour;
  private w: Weights = { cloudy: 0, rain: 0, fog: 0 };
  private wet = 0;
  private t = 0;
  private terrain: StandardMaterial | null = null;
  private rain: Mesh;
  private rainMat: StandardMaterial;
  private buf = new Float32Array(R.streaks * 16);
  private seeds: Float32Array; // x, y, z base in 0..1 per streak
  private tilt: Quaternion;
  private slantX: number;
  private m = new Matrix();
  private p = new Vector3();

  constructor(private scene: Scene, private lighting: Lighting) {
    this.seeds = new Float32Array(R.streaks * 3);
    for (let i = 0; i < this.seeds.length; i++) this.seeds[i] = hash01(i, 99);
    const lean = Math.atan2(R.slant, R.fall);
    this.tilt = Quaternion.RotationAxis(Vector3.Forward(), lean); // leans toward +x like the fall drift
    this.slantX = R.slant;
    this.rain = MeshBuilder.CreateBox("rain", { width: R.width, height: R.length, depth: R.width }, scene);
    this.rainMat = new StandardMaterial("rainMat", scene);
    this.rainMat.disableLighting = true;
    this.rainMat.emissiveColor = new Color3(0.75, 0.8, 0.9);
    this.rainMat.fogEnabled = false;
    this.rain.material = this.rainMat;
    this.rain.isPickable = false;
    this.rain.alwaysSelectAsActiveMesh = true; // the instance cloud moves with the camera, never frustum cull it
    this.rain.thinInstanceSetBuffer("matrix", this.buf, 16, false);
    this.rain.setEnabled(false);
  }

  /** How hard it is raining, 0..1. */
  get rainAmount(): number { return weatherEffects(this.w).rain; }

  /** Dev override. Pass null to go back to the schedule. */
  setWeather(k: WeatherKind | null): void { this.forced = k; }

  update(dt: number): void {
    this.t += dt;
    this.hours += (dt * 24) / (CONFIG.time.dayLengthMinutes * 60);
    this.kind = this.forced ?? scheduleKind(this.hours);
    this.w = stepWeights(this.w, targetWeights(this.kind), dt);
    const fx = weatherEffects(this.w);
    this.wet = stepWet(this.wet, fx.rain, dt);
    this.lighting.setWeather(fx);
    this.dampTerrain();
    this.drawRain(fx.rain);
  }

  private dampTerrain(): void {
    this.terrain ??= this.scene.getMaterialByName("terrainMat") as StandardMaterial | null; // streams in after this system is created
    const d = 1 - this.wet * W.wetDarken;
    this.terrain?.diffuseColor.set(d, d, d);
  }

  private drawRain(amount: number): void {
    const n = Math.round(R.streaks * amount);
    this.rain.setEnabled(n > 0);
    if (n === 0) return;
    this.rainMat.alpha = R.alpha * Math.min(1, amount * 1.5);
    const cam = this.scene.activeCamera?.globalPosition;
    if (!cam) return;
    const bx = R.boxXZ * 2, by = R.boxY;
    for (let i = 0; i < n; i++) {
      const sx = this.seeds[i * 3]!, sy = this.seeds[i * 3 + 1]!, sz = this.seeds[i * 3 + 2]!;
      const x = cam.x + wrap(sx * bx + this.slantX * this.t - cam.x, bx) - R.boxXZ;
      const z = cam.z + wrap(sz * bx - cam.z, bx) - R.boxXZ;
      const y = cam.y - 4 + wrap(sy * by - R.fall * this.t - cam.y, by);
      Matrix.ComposeToRef(Vector3.OneReadOnly, this.tilt, this.p.set(x, y, z), this.m);
      this.m.copyToArray(this.buf, i * 16);
    }
    this.rain.thinInstanceCount = n;
    this.rain.thinInstanceBufferUpdated("matrix");
  }
}
