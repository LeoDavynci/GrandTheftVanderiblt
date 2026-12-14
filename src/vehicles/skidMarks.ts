import { Color3, Mesh, StandardMaterial, VertexBuffer, VertexData, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { bodyMiddle, type CarState } from "./carPhysics";

const K = CONFIG.skid;

export interface Pt { x: number; z: number }

/** Pure: ground contact points of the four wheels, front left, front right, rear left, rear right. Yaw 0 faces +z. */
export function wheelPoints(x: number, z: number, yaw: number, axle: number, track: number): Pt[] {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const at = (a: number, s: number): Pt => ({ x: x + fx * a + rx * s, z: z + fz * a + rz * s });
  return [at(axle, -track), at(axle, track), at(-axle, -track), at(-axle, track)];
}

/** Pure: how dark a mark laid at this strength still is at this age. Full until the fade, then down to nothing by lifeSec. */
export function markAlpha(age: number, strength: number): number {
  const fade = Math.min(1, Math.max(0, (K.lifeSec - age) / K.fadeSec));
  return K.alpha * Math.min(1, strength) * fade;
}

/** A car that may be sliding: ours or another player's. front and rear are 0..1 skid amounts per axle; speed in m/s. */
export interface SkidCar { id: number; x: number; y: number; z: number; yaw: number; speed: number; front: number; rear: number }

/** Pure: our own car as a SkidCar (id 0), from its pose and physics state. */
export function skidCarOf(p: { x: number; y: number; z: number; yaw: number }, s: Pick<CarState, "skidF" | "skidR" | "vLong" | "vLat">): SkidCar {
  return { id: 0, x: p.x, y: p.y, z: p.z, yaw: p.yaw, speed: Math.hypot(s.vLong, s.vLat), front: s.skidF, rear: s.skidR };
}

/** Pure: how hard each wheel is marking (0 when below the threshold), front left, front right, rear left, rear right. */
export function wheelStrength(c: Pick<SkidCar, "front" | "rear">): number[] {
  const f = c.front >= K.from ? c.front : 0, r = c.rear >= K.from ? c.rear : 0;
  return [f, f, r, r];
}

/** Pure: a wheel's ground height. The terrain, unless the car is on a deck or a bridge well off it; then the car's own height. */
export function markHeight(terrain: number, carY: number): number {
  return (Math.abs(terrain - carY) < K.maxStep ? terrain : carY) + K.lift;
}

interface Trail { x: number; y: number; z: number }

/**
 * Temporary tire marks behind every sliding car on screen (ours and other players'): each wheel lays a strip of quads at the
 * contact patch, joined end to end while it keeps sliding. One mesh with a ring buffer of maxQuads, so one draw call; the oldest marks are overwritten
 * and every mark fades out lifeSec after it was laid.
 */
export class SkidMarks {
  private readonly mesh: Mesh;
  private readonly pos: Float32Array;
  private readonly col: Float32Array;
  private readonly born: Float32Array;
  private readonly strength: Float32Array;
  private readonly trails = new Map<number, (Trail | null)[]>(); // per car id, per wheel
  private next = 0;
  private used = 0;
  private t = 0;
  private fadeT = 0;
  private posDirty = false;

  constructor(
    scene: Scene,
    private readonly cars: () => readonly SkidCar[],
    private readonly heightAt: (x: number, z: number) => number,
  ) {
    const n = K.maxQuads;
    this.pos = new Float32Array(n * 12);
    this.col = new Float32Array(n * 16);
    this.born = new Float32Array(n).fill(-1e9);
    this.strength = new Float32Array(n);
    const idx = new Uint32Array(n * 6);
    for (let q = 0; q < n; q++) idx.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
    const normals = new Float32Array(n * 12);
    for (let v = 0; v < n * 4; v++) normals[v * 3 + 1] = 1;
    this.mesh = new Mesh("skidMarks", scene);
    const vd = new VertexData();
    vd.positions = this.pos; vd.normals = normals; vd.colors = this.col; vd.indices = idx;
    vd.applyToMesh(this.mesh, true);
    const mat = new StandardMaterial("skidMarks", scene);
    mat.specularColor = Color3.Black();
    mat.backFaceCulling = false;
    mat.zOffset = -2; // drawn over the road it lies on, never z fighting
    this.mesh.material = mat;
    this.mesh.hasVertexAlpha = true;
    this.mesh.isPickable = false;
    this.mesh.alwaysSelectAsActiveMesh = true; // the marks move about, so skip the stale bounding box
    this.mesh.setEnabled(false);
  }

  update(dt: number): void {
    this.t += dt;
    const cars = this.cars();
    for (const id of this.trails.keys()) if (!cars.some((c) => c.id === id)) this.trails.delete(id); // got out, or left
    for (const c of cars) this.lay(c);
    if (this.used === 0) return;
    this.fadeT += dt;
    if (this.posDirty || this.fadeT >= 1 / K.fadeHz) { this.fadeT = 0; this.refresh(); }
  }

  private lay(c: SkidCar): void {
    const strength = wheelStrength(c);
    let trails = this.trails.get(c.id);
    if (!trails) this.trails.set(c.id, (trails = [null, null, null, null]));
    const mid = bodyMiddle(c.x, c.z, c.yaw);
    wheelPoints(mid.x, mid.z, c.yaw, CONFIG.traffic.axle, K.track).forEach((w, i) => {
      const s = strength[i]!;
      if (s <= 0) { trails[i] = null; return; }
      const cur: Trail = { x: w.x, y: markHeight(this.heightAt(w.x, w.z), c.y), z: w.z };
      const prev = trails[i];
      if (!prev) { trails[i] = cur; return; }
      const d = Math.hypot(cur.x - prev.x, cur.z - prev.z);
      if (d < K.minStep) return;
      if (d > K.maxGap) { trails[i] = cur; return; } // a teleport or a hit: start a new strip
      this.quad(prev, cur, d, s);
      trails[i] = cur;
    });
  }

  /** One strip piece from a to b, a tire wide across the way the wheel moved (in a spin that is not the way the car points). */
  private quad(a: Trail, b: Trail, d: number, s: number): void {
    const q = this.next, sx = ((b.z - a.z) / d) * K.width / 2, sz = (-(b.x - a.x) / d) * K.width / 2;
    this.pos.set([a.x - sx, a.y, a.z - sz, a.x + sx, a.y, a.z + sz, b.x + sx, b.y, b.z + sz, b.x - sx, b.y, b.z - sz], q * 12);
    this.born[q] = this.t;
    this.strength[q] = s;
    this.next = (q + 1) % K.maxQuads;
    this.used = Math.min(K.maxQuads, this.used + 1);
    this.posDirty = true;
    this.mesh.setEnabled(true);
  }

  /** Re-color every mark for its age, and push the buffers to the GPU. */
  private refresh(): void {
    const [r, g, b] = K.color;
    let alive = 0;
    for (let q = 0; q < K.maxQuads; q++) {
      const a = markAlpha(this.t - this.born[q]!, this.strength[q]!);
      if (a > 0) alive++;
      for (let v = 0, o = q * 16; v < 4; v++, o += 4) { this.col[o] = r; this.col[o + 1] = g; this.col[o + 2] = b; this.col[o + 3] = a; }
    }
    if (this.posDirty) this.mesh.updateVerticesData(VertexBuffer.PositionKind, this.pos);
    this.mesh.updateVerticesData(VertexBuffer.ColorKind, this.col);
    this.posDirty = false;
    if (alive === 0) { this.used = 0; this.mesh.setEnabled(false); }
  }
}
