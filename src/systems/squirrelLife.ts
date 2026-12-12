import { Color3, Matrix, Mesh, MeshBuilder, type Scene, StandardMaterial } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus, CritterSound } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import { type SaveData, writeSave } from "../core/save";
import type { Walker } from "../player/walker";
import type { Crowd } from "./crowd";
import type { Bin } from "../world/streetProps";
import type { CampusTree } from "../world/campusTrees";
import type { SquirrelRig } from "../world/squirrelMesh";
import { mulberry32 } from "../props/ambientMath";
import {
  ACORN, BEG_FINDS, BIN_FINDS, BITE_LINES, BOOT_LINES, BURY_LINES, EAT_LINES, EMPTY_BIN_LINES, PAVED_LINES, UNSTASH_LINES,
  acornsFor, addCache, hopArc, nearestWithin, newStats, newUseKey, pickFind, pickLine, stepUse, takeCache, type Cache, type Find, type UseKey,
} from "../player/squirrelActs";

const L = CONFIG.squirrelLife;

type Doing =
  | { kind: "none" }
  | { kind: "rummage"; t: number; bin: number; find: Find | null }
  | { kind: "eat"; t: number }
  | { kind: "dig"; t: number; cache: number } // cache -1 buries what is carried, otherwise digs that one up
  | { kind: "beg"; t: number; who: number };

interface Bit { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; spin: number }

/**
 * Squirrel mode things to do. Left click bites the nearest ankle (they yelp, hop, and run off or stomp after you). E at a trash bin dives in
 * head first for a find; E near an acorn picks it up; with food in your mouth E eats it and holding E buries it, and E at one of your old
 * caches digs it back up. F chitters, which makes people stop and look. Sitting still beside someone on a bench gets you a crumb.
 * Counts and caches are kept in the save. The pure parts are in src/player/squirrelActs.ts.
 */
export class SquirrelLife implements System {
  private doing: Doing = { kind: "none" };
  private carry: Find | null = null;
  private use: UseKey = newUseKey();
  private biteCool = 0;
  private chitterCool = 0;
  private still = 0; // seconds sat still near someone who might share
  private binReady = new Map<number, number>(); // bin index to the time it has something again
  private acornGone = new Map<string, number>(); // "tree:k" to the time it grows back
  private near: { x: number; z: number; key: string }[] = []; // acorns near the player, refreshed now and then
  private nearT = 0;
  private t = 0;
  private prompt = "";
  private rng = mulberry32(4207);
  private carried: Mesh;
  private carriedMat: StandardMaterial;
  private rig: SquirrelRig | null = null;
  private acornMesh: Mesh;
  private acornBuf = new Float32Array(16 * 256);
  private moundMesh: Mesh;
  private moundBuf = new Float32Array(16 * CONFIG.squirrelLife.stashMax);
  private bitMesh: Mesh;
  private bitBuf = new Float32Array(16 * 32);
  private bits: Bit[] = [];

  constructor(scene: Scene, private input: Input, private walker: Walker, private crowd: Crowd | null, private events: EventBus, private save: SaveData,
    private bins: readonly Bin[], private trees: readonly CampusTree[], private heightAt: (x: number, z: number) => number) {
    this.save.squirrel ??= { stats: newStats(), caches: [] };
    this.carriedMat = new StandardMaterial("squirrelCarry", scene);
    this.carriedMat.specularColor = Color3.Black();
    this.carried = MeshBuilder.CreateSphere("squirrelCarry", { diameter: 1, segments: 5 }, scene);
    this.carried.material = this.carriedMat;
    this.carried.isPickable = false;
    this.carried.setEnabled(false);
    this.acornMesh = acornMesh(scene);
    this.acornMesh.thinInstanceSetBuffer("matrix", this.acornBuf, 16, false);
    this.acornMesh.thinInstanceCount = 0;
    this.moundMesh = moundMesh(scene);
    this.moundMesh.thinInstanceSetBuffer("matrix", this.moundBuf, 16, false);
    this.moundMesh.thinInstanceCount = 0;
    this.bitMesh = MeshBuilder.CreateBox("binBits", { size: 1 }, scene);
    const bm = new StandardMaterial("binBits", scene);
    bm.diffuseColor = new Color3(0.92, 0.9, 0.85); bm.specularColor = Color3.Black();
    this.bitMesh.material = bm;
    this.bitMesh.isPickable = false;
    this.bitMesh.alwaysSelectAsActiveMesh = true;
    this.bitMesh.thinInstanceSetBuffer("matrix", this.bitBuf, 16, false);
    this.bitMesh.thinInstanceCount = 0;
    if (crowd) crowd.onBoot = (yaw) => this.booted(yaw);
  }

