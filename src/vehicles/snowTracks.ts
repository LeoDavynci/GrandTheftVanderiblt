import { Color3, Mesh, StandardMaterial, VertexBuffer, VertexData, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { MAX_WHEELS, trackAlpha, trackHeight, trackStep, snowStrength, trackWidth, type TrailKind } from "./wheelTrailMath";

const K = CONFIG.wheelTrails.snow;

/**
 * Thin dark tracks left in snow by the player's wheels, like SkidMarks but for every wheel while moving. Each wheel lays a strip of
 * quads from where it last marked; one mesh with a ring buffer of maxQuads, so one draw call; every quad fades out lifeSec after it
 * was laid. Nothing here allocates per frame: the buffers and the per wheel state are fixed arrays.
 */
export class SnowTracks {
  private readonly mesh: Mesh;
  private readonly pos: Float32Array;
  private readonly col: Float32Array;
  private readonly born: Float32Array;
  private readonly strength: Float32Array;
  private readonly lastX = new Float64Array(MAX_WHEELS);
  private readonly lastY = new Float64Array(MAX_WHEELS);
  private readonly lastZ = new Float64Array(MAX_WHEELS);
  private readonly has: boolean[] = new Array<boolean>(MAX_WHEELS).fill(false);
  private next = 0;
  private used = 0;
  private t = 0;
  private fadeT = 0;
  private posDirty = false;

  constructor(scene: Scene) {
    const n = K.maxQuads;
    this.pos = new Float32Array(n * 12);
    this.col = new Float32Array(n * 16);
    this.born = new Float32Array(n).fill(-1e9);
    this.strength = new Float32Array(n);
    const idx = new Uint32Array(n * 6);
    for (let q = 0; q < n; q++) idx.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
    const normals = new Float32Array(n * 12);
    for (let v = 0; v < n * 4; v++) normals[v * 3 + 1] = 1;
    const [r, g, b] = K.color;
    for (let v = 0; v < n * 4; v++) { this.col[v * 4] = r; this.col[v * 4 + 1] = g; this.col[v * 4 + 2] = b; }
    this.mesh = new Mesh("snowTracks", scene);
    const vd = new VertexData();
    vd.positions = this.pos; vd.normals = normals; vd.colors = this.col; vd.indices = idx;
    vd.applyToMesh(this.mesh, true);
    const mat = new StandardMaterial("snowTracks", scene);
    mat.specularColor = Color3.Black();
    mat.backFaceCulling = false;
    mat.zOffset = -2; // drawn over the ground it lies on, never z fighting; the units beat the path layers' own offset
    mat.zOffsetUnits = -K.zUnits;
    this.mesh.material = mat;
    this.mesh.hasVertexAlpha = true;
    this.mesh.isPickable = false;
    this.mesh.alwaysSelectAsActiveMesh = true; // the strips move about, so skip the stale bounding box
    this.mesh.setEnabled(false);
  }

  /** Lift the pen: the next mark of this wheel starts a new strip (not moving, in the air, in the open again). */
  lift(wheel: number): void { this.has[wheel] = false; }

  /** Lay a mark for one wheel at its ground contact point. terrain is the ground height there, rideY the ride's own, cover the snow on the ground (0..1): it sets the mark's depth and darkness. */
  lay(wheel: number, x: number, z: number, terrain: number, rideY: number, kind: TrailKind, cover: number): void {
    const y = trackHeight(terrain, rideY, cover), strength = snowStrength(cover);
    if (!this.has[wheel]) { this.set(wheel, x, y, z); return; }
    const px = this.lastX[wheel]!, py = this.lastY[wheel]!, pz = this.lastZ[wheel]!, d = Math.hypot(x - px, z - pz);
    const step = trackStep(d);
    if (step === "wait") return;
    if (step === "restart") { this.set(wheel, x, y, z); return; }
    this.quad(px, py, pz, x, y, z, d, trackWidth(kind), strength);
    this.set(wheel, x, y, z);
  }

  /** Age every mark; push the buffers to the GPU when something was laid or the fade is due. */
  update(dt: number): void {
    this.t += dt;
    if (this.used === 0) return;
    this.fadeT += dt;
    if (this.posDirty || this.fadeT >= 1 / K.fadeHz) { this.fadeT = 0; this.refresh(); }
  }

  private set(wheel: number, x: number, y: number, z: number): void {
    this.lastX[wheel] = x; this.lastY[wheel] = y; this.lastZ[wheel] = z; this.has[wheel] = true;
  }

  /** One strip piece from a to b, width wide across the way the wheel moved. */
  private quad(ax: number, ay: number, az: number, bx: number, by: number, bz: number, d: number, width: number, s: number): void {
    const q = this.next, sx = ((bz - az) / d) * width / 2, sz = (-(bx - ax) / d) * width / 2, p = this.pos, o = q * 12;
    p[o] = ax - sx; p[o + 1] = ay; p[o + 2] = az - sz;
    p[o + 3] = ax + sx; p[o + 4] = ay; p[o + 5] = az + sz;
    p[o + 6] = bx + sx; p[o + 7] = by; p[o + 8] = bz + sz;
    p[o + 9] = bx - sx; p[o + 10] = by; p[o + 11] = bz - sz;
    this.born[q] = this.t;
    this.strength[q] = s;
    this.next = (q + 1) % K.maxQuads;
    this.used = Math.min(K.maxQuads, this.used + 1);
    this.posDirty = true;
    this.mesh.setEnabled(true);
  }

  /** Re-color every mark for its age, and push the buffers to the GPU. */
  private refresh(): void {
    let alive = 0;
    for (let q = 0; q < K.maxQuads; q++) {
      const a = trackAlpha(this.t - this.born[q]!, this.strength[q]!);
      if (a > 0) alive++;
      for (let v = 0, o = q * 16 + 3; v < 4; v++, o += 4) this.col[o] = a;
    }
    if (this.posDirty) this.mesh.updateVerticesData(VertexBuffer.PositionKind, this.pos);
    this.mesh.updateVerticesData(VertexBuffer.ColorKind, this.col);
    this.posDirty = false;
    if (alive === 0) { this.used = 0; this.mesh.setEnabled(false); }
  }
}
