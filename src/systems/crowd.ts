import type { Circle, Colliders } from "../props/colliders";
import type { Mesh, Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { advancePhase, smoothYaw } from "../player/avatarAnim";
import {
  buildPoly, chooseNext, findChatPairs, legSwing, nearbyPolys, partMatrix, polyAt, separationPush, sidestepTarget,
  type Poly, type Pt,
} from "../props/crowdMath";
import { mulberry32 } from "../props/ambientMath";
import { buildCrowdMeshes } from "../world/crowdMeshes";

const K = CONFIG.crowd;
type HeightAt = (x: number, z: number) => number;
type Rgb = readonly [number, number, number];
const FAR_K = 1.7 / K.torsoH; // far LOD: torso box stretched from feet to head height

interface Student {
  live: boolean; poly: number; s: number; dir: 1 | -1; speed: number; yaw: number; phase: number;
  x: number; z: number; offX: number; offZ: number; scale: number;
  chat: number; partner: number; cool: number; moving: number; // chat seconds left, partner index, cooldown, gait speed
}

// About 60 students walking sidewalk polylines near the player. 3 draw calls: torso, head, legs (two instances per student).
// Students beyond nearLod collapse to the stretched torso only. Beyond recycleRange they respawn near the player.
// shortcut: one sidestep per student per frame from a single mover, upgrade to a spatial grid if the count passes a few hundred.
export class Crowd implements System {
  private rng = mulberry32(K.seed);
  private polys: Poly[];
  private near: number[] = [];
  private nearTimer: number = K.polyRefreshSec;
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

  constructor(scene: Scene, ways: readonly (readonly Pt[])[], private heightAt: HeightAt, private player: () => { x: number; z: number }) {
    this.polys = ways.filter((w) => w.length >= 2).map((w) => buildPoly([...w]));
    this.st = Array.from({ length: K.count }, () => ({
      live: false, poly: 0, s: 0, dir: 1, speed: 0, yaw: 0, phase: 0, x: 0, z: 0, offX: 0, offZ: 0, scale: 1, chat: 0, partner: -1, cool: 0, moving: 0,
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
      if (q.live) visit({ x: q.x, z: q.z, r: CONFIG.colliders.personR, y0: this.heightAt(q.x, q.z), h: CONFIG.colliders.personH });
    }
  };

  /** Counts for the report and the debug overlay. */
  get stats(): { live: number; triangles: number; drawCalls: number } {
    const tri = (m: Mesh) => (m.getTotalIndices() / 3) * m.thinInstanceCount;
    return { live: this.liveFlags.filter(Boolean).length, triangles: tri(this.meshes.torso) + tri(this.meshes.head) + tri(this.meshes.leg) * 2, drawCalls: 3 };
  }

  private pick<T>(a: readonly T[]): T { return a[Math.floor(this.rng() * a.length)]!; }

  private spawn(i: number, p: { x: number; z: number }): void {
    for (let tries = 0; tries < 8 && this.near.length; tries++) {
      const pi = this.pick(this.near), poly = this.polys[pi]!, s = this.rng() * poly.len;
      const at = polyAt(poly, s, 1), d = Math.hypot(at.x - p.x, at.z - p.z);
      if (d < K.spawnMin || d > K.range) continue;
      const dir = this.rng() < 0.5 ? 1 : -1, a = polyAt(poly, s, dir);
      Object.assign(this.st[i]!, {
        live: true, poly: pi, s, dir, speed: K.speedMin + this.rng() * (K.speedMax - K.speedMin), yaw: a.yaw, phase: this.rng() * 6.28,
        x: a.x, z: a.z, offX: 0, offZ: 0, scale: 1 + (this.rng() * 2 - 1) * K.heightVar, chat: 0, partner: -1, cool: this.rng() * K.chat.cooldownSec,
      });
      const set = (arr: Float32Array, o: number, c: Rgb) => { arr[o] = c[0]; arr[o + 1] = c[1]; arr[o + 2] = c[2]; arr[o + 3] = 1; };
      const jit = 0.9 + this.rng() * 0.2; // small brightness variation so repeats do not read as clones
      const shirt = this.pick(K.shirts).map((v) => v * jit) as unknown as Rgb, pants = this.pick(K.pants);
      set(this.tCol, i * 4, shirt); set(this.hCol, i * 4, this.pick(K.skins));
      set(this.lCol, i * 8, pants); set(this.lCol, i * 8 + 4, pants);
      this.colorsDirty = true;
      return;
    }
    this.st[i]!.live = false; // no sidewalk in range this frame, retry next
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
    if ((this.nearTimer += dt) >= K.polyRefreshSec) { this.nearTimer = 0; this.near = nearbyPolys(this.polys, p.x, p.z, K.polyRadius); }

    this.st.forEach((s, i) => {
      if (s.live && Math.hypot(s.x - p.x, s.z - p.z) > K.recycleRange) { if (s.partner >= 0) this.endChat(i); s.live = false; }
      if (!s.live) this.spawn(i, p);
      this.xs[i] = s.x; this.zs[i] = s.z; this.liveFlags[i] = s.live;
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
    if (s.chat > 0) {
      s.chat -= dt;
      const o = this.st[s.partner];
      if (o) s.yaw = smoothYaw(s.yaw, Math.atan2(o.x - s.x, o.z - s.z), dt);
      if (s.chat <= 0) this.endChat(i);
    } else {
      moving = s.speed;
      const poly = this.polys[s.poly]!;
      s.s += s.dir * s.speed * dt;
      if (s.s <= 0 || s.s >= poly.len) {
        const nx = chooseNext(this.polys, s.poly, s.s >= poly.len, K.joinDist, this.rng());
        if (nx) { s.poly = nx.poly; s.s = nx.s; s.dir = nx.dir; } else { s.dir = (s.dir === 1 ? -1 : 1); s.s = Math.min(Math.max(s.s, 0), poly.len); }
      }
      const at = polyAt(this.polys[s.poly]!, s.s, s.dir);
      s.x = at.x; s.z = at.z;
      s.yaw = smoothYaw(s.yaw, at.yaw, dt);
    }
    // Offset from the path: separation from neighbours plus stepping aside for a fast mover, smoothed and clamped.
    const sep = separationPush(i, this.xs, this.zs, this.liveFlags, K.sepRadius);
    const side = sidestepTarget(s.x + s.offX, s.z + s.offZ, p.x, p.z, this.vel.x, this.vel.z, K.sidestep.radius, K.sidestep.minSpeed, K.sidestep.offset);
    let tx = sep.x * K.sepStrength + side.x, tz = sep.z * K.sepStrength + side.z;
    const m = Math.hypot(tx, tz);
    if (m > K.offsetMax) { tx *= K.offsetMax / m; tz *= K.offsetMax / m; }
    const k = Math.min(1, dt * K.offsetRate);
    s.offX += (tx - s.offX) * k; s.offZ += (tz - s.offZ) * k;
    s.phase = advancePhase(s.phase, moving, dt);
    s.moving = moving;
  }

  private write(s: Student, i: number, p: { x: number; z: number }): void {
    if (!s.live) {
      partMatrix(this.tBuf, i, 0, -1000, 0, 0, 0, 0, 0, 0); partMatrix(this.hBuf, i, 0, -1000, 0, 0, 0, 0, 0, 0);
      partMatrix(this.lBuf, 2 * i, 0, -1000, 0, 0, 0, 0, 0, 0); partMatrix(this.lBuf, 2 * i + 1, 0, -1000, 0, 0, 0, 0, 0, 0);
      return;
    }
    const x = s.x + s.offX, z = s.z + s.offZ, g = this.heightAt(x, z), sc = s.scale;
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

export async function loadCrowd(scene: Scene, heightAt: HeightAt, player: () => { x: number; z: number }, colliders?: Colliders): Promise<Crowd | null> {
  try {
    const res = await fetch("/world/paths.json");
    if (!res.ok) return null;
    const ways = (await res.json()) as { kind: string; points: Pt[]; area?: true }[];
    const walk = ways.filter((w) => !w.area && K.sidewalkKinds.includes(w.kind)).map((w) => w.points);
    const crowd = walk.length ? new Crowd(scene, walk, heightAt, player) : null;
    if (crowd) colliders?.addDynamic(crowd.colliderSource);
    return crowd;
  } catch { return null; } // no baked paths: no crowd
}