  private get stats() { return this.save.squirrel!.stats; }
  private get caches(): Cache[] { return this.save.squirrel!.caches; }

  update(dt: number): void {
    this.t += dt;
    this.stepBits(dt);
    this.refreshAcorns(dt);
    const st = this.walker.squirrelState;
    if (!st || !this.walker.enabled) { this.leave(); this.drawMounds(null); return; }
    if (this.walker.squirrel !== this.rig) { // a new rig: hang the carried snack on its mouth
      this.rig = this.walker.squirrel;
      if (this.rig) this.carried.parent = this.rig.mouth;
    }
    this.biteCool = Math.max(0, this.biteCool - dt);
    this.chitterCool = Math.max(0, this.chitterCool - dt);
    const u = stepUse(this.use, this.input.held("KeyE"), dt, L.holdSec);
    this.use = u.key;

    if (this.doing.kind !== "none") this.stepDoing(dt, st);
    else if (st.grounded && !st.climbing) {
      if (this.input.pressed("Mouse0") && this.biteCool === 0) this.bite(st);
      else if (u.tap || u.hold) this.act(st, u.hold);
      else this.beg(dt, st);
    }
    if (this.input.pressed("KeyF") && this.chitterCool === 0 && this.doing.kind !== "rummage") this.chitter(st);
    this.showPrompt(st);
    this.drawCarried();
    this.drawMounds(st);
  }

  /** Squirrel mode ended or the walker is off: drop whatever was going on. */
  private leave(): void {
    if (this.doing.kind !== "none") { this.doing = { kind: "none" }; this.walker.squirrelPerch = null; }
    this.still = 0;
    this.setPrompt("");
    this.carried.setEnabled(false);
  }

  private say(title: string, body: string): void { this.events.emit("toast", { title, body }); }
  private sound(kind: CritterSound, x: number, z: number): void { this.events.emit("critter", { kind, x, z }); }
  private keep(): void { writeSave(this.save); }

  private setPrompt(text: string): void {
    if (text === this.prompt) return;
    this.prompt = text;
    this.events.emit("ridePrompt", { text });
  }

  private showPrompt(st: NonNullable<Walker["squirrelState"]>): void {
    if (this.doing.kind !== "none" || !st.grounded || st.climbing) return this.setPrompt("");
    if (this.carry) return this.setPrompt("Eat your snack, or hold to bury it");
    if (nearestWithin(this.bins, st.x, st.z, L.bins.reach) >= 0) return this.setPrompt("Rummage in the trash");
    if (nearestWithin(this.near, st.x, st.z, L.acorns.reach) >= 0) return this.setPrompt("Grab the acorn");
    if (nearestWithin(this.caches, st.x, st.z, L.digReach) >= 0) return this.setPrompt("Dig up your stash");
    this.setPrompt("");
  }

  /** Left click: a lunge at the nearest ankle. Missing is allowed, and funny. */
  private bite(st: NonNullable<Walker["squirrelState"]>): void {
    const B = L.bite;
    this.biteCool = B.cooldownSec;
    this.walker.squirrelDo("bite", B.lungeSec, 0);
    const hit = this.crowd?.bite(st.x, st.z, st.yaw) ?? null;
    if (!hit) return;
    this.stats.bites++;
    this.sound("yelp", hit.x, hit.z);
    this.say("Chomp", pickLine(BITE_LINES, this.rng()));
    this.keep();
  }

  /** A stomper caught up: a punt and a roll, no harm done. */
  private booted(yaw: number): void {
    const st = this.walker.squirrelState;
    if (!st) return;
    this.doing = { kind: "none" };
    this.walker.fling(yaw, L.bite.bootSpeed, L.bite.bootUp);
    this.sound("boot", st.x, st.z);
    this.say("Oof", pickLine(BOOT_LINES, this.rng()));
  }

