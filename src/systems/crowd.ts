import type { Circle, Colliders } from "../props/colliders";
import type { Mesh, Scene, TransformNode } from "@babylonjs/core";
import { Avatar } from "../player/avatar";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { advancePhase, avatarPose, smoothYaw } from "../player/avatarAnim";
import {
  findChatPairs, separationPush, sidestepTarget,
} from "../props/crowdMath";
import { advance, lanePose, type RoadNet, type Spot } from "../props/roadMath";
import { mulberry32 } from "../props/ambientMath";

const K = CONFIG.crowd;
const MAX_GRADE = Math.tan(CONFIG.student.slopeLimitDeg * Math.PI / 180);
type HeightAt = (x: number, z: number) => number;
const FAR = -1000; // dead slots park below the world at zero scale

/** One outfit: a posed player rig, and one thin-instanced mesh per body part shared by every student wearing it. */
interface Outfit { rig: Avatar; parts: { mesh: Mesh; nodes: TransformNode[]; buf: Float32Array }[] }

function buildOutfit(scene: Scene, look: (typeof K.looks)[number], wearers: number): Outfit {
  const rig = new Avatar(scene, look, look.skin, look.pants);
  const byName = new Map<string, { mesh: Mesh; nodes: TransformNode[] }>();
  for (const mesh of rig.meshes) {
    const node = mesh.parent as TransformNode, part = byName.get(mesh.name);
    mesh.parent = null;
    if (mesh.name === "avatarGliderMesh") mesh.dispose();
    else if (part) { part.nodes.push(node); mesh.dispose(); } // left and right limbs are the same shape
    else byName.set(mesh.name, { mesh, nodes: [node] });
  }
  const parts = [...byName].map(([name, { mesh, nodes }]) => {
    const buf = new Float32Array(wearers * nodes.length * 16);
    mesh.name = `crowd_${name}`;
    mesh.thinInstanceSetBuffer("matrix", buf, 16, false);
    mesh.alwaysSelectAsActiveMesh = true; // matrices rewritten each frame
    return { mesh, nodes, buf };
  });
  return { rig, parts };
}

interface Student {
  live: boolean; heading: number; roam: number; speed: number; yaw: number; phase: number;
  x: number; z: number; offX: number; offZ: number; scale: number;
  spot: Spot | null; chat: number; partner: number; cool: number; moving: number; // chat seconds left, partner index, cooldown, gait speed
}

// About 60 students roaming outdoor terrain near the player, drawn with the player model: 7 draw calls per outfit.
// Beyond recycleRange they respawn near the player.
// shortcut: one sidestep per student per frame from a single mover, upgrade to a spatial grid if the count passes a few hundred.
export class Crowd implements System {
  private rng = mulberry32(K.seed);
  private st: Student[];
  private xs = new Float32Array(K.count);
  private zs = new Float32Array(K.count);
  private liveFlags: boolean[] = new Array<boolean>(K.count).fill(false);
  private freeFlags: boolean[] = new Array<boolean>(K.count).fill(false);
  private outfits: Outfit[];
  private time = 0;
  private starts: Spot[] = [];
  private prev: { x: number; z: number } | null = null;
  private vel = { x: 0, z: 0 };

  constructor(
    scene: Scene, private heightAt: HeightAt, private player: () => { x: number; z: number },
    private colliders: Colliders, private terrainAt: (x: number, z: number) => boolean,
    private blocked: (x: number, z: number, y: number) => boolean,
    private fittedFloorAt: HeightAt = () => -Infinity,
    private walks: RoadNet | null = null, // sidewalks to follow; without them students roam
    private mayCross: (from: { x: number; z: number }, to: { x: number; z: number }) => boolean = () => true,
  ) {
    walks?.lines.forEach((l, road) => { for (let s = 3; s < l.length; s += 6) this.starts.push({ road, s, dir: 1 }); });
    this.st = Array.from({ length: K.count }, () => ({
      live: false, heading: 0, roam: 0, speed: 0, yaw: 0, phase: 0, x: 0, z: 0, offX: 0, offZ: 0, scale: 1, chat: 0, partner: -1, cool: 0, moving: 0, spot: null,
    }));
    this.outfits = K.looks.map((look) => buildOutfit(scene, look, Math.ceil(K.count / K.looks.length)));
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
    const parts = this.outfits.flatMap((o) => o.parts);
    return { live: this.liveFlags.filter(Boolean).length, triangles: parts.reduce((n, { mesh }) => n + (mesh.getTotalIndices() / 3) * mesh.thinInstanceCount, 0), drawCalls: parts.length };
  }

