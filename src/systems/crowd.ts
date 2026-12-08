import type { Circle, Colliders } from "../props/colliders";
import { Matrix, type Mesh, type Scene, type TransformNode } from "@babylonjs/core";
import { Avatar, geoMesh, paint, vertexColorMaterial } from "../player/avatar";
import { lookPieces, pieceGeo, SIDED, slotColor } from "../player/bodyShapes";
import { heightScale, randomLook, type Look } from "../player/character";
import { knockAt, launch, ragdollPose, restFor } from "../player/knock";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { advancePhase, avatarPose, gaitStyle,  smoothYaw, strideLen, type GaitStyle } from "../player/avatarAnim";
import {
  findChatPairs, separationPush, sidestepTarget,
} from "../props/crowdMath";
import { advance, lanePose, type RoadNet, type Spot } from "../props/roadMath";
import { mulberry32 } from "../props/ambientMath";

const K = CONFIG.crowd;
const MAX_GRADE = Math.tan(CONFIG.student.slopeLimitDeg * Math.PI / 180);
type HeightAt = (x: number, z: number) => number;
const FAR = -1000; // dead slots park below the world at zero scale

/** One white-shaded mesh per body piece shape that any student wears, thin-instanced with a color per wearer.
 * Draw calls follow the number of shapes, not of outfits, so every student can wear a different combination. */
interface Part { mesh: Mesh; buf: Float32Array }
/** Where one worn piece of a student goes: its instance in a part, the piece's own scale, and the rig joint it follows. */
interface Entry { part: Part; at: number; local: Matrix; node: TransformNode }

export function buildCrowdParts(scene: Scene, looks: readonly Look[], rig: Avatar): { parts: Part[]; entries: Entry[][] } {
  const mat = vertexColorMaterial(scene, "crowd");
  const groups = new Map<string, { student: number; color: readonly number[]; local: Matrix; node: TransformNode }[]>();
  looks.forEach((look, student) => {
    for (const p of lookPieces(look)) {
      const [sx, sy, sz] = p.scale, [px, py, pz] = p.pivot;
      const local = Matrix.Translation(-px, -py, -pz).multiply(Matrix.Scaling(sx, sy, sz)).multiply(Matrix.Translation(px, py, pz));
      const nodes = SIDED.has(p.bone) ? rig.bones[p.bone] : rig.bones[p.bone].slice(0, 1);
      const list = groups.get(p.key) ?? [];
      for (const node of nodes) list.push({ student, color: slotColor(look, p.slot), local, node });
      groups.set(p.key, list);
    }
  });
  const parts: Part[] = [], entries: Entry[][] = looks.map(() => []);
  for (const [key, list] of groups) {
    const mesh = paint(geoMesh(scene, `crowd_${key}`, pieceGeo(key)), [1, 1, 1], 0, 0, 0, true);
    mesh.material = mat;
    mesh.isPickable = false;
    mesh.layerMask = CONFIG.render.sharedLayerMask;
    const buf = new Float32Array(list.length * 16), colors = new Float32Array(list.length * 4);
    list.forEach((e, i) => colors.set([e.color[0]!, e.color[1]!, e.color[2]!, 1], i * 4));
    mesh.thinInstanceSetBuffer("matrix", buf, 16, false);
    mesh.thinInstanceSetBuffer("color", colors, 4, true); // multiplies the baked shading
    mesh.alwaysSelectAsActiveMesh = true; // matrices rewritten each frame
    const part = { mesh, buf };
    parts.push(part);
    list.forEach((e, at) => entries[e.student]!.push({ part, at, local: e.local, node: e.node }));
  }
  return { parts, entries };
}

/** A driver's car: where the door is (null once it is taken or gone), and getting back in. */
export interface Home { door: () => { x: number; z: number } | null; enter: () => void }

interface Student {
  home: Home | null; homing: boolean; // a carjacked driver, and whether they are on the way back
  live: boolean; heading: number; roam: number; speed: number; run: number; pace: number; yaw: number; phase: number;
  x: number; z: number; offX: number; offZ: number; scale: number;
  spot: Spot | null; chat: number; partner: number; cool: number; moving: number; // chat seconds left, partner index, cooldown, gait speed
  cur: number; acc: number; yawRate: number; idle: number; wait: boolean; chatT: number; ko: number; move: number; vx: number; vz: number; chase: number; swing: number; grab: number; door: number; rest: number; // rest: seconds this knockdown stays on the ground. ko: seconds into a knockdown, -1 on their feet; chase: seconds left getting even
   style: GaitStyle; // eased pace and its change, turn rate, seconds stopped, held at a curb, seconds chatting
}