  /** E, tapped or held: whatever makes sense where the squirrel stands. */
  private act(st: NonNullable<Walker["squirrelState"]>, held: boolean): void {
    if (this.carry) {
      if (!held) { this.doing = { kind: "eat", t: 0 }; this.walker.squirrelDo("nibble", L.eatSec); this.sound("crunch", st.x, st.z); return; }
      if (st.paved) { this.say("Nope", pickLine(PAVED_LINES, this.rng())); return; }
      this.doing = { kind: "dig", t: 0, cache: -1 };
      this.walker.squirrelDo("dig", L.digSec);
      this.sound("dig", st.x, st.z);
      return;
    }
    const bin = nearestWithin(this.bins, st.x, st.z, L.bins.reach);
    if (bin >= 0) {
      if ((this.binReady.get(bin) ?? 0) > this.t) { this.say("Empty", pickLine(EMPTY_BIN_LINES, this.rng())); return; }
      const total = L.bins.rummageSec + 2 * L.bins.hopSec;
      this.doing = { kind: "rummage", t: 0, bin, find: null };
      this.walker.squirrelDo("rummage", total);
      this.sound("rustle", st.x, st.z);
      return;
    }
    const acorn = nearestWithin(this.near, st.x, st.z, L.acorns.reach);
    if (acorn >= 0) {
      this.acornGone.set(this.near[acorn]!.key, this.t + L.acorns.regrowSec);
      this.near.splice(acorn, 1);
      this.carry = ACORN;
      this.walker.squirrelDo("dig", 0.35, 0.2); // a quick scoop
      this.say("Acorn", ACORN.line);
      return;
    }
    const cache = nearestWithin(this.caches, st.x, st.z, L.digReach);
    if (cache >= 0) {
      this.doing = { kind: "dig", t: 0, cache };
      this.walker.squirrelDo("dig", L.digSec);
      this.sound("dig", st.x, st.z);
    }
  }

  private stepDoing(dt: number, st: NonNullable<Walker["squirrelState"]>): void {
    const d = this.doing;
    if (d.kind === "none") return;
    d.t += dt;
    if (d.kind === "beg") return; // handled in beg()
    if (!st.busy && d.t < 0.05) return; // the hold starts with the move
    if (!st.busy && d.kind !== "rummage") { this.finish(st); return; }
    if (d.kind === "rummage") {
      const B = L.bins, bin = this.bins[d.bin]!, total = B.rummageSec + 2 * B.hopSec;
      if (!st.busy && d.t < total - 0.05) { this.walker.squirrelPerch = null; this.doing = { kind: "none" }; return; } // knocked out of it
      const yaw = Math.atan2(bin.x - st.x, bin.z - st.z), ground = st.y;
      // up onto the rim, head first in, then back down where it started
      if (d.t < B.hopSec) {
        const u = d.t / B.hopSec;
        this.walker.squirrelPerch = { x: st.x + (bin.x - st.x) * u, y: hopArc(ground, bin.top, u, 0.12), z: st.z + (bin.z - st.z) * u, yaw };
      } else if (d.t < B.hopSec + B.rummageSec) {
        this.walker.squirrelPerch = { x: bin.x, y: bin.top + 0.01 * Math.sin(this.t * 30), z: bin.z, yaw: yaw + 0.25 * Math.sin(this.t * 3) };
      } else {
        if (!d.find) this.popOut(d, bin);
        const u = Math.min(1, (d.t - B.hopSec - B.rummageSec) / B.hopSec);
        this.walker.squirrelPerch = { x: bin.x + (st.x - bin.x) * u, y: hopArc(bin.top, ground, u, 0.25), z: bin.z + (st.z - bin.z) * u, yaw: yaw + Math.PI };
        if (u >= 1) { this.walker.squirrelPerch = null; this.walker.squirrelFree(); this.doing = { kind: "none" }; }
      }
    }
  }

  /** Out of the bin with something: food goes in the mouth, junk gets flung over a shoulder. */
  private popOut(d: Extract<Doing, { kind: "rummage" }>, bin: Bin): void {
    const find = pickFind(this.rng());
    d.find = find;
    this.binReady.set(d.bin, this.t + L.bins.binCooldownSec);
    this.stats.bins++;
    this.burst(bin.x, bin.top, bin.z);
    this.sound("pop", bin.x, bin.z);
    if (find.kind === "food") this.carry = find;
    this.say(find.kind === "food" ? "Bin dive" : "Bin dive, sort of", find.line);
    this.keep();
  }

