import type { Circle, Colliders } from "../props/colliders";
import type { Mesh, Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { advancePhase, smoothYaw } from "../player/avatarAnim";
import {
  findChatPairs, legSwing, partMatrix, separationPush, sidestepTarget,
} from "../props/crowdMath";
import { mulberry32 } from "../props/ambientMath";
import { buildCrowdMeshes } from "../world/crowdMeshes";

const K = CONFIG.crowd;
const MAX_GRADE = Math.tan(CONFIG.student.slopeLimitDeg * Math.PI / 180);
type HeightAt = (x: number, z: number) => number;
type Rgb = readonly [number, number, number];
const FAR_K = 1.7 / K.torsoH; // far LOD: torso box stretched from feet to head height

interface Student {
  live: boolean; heading: number; roam: number; speed: number; yaw: number; phase: number;
  x: number; z: number; offX: number; offZ: number; scale: number;
  chat: number; partner: number; cool: number; moving: number; // chat seconds left, partner index, cooldown, gait speed
}

// About 60 students roaming outdoor terrain near the player. 3 draw calls: torso, head, legs (two instances per student).
// Students beyond nearLod collapse to the stretched torso only. Beyond recycleRange they respawn near the player.
// shortcut: one sidestep per student per frame from a single mover, upgrade to a spatial grid if the count passes a few hundred.
export class Crowd implements System {
  private rng = mulberry32(K.seed);
  private st: Student[];
  private xs = new Float32Array(K.count);
  private zs = new Float32Array(K.count);
  private liveFlags: boolean[] = new Array<boolean>(K.count).fill(false);
  private freeFlags: boolean[] = new Array<boolean>(K.count).fill(false);
  private tBuf = new Float32Array(K.count * 16);
  private hBuf = new Float32Array(K.count * 16);
  private lBuf = new Float32Array(K.count * 32);
  private tCol = new Float32Array(K.count * 4);
  private hCol = new Float32Array(K.count * 4);
  private lCol = new Float32Array(K.count * 8);
  private meshes: { torso: Mesh; head: Mesh; leg: Mesh };
  private colorsDirty = true;
  private prev: { x: number; z: number } | null = null;
  private vel = { x: 0, z: 0 };

  constructor(
    scene: Scene, private heightAt: HeightAt, private player: () => { x: number; z: number },
    private colliders: Colliders, private terrainAt: (x: number, z: number) => boolean,
    private blocked: (x: number, z: number, y: number) => boolean,
    private fittedFloorAt: HeightAt = () => -Infinity,
  ) {
    this.st = Array.from({ length: K.count }, () => ({
      live: false, heading: 0, roam: 0, speed: 0, yaw: 0, phase: 0, x: 0, z: 0, offX: 0, offZ: 0, scale: 1, chat: 0, partner: -1, cool: 0, moving: 0,
    }));
    this.meshes = buildCrowdMeshes(scene);
    const { torso, head, leg } = this.meshes;
    torso.thinInstanceSetBuffer("matrix", this.tBuf, 16, false); torso.thinInstanceSetBuffer("color", this.tCol, 4, false);
    head.thinInstanceSetBuffer("matrix", this.hBuf, 16, false); head.thinInstanceSetBuffer("color", this.hCol, 4, false);
    leg.thinInstanceSetBuffer("matrix", this.lBuf, 16, false); leg.thinInstanceSetBuffer("color", this.lCol, 4, false);
    for (const m of [torso, head, leg]) { m.alwaysSelectAsActiveMesh = true; m.isPickable = false; } // matrices rewritten each frame
  }

  /** Feeds the live students to the player collision as moving circles. */
  colliderSource = (visit: (c: Circle) => void): void => {
    for (let i = 0; i < this.st.length; i++) {
      const q = this.st[i]!;
      if (!q.live) continue;
      const x = q.x + q.offX, z = q.z + q.offZ;
      visit({ x, z, r: CONFIG.colliders.personR, y0: this.floorAt(x, z), h: CONFIG.colliders.personH });
    }
  };

  /** Counts for the report and the debug overlay. */
  get stats(): { live: number; triangles: number; drawCalls: number } {
    const tri = (m: Mesh) => (m.getTotalIndices() / 3) * m.thinInstanceCount;
    return { live: this.liveFlags.filter(Boolean).length, triangles: tri(this.meshes.torso) + tri(this.meshes.head) + tri(this.meshes.leg) * 2, drawCalls: 3 };
  }

  private pick<T>(a: readonly T[]): T { return a[Math.floor(this.rng() * a.length)]!; }

  private spawn(i: number, p: { x: number; z: number }): void {
    for (let tries = 0; tries < K.spawnAttempts; tries++) {
      const angle = this.rng() * 2 * Math.PI;
      const radius = K.spawnMin + this.rng() * (K.range - K.spawnMin);
      const x = p.x + Math.sin(angle) * radius, z = p.z + Math.cos(angle) * radius;
      if (!this.walkable(x, z, this.floorAt(x, z))) continue;
      const student = this.st[i]!;
      this.turn(student);
      Object.assign(student, {
        live: true, speed: K.speedMin + this.rng() * (K.speedMax - K.speedMin), yaw: student.heading, phase: this.rng() * 2 * Math.PI,
        x, z, offX: 0, offZ: 0, scale: 1 + (this.rng() * 2 - 1) * K.heightVar, chat: 0, partner: -1, cool: this.rng() * K.chat.cooldownSec,
      });
      const set = (arr: Float32Array, o: number, c: Rgb) => { arr[o] = c[0]; arr[o + 1] = c[1]; arr[o + 2] = c[2]; arr[o + 3] = 1; };
      const jit = 0.9 + this.rng() * 0.2; // small brightness variation so repeats do not read as clones
      const shirt = this.pick(K.shirts).map((v) => v * jit) as unknown as Rgb, pants = this.pick(K.pants);
      set(this.tCol, i * 4, shirt); set(this.hCol, i * 4, this.pick(K.skins));
      set(this.lCol, i * 8, pants); set(this.lCol, i * 8 + 4, pants);
      this.colorsDirty = true;
      return;
    }
  }

  private turn(s: Student): void {
    s.heading = this.rng() * 2 * Math.PI;
    s.roam = K.roamMinSec + this.rng() * (K.roamMaxSec - K.roamMinSec);
  }

  private floorAt(x: number, z: number): number {
    return Math.max(this.heightAt(x, z), this.fittedFloorAt(x, z));
  }

  private canCross(from: Student, x: number, z: number, y0: number, y: number, distance: number): boolean {
    const rise = y - y0, limit = distance * MAX_GRADE;
    if (Math.abs(rise) <= limit) return true;
    if (Math.abs(rise) > CONFIG.student.stepHeight) return false;
    const terrainRise = this.heightAt(x, z) - this.heightAt(from.x, from.z);
    return Math.abs(rise - terrainRise) > limit;
  }

  private walkable(x: number, z: number, y: number): boolean {
    if (!this.terrainAt(x, z)) return false;
    const r = CONFIG.colliders.personR;
    if (this.blocked(x, z, y) || this.blocked(x + r, z, y) || this.blocked(x - r, z, y)
      || this.blocked(x, z + r, y) || this.blocked(x, z - r, y)) return false;
    const resolved = this.colliders.resolve(x, z, r, y, false);
    return resolved.x === x && resolved.z === z;
  }

  private endChat(i: number): void {
    const s = this.st[i]!, j = s.partner;
    s.chat = 0; s.partner = -1; s.cool = K.chat.cooldownSec;
    if (j >= 0 && this.st[j]!.partner === i) this.endChat(j);
  }

  update(dt: number): void {
    dt = Math.min(dt, 0.1);
    if (dt <= 0) return;
    const p = this.player();
    if (this.prev) { // player (or ridden scooter) velocity from position change
      const k = Math.min(1, dt * 10);
      this.vel.x += ((p.x - this.prev.x) / dt - this.vel.x) * k;
      this.vel.z += ((p.z - this.prev.z) / dt - this.vel.z) * k;
    }
    this.prev = { x: p.x, z: p.z };

    this.st.forEach((s, i) => {
      if (s.live && Math.hypot(s.x - p.x, s.z - p.z) > K.recycleRange) { if (s.partner >= 0) this.endChat(i); s.live = false; }
      if (!s.live) this.spawn(i, p);
      this.xs[i] = s.x + s.offX; this.zs[i] = s.z + s.offZ; this.liveFlags[i] = s.live;
      this.freeFlags[i] = s.live && s.chat <= 0 && s.cool <= 0;
    });

    findChatPairs(this.xs, this.zs, this.freeFlags, K.chat.dist, K.chat.chancePerSec * dt, this.rng).forEach(([a, b]) => {
      const secs = K.chat.minSec + this.rng() * (K.chat.maxSec - K.chat.minSec);
      this.st[a]!.chat = this.st[b]!.chat = secs;
      this.st[a]!.partner = b; this.st[b]!.partner = a;
    });

    this.st.forEach((s, i) => { if (s.live) this.step(s, i, dt, p); this.write(s, i, p); });
    const dirty = this.colorsDirty;
    this.colorsDirty = false;
    for (const m of Object.values(this.meshes)) {
      m.thinInstanceBufferUpdated("matrix");
      if (dirty) m.thinInstanceBufferUpdated("color");
    }
  }

  private step(s: Student, i: number, dt: number, p: { x: number; z: number }): void {
    s.cool = Math.max(0, s.cool - dt);
    let moving = 0;
    let y0 = this.floorAt(s.x, s.z);
    if (s.chat > 0) {
      s.chat -= dt;
      const o = this.st[s.partner];
      if (o) s.yaw = smoothYaw(s.yaw, Math.atan2(o.x - s.x, o.z - s.z), dt);
      if (s.chat <= 0) this.endChat(i);
    } else {
      s.roam -= dt;
      if (s.roam <= 0) this.turn(s);
      const distance = s.speed * dt;
      const x = s.x + Math.sin(s.heading) * distance, z = s.z + Math.cos(s.heading) * distance;
      const y = this.floorAt(x, z);
      if (this.canCross(s, x, z, y0, y, distance) && this.walkable(x, z, y)) {
        s.x = x; s.z = z;
        y0 = y;
        s.yaw = smoothYaw(s.yaw, s.heading, dt);
        moving = s.speed;
      } else {
        this.turn(s);
      }
    }
    // Keep the separation and sidestep offsets on walkable terrain.
    const sep = separationPush(i, this.xs, this.zs, this.liveFlags, K.sepRadius);
    const side = sidestepTarget(s.x + s.offX, s.z + s.offZ, p.x, p.z, this.vel.x, this.vel.z, K.sidestep.radius, K.sidestep.minSpeed, K.sidestep.offset);
    let tx = sep.x * K.sepStrength + side.x, tz = sep.z * K.sepStrength + side.z;
    const m = Math.hypot(tx, tz);
    if (m > K.offsetMax) { tx *= K.offsetMax / m; tz *= K.offsetMax / m; }
    const k = Math.min(1, dt * K.offsetRate);
    const offX = s.offX + (tx - s.offX) * k, offZ = s.offZ + (tz - s.offZ) * k;
    const x = s.x + offX, z = s.z + offZ;
    const y = offX || offZ ? this.floorAt(x, z) : y0;
    const safe = this.canCross(s, x, z, y0, y, Math.hypot(offX, offZ)) && this.walkable(x, z, y);
    s.offX = safe ? offX : 0; s.offZ = safe ? offZ : 0;
    s.phase = advancePhase(s.phase, moving, dt);
    s.moving = moving;
  }

  private write(s: Student, i: number, p: { x: number; z: number }): void {
    if (!s.live) {
      partMatrix(this.tBuf, i, 0, -1000, 0, 0, 0, 0, 0, 0); partMatrix(this.hBuf, i, 0, -1000, 0, 0, 0, 0, 0, 0);
      partMatrix(this.lBuf, 2 * i, 0, -1000, 0, 0, 0, 0, 0, 0); partMatrix(this.lBuf, 2 * i + 1, 0, -1000, 0, 0, 0, 0, 0, 0);
      return;
    }
    const x = s.x + s.offX, z = s.z + s.offZ, g = this.floorAt(x, z), sc = s.scale;
    if (Math.hypot(x - p.x, z - p.z) > K.nearLod) {
      partMatrix(this.tBuf, i, x, g - K.hipY * FAR_K * sc, z, s.yaw, 0, K.farWidth * sc, FAR_K * sc, K.farWidth * sc);
      partMatrix(this.hBuf, i, 0, -1000, 0, 0, 0, 0, 0, 0);
      partMatrix(this.lBuf, 2 * i, 0, -1000, 0, 0, 0, 0, 0, 0); partMatrix(this.lBuf, 2 * i + 1, 0, -1000, 0, 0, 0, 0, 0, 0);
      return;
    }
    const sw = legSwing(s.phase, s.moving, CONFIG.student.walk, CONFIG.avatar.walkSwing);
    const c = Math.cos(s.yaw), sn = Math.sin(s.yaw), hip = g + K.hipY * sc, lx = K.legX * sc;
    partMatrix(this.tBuf, i, x, g, z, s.yaw, 0, sc, sc, sc);
    partMatrix(this.hBuf, i, x, g, z, s.yaw, 0, sc, sc, sc);
    partMatrix(this.lBuf, 2 * i, x - c * lx, hip, z + sn * lx, s.yaw, sw, sc, sc, sc);
    partMatrix(this.lBuf, 2 * i + 1, x + c * lx, hip, z - sn * lx, s.yaw, -sw, sc, sc, sc);
  }

  dispose(): void { Object.values(this.meshes).forEach((m) => m.dispose()); }
}