  private spawn(i: number, p: { x: number; z: number }): void {
    for (let tries = 0; tries < K.spawnAttempts; tries++) {
      const angle = this.rng() * 2 * Math.PI;
      const radius = K.spawnMin + this.rng() * (K.range - K.spawnMin);
      let x = p.x + Math.sin(angle) * radius, z = p.z + Math.cos(angle) * radius, spot: Spot | null = null;
      if (this.walks) {
        const start = this.starts[Math.floor(this.rng() * this.starts.length)];
        if (!start) return;
        spot = { ...start, dir: this.rng() < 0.5 ? 1 : -1 };
        const q = lanePose(this.walks, spot), d = Math.hypot(q.x - p.x, q.z - p.z);
        if (d < K.spawnMin || d > K.range) continue;
        x = q.x; z = q.z;
      }
      if (!this.walkable(x, z, this.floorAt(x, z))) continue;
      const student = this.st[i]!;
      this.turn(student);
      Object.assign(student, {
        live: true, speed: K.speedMin + this.rng() * (K.speedMax - K.speedMin), yaw: student.heading, phase: this.rng() * 2 * Math.PI,
        x, z, spot, offX: 0, offZ: 0, scale: 1 + (this.rng() * 2 - 1) * K.heightVar, chat: 0, partner: -1, cool: this.rng() * K.chat.cooldownSec,
      });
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

    this.time += dt;
    this.st.forEach((s, i) => { if (s.live) this.step(s, i, dt, p); this.write(s, i); });
    for (const o of this.outfits) for (const part of o.parts) part.mesh.thinInstanceBufferUpdated("matrix");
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
      let hold = false;
      if (this.walks && s.spot) { // head for the next point on the sidewalk, waiting at the curb for the light
        let q = lanePose(this.walks, s.spot);
        if (Math.hypot(q.x - s.x, q.z - s.z) < 0.8) { s.spot = advance(this.walks, s.spot, 1.2, this.rng); q = lanePose(this.walks, s.spot); }
        s.heading = Math.atan2(q.x - s.x, q.z - s.z);
        hold = !this.mayCross(s, q);
      } else if (s.roam <= 0) this.turn(s);
      if (!hold) {
      const distance = s.speed * dt;
      const x = s.x + Math.sin(s.heading) * distance, z = s.z + Math.cos(s.heading) * distance;
      const y = this.floorAt(x, z);
      if (this.canCross(s, x, z, y0, y, distance) && this.walkable(x, z, y)) {
        s.x = x; s.z = z;
        y0 = y;
        s.yaw = smoothYaw(s.yaw, s.heading, dt);
        moving = s.speed;
      } else if (s.spot) {
        s.spot = { ...s.spot, dir: s.spot.dir > 0 ? -1 : 1 }; // something in the way: go back
      } else {
        this.turn(s);
      }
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

  private write(s: Student, i: number): void {
    const n = this.outfits.length, { rig, parts } = this.outfits[i % n]!, slot = Math.floor(i / n);
    const x = s.x + s.offX, z = s.z + s.offZ;
    if (s.live) {
      rig.root.scaling.setAll(s.scale);
      rig.place(x, this.floorAt(x, z), z, s.yaw);
      rig.apply(avatarPose({ mode: "walk", speed: s.moving, grounded: true, vy: 0, slide: false, ride: null, phase: s.phase, time: this.time + i, climbT: 0 }));
    } else {
      rig.root.scaling.setAll(0);
      rig.root.position.y = FAR;
    }
    rig.root.computeWorldMatrix(true);
    for (const node of rig.root.getDescendants(false)) node.computeWorldMatrix(true); // parents come first
    for (const part of parts) part.nodes.forEach((node, k) => node.getWorldMatrix().copyToArray(part.buf, (slot * part.nodes.length + k) * 16));
  }

  dispose(): void { for (const o of this.outfits) { o.rig.dispose(); o.parts.forEach(({ mesh }) => mesh.dispose()); } }
}