  /** A timed move ran out: eat it, bury it, or dig it up. */
  private finish(st: NonNullable<Walker["squirrelState"]>): void {
    const d = this.doing;
    this.doing = { kind: "none" };
    if (d.kind === "eat" && this.carry) {
      this.carry = null;
      this.stats.eaten++;
      this.say("Snack", `${pickLine(EAT_LINES, this.rng())} Snacks eaten: ${this.stats.eaten}.`);
      this.keep();
    } else if (d.kind === "dig" && d.cache < 0 && this.carry) {
      const yaw = st.yaw, x = st.x + Math.sin(yaw) * 0.12, z = st.z + Math.cos(yaw) * 0.12;
      this.save.squirrel!.caches = addCache(this.caches, { x, z, id: this.carry.id }, L.stashMax);
      this.carry = null;
      this.stats.buried++;
      this.say("Stashed", `${pickLine(BURY_LINES, this.rng())} Caches around campus: ${this.caches.length}.`);
      this.keep();
    } else if (d.kind === "dig" && d.cache >= 0) {
      const c = this.caches[d.cache];
      if (!c) return;
      this.save.squirrel!.caches = takeCache(this.caches, d.cache);
      this.carry = [ACORN, ...BIN_FINDS, ...BEG_FINDS].find((f) => f.id === c.id && f.kind === "food") ?? ACORN;
      this.stats.dugUp++;
      this.say("Stash", pickLine(UNSTASH_LINES, this.rng()));
      this.keep();
    }
  }

  /** Sitting still next to someone on a bench or in a chat: sit up pretty, and after a moment they share. */
  private beg(dt: number, st: NonNullable<Walker["squirrelState"]>): void {
    const B = L.beg;
    const who = !this.carry && st.hs < 0.25 && this.crowd ? this.crowd.begTarget(st.x, st.z, B.range) : -1;
    if (who < 0) { if (this.still > 0) this.walker.squirrelFree(); this.still = 0; return; }
    this.still += dt;
    if (this.still > 0.5 && this.walker.squirrel?.performing !== "beg") this.walker.squirrelDo("beg", B.sec + 0.6, 0);
    if (this.still < B.sec) return;
    this.still = 0;
    const find = pickFind(this.rng(), BEG_FINDS);
    this.crowd!.toss(who, B.cooldownSec);
    this.carry = find;
    this.stats.begged++;
    this.say("Begging works", find.line);
    this.keep();
  }

  /** F: a burst of angry chattering. People nearby stop to look. */
  private chitter(st: NonNullable<Walker["squirrelState"]>): void {
    const C = L.chitter;
    this.chitterCool = C.cooldownSec;
    this.walker.squirrelDo("chitter", C.sec, st.climbing ? 0 : C.sec * 0.6);
    this.sound("chitter", st.x, st.z);
    this.crowd?.lookAt(st.x, st.z, C.range);
  }

  private drawCarried(): void {
    const f = this.carry, rig = this.rig;
    const show = !!f && !!rig && !(this.doing.kind === "eat" && this.doing.t > L.eatSec * 0.85);
    this.carried.setEnabled(show);
    if (!show || !f) return;
    const shrink = this.doing.kind === "eat" ? 1 - 0.7 * (this.doing.t / L.eatSec) : 1, s = (f.id === "acorn" ? 0.03 : 0.036) * shrink;
    this.carried.scaling.set(s * 1.1, s, s * (f.id === "fries" || f.id === "crust" ? 1.9 : 1.2));
    this.carriedMat.diffuseColor.set(f.color[0], f.color[1], f.color[2]);
  }

  /** Acorns lie under trees near the player; refresh the list now and then, and draw what has not been taken. */
  private refreshAcorns(dt: number): void {
    if ((this.nearT -= dt) > 0) return;
    this.nearT = 0.5;
    const me = this.walker.body.position, A = L.acorns, out: { x: number; z: number; key: string }[] = [];
    this.trees.forEach((tr, i) => {
      if (Math.abs(tr.x - me.x) > A.range || Math.abs(tr.z - me.z) > A.range) return;
      acornsFor(i, tr.x, tr.z, A.perTree, A.ringMin, A.ringMax).forEach((p, k) => {
        const key = `${i}:${k}`;
        if ((this.acornGone.get(key) ?? 0) <= this.t && out.length < 256) out.push({ ...p, key });
      });
    });
    this.near = out;
    out.forEach((p, i) => Matrix.Scaling(A.size, A.size, A.size).multiply(Matrix.RotationY(hashYaw(p.key))).multiply(Matrix.Translation(p.x, this.heightAt(p.x, p.z) + A.size * 0.35, p.z)).copyToArray(this.acornBuf, i * 16));
    this.acornMesh.thinInstanceCount = out.length;
    this.acornMesh.thinInstanceBufferUpdated("matrix");
  }