// About 60 students roaming outdoor terrain near the player, drawn with the player's body: each a random look, one draw call per piece shape worn.
// Beyond recycleRange they respawn near the player.
// shortcut: one sidestep per student per frame from a single mover, upgrade to a spatial grid if the count passes a few hundred.
export class Crowd implements System {
  private rng = mulberry32(K.seed);
  private st: Student[];
  private xs = new Float32Array(K.count);
  private zs = new Float32Array(K.count);
  private liveFlags: boolean[] = new Array<boolean>(K.count).fill(false);
  private freeFlags: boolean[] = new Array<boolean>(K.count).fill(false);
  private looks: Look[];
  private rig: Avatar;
  private rigNodes: TransformNode[];
  private parts: Part[];
  private entries: Entry[][];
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
      home: null, homing: false, live: false, heading: 0, roam: 0, speed: 0, run: 0, pace: 0, yaw: 0, phase: 0, x: 0, z: 0, offX: 0, offZ: 0, scale: 1, chat: 0, partner: -1, cool: 0, moving: 0, spot: null,
      cur: 0, acc: 0, yawRate: 0, idle: 0, wait: false, chatT: 0, ko: -1, move: 0, vx: 0, vz: 0, chase: 0, swing: 0, grab: 0, door: 0, rest: 0, style: gaitStyle(0),
    }));
    this.st.forEach((s, i) => { s.style = gaitStyle(i + 1); });
    const deck = new Map<string, number[]>();
    this.looks = Array.from({ length: K.count }, () => randomLook(this.rng, deck));
    this.rig = new Avatar(scene, undefined, false); // one bare rig, posed for each student in turn
    this.rigNodes = this.rig.root.getDescendants(false) as TransformNode[]; // parents come first
    ({ parts: this.parts, entries: this.entries } = buildCrowdParts(scene, this.looks, this.rig));
  }

  /** Feeds the live students to the player collision as moving circles. */
  colliderSource = (visit: (c: Circle) => void): void => {
    for (let i = 0; i < this.st.length; i++) {
      const q = this.st[i]!;
      if (!q.live || q.ko >= 0) continue;
      const x = q.x + q.offX, z = q.z + q.offZ;
      visit({ x, z, r: CONFIG.colliders.personR, y0: this.floorAt(x, z), h: CONFIG.colliders.personH });
    }
  };

  /** Counts for the report and the debug overlay. */
  get stats(): { live: number; triangles: number; drawCalls: number } {
    const parts = this.parts;
    return { live: this.liveFlags.filter(Boolean).length, triangles: parts.reduce((n, { mesh }) => n + (mesh.getTotalIndices() / 3) * mesh.thinInstanceCount, 0), drawCalls: parts.length };
  }

  private nearest(x: number, z: number, allow: (dx: number, dz: number, d: number, i: number) => boolean): number {
    let best = -1, near: number = CONFIG.avatar.punch.reach;
    this.st.forEach((s, i) => {
      const dx = s.x + s.offX - x, dz = s.z + s.offZ - z, d = Math.hypot(dx, dz);
      if (s.live && s.ko < 0 && d < near && allow(dx, dz, d, i)) { best = i; near = d; }
    });
    return best;
  }

  /** The standing student within reach of feet at (x, y, z), if any (not one far above or below a swinging player). */
  inReach(x: number, y: number, z: number): { x: number; y: number; z: number } | null {
    const i = this.nearest(x, z, (_dx, _dz, _d, j) => Math.abs(this.floorAt(this.st[j]!.x, this.st[j]!.z) - y) < CONFIG.colliders.personH);
    const s = this.st[i];
    return s ? { x: s.x + s.offX, y: this.floorAt(s.x + s.offX, s.z + s.offZ), z: s.z + s.offZ } : null;
  }

  /** A chaser landed their swing, facing yaw. */
  onHitBack: (yaw: number, move: number) => void = () => {};
  /** While the player is on the ground chasers wait for them to get up, and their patience does not run out. */
  playerDown: () => boolean = () => false;
  /** While the player is stepping into a punch, people in reach stand still instead of dodging out of it. */
  playerPunching: () => boolean = () => false;
  /** A chaser who reaches the player's car drags them out of it. */
  playerInCar: () => boolean = () => false;
  pullOut: (x: number, z: number) => void = () => {};
  carSpeed: () => number = () => 0;

  /** Bops the nearest student in front of a punch from (x, z) facing yaw. */
  punch(x: number, z: number, yaw: number, move: number): boolean {
    const best = this.nearest(x, z, (dx, dz, d) => dx * Math.sin(yaw) + dz * Math.cos(yaw) >= d * CONFIG.avatar.punch.coneCos);
    if (best < 0) return false;
    this.knockDown(best, move, yaw, 1);
    return true;
  }

  /** A car at (x, z) travelling toward yaw sends everyone at its nose flying. Returns how many. */
  ram(x: number, z: number, yaw: number, speed: number): number {
    const R = CONFIG.avatar.ram, power = Math.min(1, Math.max(R.minPower, speed / R.fullSpeed));
    let hits = 0;
    this.st.forEach((s, i) => {
      const dx = s.x + s.offX - x, dz = s.z + s.offZ - z;
      if (!s.live || s.ko >= 0 || Math.hypot(dx, dz) > R.reach || dx * Math.sin(yaw) + dz * Math.cos(yaw) < 0) return;
      this.knockDown(i, R.launch, yaw, power);
      hits++;
    });
    return hits;
  }

  private knockDown(i: number, move: number, yaw: number, power: number): void {
    const s = this.st[i]!, v = launch(move, yaw);
    if (s.partner >= 0) this.endChat(i);
    Object.assign(s, { homing: false, ko: 0, rest: restFor(s.pace), move, vx: v.x * power, vz: v.z * power, chase: 0, swing: 0, grab: 0, cur: 0, moving: 0, wait: false, yaw: yaw + Math.PI }); // faces the hit, so falls away
  }

  /** Puts a student at (x, z) who is out to get the player: the farthest unbusy one is borrowed. They take a moment to find their feet. */
  recruit(x: number, z: number, home: Home): void {
    const p = this.player(), C = CONFIG.avatar.chase;
    let best = -1, far = -1;
    this.st.forEach((s, i) => {
      const d = s.live ? Math.hypot(s.x - p.x, s.z - p.z) : Infinity;
      if (s.ko < 0 && s.chase <= 0 && d > far) { best = i; far = d; }
    });
    const s = this.st[best];
    if (!s) return;
    if (s.partner >= 0) this.endChat(best);
    if (!s.live) Object.assign(s, { live: true, scale: heightScale(this.looks[best]!), pace: 0.5, speed: (K.speedMin + K.speedMax) / 2, run: (C.speedMin + C.speedMax) / 2 });
    Object.assign(s, { home, homing: false, x, z, offX: 0, offZ: 0, spot: null, cur: 0, ko: -1, swing: 0, grab: 0, door: 0, chase: C.sec, yaw: Math.atan2(p.x - x, p.z - z) });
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
      const pace = this.rng(), C = CONFIG.avatar.chase; // one number sets how fast they walk, run and get up
      Object.assign(student, {
        live: true, home: null, homing: false, pace, speed: K.speedMin + pace * (K.speedMax - K.speedMin), run: C.speedMin + pace * (C.speedMax - C.speedMin), yaw: student.heading, phase: this.rng() * 2 * Math.PI,
        x, z, spot, offX: 0, offZ: 0, cur: 0, idle: 0, wait: false, ko: -1, chase: 0, swing: 0, grab: 0, scale: heightScale(this.looks[i]!) * (1 + (this.rng() * 2 - 1) * K.heightVar), chat: 0, partner: -1, cool: this.rng() * K.chat.cooldownSec,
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
      this.st[a]!.chatT = this.st[b]!.chatT = 0;
      this.st[a]!.partner = b; this.st[b]!.partner = a;
    });

    this.time += dt;
    this.st.forEach((s, i) => { if (s.live) this.step(s, i, dt, p); this.write(s, i); });
    for (const part of this.parts) part.mesh.thinInstanceBufferUpdated("matrix");
  }

  private step(s: Student, i: number, dt: number, p: { x: number; z: number }): void {
    s.cool = Math.max(0, s.cool - dt);
    if (s.ko >= 0) { // flying, then lying there, then getting up angry
      const flying = knockAt(s.move, s.ko, s.rest).q < 1;
      s.ko += dt;
      if (flying) {
        const x = s.x + s.vx * dt, z = s.z + s.vz * dt;
        if (this.walkable(x + s.offX, z + s.offZ, this.floorAt(x + s.offX, z + s.offZ))) { s.x = x; s.z = z; } // a wall stops the flight
      }
      if (knockAt(s.move, s.ko, s.rest).done) { s.ko = -1; s.chase = CONFIG.avatar.chase.sec; }
      return;
    }
    if (s.chase > 0) return this.chase(s, dt, p);
    if (s.homing) return this.goHome(s, dt);
    if (this.playerPunching() && Math.hypot(s.x + s.offX - p.x, s.z + s.offZ - p.z) < CONFIG.avatar.punch.reach) { s.moving = s.cur = 0; return; }
    let moving = 0, hold = false;
    let y0 = this.floorAt(s.x, s.z);
    const yaw0 = s.yaw, cur0 = s.cur;
    if (s.chat > 0) {
      s.chat -= dt;
      s.chatT += dt;
      const o = this.st[s.partner];
      if (o) s.yaw = smoothYaw(s.yaw, Math.atan2(o.x - s.x, o.z - s.z), dt);
      if (s.chat <= 0) this.endChat(i);
      hold = true; // brake to a stop beside the partner
    } else {
      s.roam -= dt;
      if (this.walks && s.spot) { // head for the next point on the sidewalk, waiting at the curb for the light
        let q = lanePose(this.walks, s.spot);
        if (Math.hypot(q.x - s.x, q.z - s.z) < 0.8) { s.spot = advance(this.walks, s.spot, 1.2, this.rng); q = lanePose(this.walks, s.spot); }
        s.heading = Math.atan2(q.x - s.x, q.z - s.z);
        hold = !this.mayCross(s, q);
      } else if (s.roam <= 0) this.turn(s);
    }
    s.wait = hold && s.chat <= 0;
    // Ease into the pace and brake at a curb or a chat; the gait follows the eased pace, so the feet stay planted through both.
    s.cur = hold ? Math.max(0, s.cur - K.decel * dt) : Math.min(s.speed, s.cur + K.accel * dt);
    if (s.cur > 0) {
      const distance = s.cur * dt;
      const x = s.x + Math.sin(s.heading) * distance, z = s.z + Math.cos(s.heading) * distance;
      const y = this.floorAt(x, z);
      if (this.canCross(s, x, z, y0, y, distance) && this.walkable(x, z, y)) {
        s.x = x; s.z = z;
        y0 = y;
        if (s.chat <= 0) s.yaw = smoothYaw(s.yaw, s.heading, dt);
        moving = s.cur;
      } else if (s.spot) {
        s.cur = 0;
        s.spot = { ...s.spot, dir: s.spot.dir > 0 ? -1 : 1 }; // something in the way: go back
      } else {
        s.cur = 0;
        this.turn(s);
      }
    }
    s.idle = moving < CONFIG.avatar.idleBelow ? s.idle + dt : 0;
    const ease = 1 - Math.exp(-CONFIG.avatar.inputRate * dt); // smoothed, so a dead stop or a sharp corner does not jerk the lean for a frame
    s.acc += ((s.cur - cur0) / dt - s.acc) * ease;
    s.yawRate += (Math.atan2(Math.sin(s.yaw - yaw0), Math.cos(s.yaw - yaw0)) / dt - s.yawRate) * ease;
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
    s.phase = advancePhase(s.phase, moving, dt, strideLen(moving, s.style.stride));
    s.moving = moving;
  }

  private chase(s: Student, dt: number, p: { x: number; z: number }): void {
    const C = CONFIG.avatar.chase, P = CONFIG.avatar.punch, x0 = s.x + s.offX, z0 = s.z + s.offZ;
    const d = Math.hypot(p.x - x0, p.z - z0), yaw = Math.atan2(p.x - x0, p.z - z0);
    s.yaw = smoothYaw(s.yaw, yaw, dt);
    const waiting = s.swing === 0 && this.playerDown();
    if (!waiting) s.chase -= dt;
    s.moving = 0;
    if (s.grab > 0) { s.grab = Math.max(0, s.grab - dt); return; } // a beat after yanking the door, then they come for us
    if (this.playerInCar() && d < C.carReach) {
      // They fumble with the door for carGraceSec; a car that gets moving shakes them off and starts the count over.
      s.door = this.carSpeed() < C.carShakeSpeed ? s.door + dt : 0;
      s.chase = Math.max(s.chase, C.afterPullSec);
      if (s.door < C.carGraceSec) return;
      this.pullOut(x0, z0);
      s.door = 0;
      s.grab = C.grabSec;
      return;
    }
    s.door = 0;
    if (s.swing > 0) { // follow through of a swing that already landed
      s.swing = Math.max(0, s.swing - dt);
      if (s.swing === 0) { s.chase = 0; s.homing = s.home !== null; } // got even
    } else if (d < C.reach) {
      if (waiting) return; // standing over them
      // The hit lands on contact: waiting for a windup would let a running player slip away. The swing starts at its strike.
      s.move = Math.floor(this.rng() * P.moves.length);
      s.swing = s.chase = P.sec * (1 - P.windup);
      this.onHitBack(yaw, s.move);
    } else {
      const step = s.run * dt, x = s.x + Math.sin(yaw) * step, z = s.z + Math.cos(yaw) * step;
      if (this.walkable(x + s.offX, z + s.offZ, this.floorAt(x + s.offX, z + s.offZ))) { s.x = x; s.z = z; s.moving = s.run; }
    }
    s.phase = advancePhase(s.phase, s.moving, dt, strideLen(s.moving, s.style.stride));
    if (s.chase <= 0) { // done: back to the closest stretch of sidewalk
      s.chase = 0; s.swing = 0; s.cur = 0; s.cool = K.chat.cooldownSec;
      if (this.walks) {
        let best = Infinity;
        for (const start of this.starts) {
          const q = lanePose(this.walks, start), far = Math.hypot(q.x - s.x, q.z - s.z);
          if (far < best) { best = far; s.spot = { ...start }; }
        }
      }
    }
  }

  private goHome(s: Student, dt: number): void {
    const door = s.home!.door();
    if (!door) { s.home = null; s.homing = false; return; } // somebody has the car again: walk it off
    const dx = door.x - s.x, dz = door.z - s.z, d = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
    s.yaw = smoothYaw(s.yaw, yaw, dt);
    s.moving = Math.min(s.run, CONFIG.avatar.chase.returnSpeed);
    const step = s.moving * dt, x = s.x + Math.sin(yaw) * step, z = s.z + Math.cos(yaw) * step;
    const open = d > CONFIG.avatar.chase.reach && this.walkable(x, z, this.floorAt(x, z));
    if (open) { s.x = x; s.z = z; s.offX = s.offZ = 0; } else { // at the door, or as close as the way allows
      s.home!.enter();
      s.home = null; s.homing = false; s.live = false;
    }
    s.phase = advancePhase(s.phase, s.moving, dt, strideLen(s.moving, s.style.stride));
  }

  private write(s: Student, i: number): void {
    const rig = this.rig, x = s.x + s.offX, z = s.z + s.offZ;
    if (s.live) {
      rig.root.scaling.setAll(s.scale);
      rig.place(x, this.floorAt(x, z) + (s.ko >= 0 ? knockAt(s.move, s.ko, s.rest).y : 0), z, s.yaw);
      const turn = Math.floor(s.chatT / CONFIG.avatar.chat.turnSec);
      rig.apply(s.ko >= 0 ? ragdollPose(s.move, s.ko, s.rest) : avatarPose({ mode: "walk", speed: s.moving, grounded: true, vy: 0, slide: false, ride: null, phase: s.phase, time: this.time + i, climbT: 0,
        stride: strideLen(s.moving, s.style.stride), scale: s.scale, style: s.style, accel: s.acc, yawRate: s.yawRate, idleT: s.idle, wait: s.wait, seed: i,
        punchP: s.swing > 0 ? 1 - s.swing / CONFIG.avatar.punch.sec : null, punchMove: s.move,
        chat: s.chat > 0 ? { talk: (turn + (i < s.partner ? 0 : 1)) % 2 === 0, t: s.chatT - turn * CONFIG.avatar.chat.turnSec } : null }));
    } else {
      rig.root.scaling.setAll(0);
      rig.root.position.y = FAR;
    }
    rig.root.computeWorldMatrix(true);
    for (const node of this.rigNodes) node.computeWorldMatrix(true);
    for (const e of this.entries[i]!) e.local.multiplyToArray(e.node.getWorldMatrix(), e.part.buf, e.at * 16);
  }

  dispose(): void { this.rig.dispose(); this.parts.forEach(({ mesh }) => mesh.dispose()); }
}