  /** Little dirt mounds where your snacks are buried, shown only to a squirrel. */
  private drawMounds(st: { x: number; z: number } | null): void {
    let n = 0;
    if (st) for (const c of this.caches) {
      if (Math.hypot(c.x - st.x, c.z - st.z) > L.stashShowRange) continue;
      Matrix.Scaling(0.16, 0.035, 0.13).multiply(Matrix.RotationY(hashYaw(`${c.x}`))).multiply(Matrix.Translation(c.x, this.heightAt(c.x, c.z), c.z)).copyToArray(this.moundBuf, n++ * 16);
    }
    if (n === this.moundMesh.thinInstanceCount && n === 0) return;
    this.moundMesh.thinInstanceCount = n;
    this.moundMesh.thinInstanceBufferUpdated("matrix");
  }

  /** Wrappers and napkins fly out of the bin. */
  private burst(x: number, y: number, z: number): void {
    for (let i = 0; i < L.bins.bits; i++) {
      const a = this.rng() * Math.PI * 2, s = 0.8 + this.rng() * 1.6;
      this.bits.push({ x, y: y + 0.05, z, vx: Math.sin(a) * s, vy: 2 + this.rng() * 2, vz: Math.cos(a) * s, life: L.bins.bitSec, spin: this.rng() * 6 });
    }
  }

  private stepBits(dt: number): void {
    if (!this.bits.length && this.bitMesh.thinInstanceCount === 0) return;
    this.bits = this.bits.filter((b) => (b.life -= dt) > 0).slice(-32);
    this.bits.forEach((b, i) => {
      b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      const ground = this.heightAt(b.x, b.z);
      if (b.y < ground + 0.01) { b.y = ground + 0.01; b.vx *= 0.5; b.vz *= 0.5; b.vy = 0; }
      const s = 0.05 * Math.min(1, b.life / 0.2);
      Matrix.Scaling(s, s * 0.15, s * 0.8).multiply(Matrix.RotationYawPitchRoll(b.spin * this.t, b.spin, 0)).multiply(Matrix.Translation(b.x, b.y, b.z)).copyToArray(this.bitBuf, i * 16);
    });
    this.bitMesh.thinInstanceCount = this.bits.length;
    this.bitMesh.thinInstanceBufferUpdated("matrix");
  }
}

const hashYaw = (key: string): number => { let h = 0; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0; return (h % 628) / 100; };

/** An acorn: a brown nut under a darker cap, merged, one unit across. */
function acornMesh(scene: Scene): Mesh {
  const nut = MeshBuilder.CreateSphere("acornNut", { diameter: 1, segments: 5 }, scene);
  nut.scaling.set(0.75, 1, 0.75);
  const cap = MeshBuilder.CreateSphere("acornCap", { diameter: 1, segments: 5, slice: 0.5 }, scene);
  cap.scaling.set(0.85, 0.55, 0.85); cap.position.y = 0.22;
  const nm = new StandardMaterial("acornNut", scene), cm = new StandardMaterial("acornCap", scene);
  nm.diffuseColor = new Color3(0.6, 0.4, 0.2); cm.diffuseColor = new Color3(0.33, 0.24, 0.14);
  nm.specularColor = cm.specularColor = new Color3(0.08, 0.06, 0.04);
  nut.material = nm; cap.material = cm;
  const m = Mesh.MergeMeshes([nut, cap], true, true, undefined, false, true)!;
  m.name = "acorns"; m.isPickable = false; m.alwaysSelectAsActiveMesh = true;
  return m;
}

/** A low dome of fresh dirt, one unit across. */
function moundMesh(scene: Scene): Mesh {
  const m = MeshBuilder.CreateSphere("squirrelCache", { diameter: 1, segments: 6, slice: 0.5 }, scene);
  const mat = new StandardMaterial("squirrelCache", scene);
  mat.diffuseColor = new Color3(0.32, 0.22, 0.13); mat.specularColor = Color3.Black();
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true;
  return m;
}
