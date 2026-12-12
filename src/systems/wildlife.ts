import type { Mesh, Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { CritterSound, EventBus } from "../core/events";
import type { System } from "../core/game";
import { mulberry32 } from "../props/ambientMath";
import { writeMatrix } from "../props/instanceLod";
import {
  boltRabbit, makeLawns, newRabbit, newRaptor, rabbitPose, raptorWings, stepRabbit, stepRaptor,
  type Lawn, type Perch, type Prey, type Rabbit, type Raptor, type RaptorEvent,
} from "../props/wildlifeMath";
import type { AmbientLife } from "./ambientLife";
import type { Walker } from "../player/walker";
import { skyState } from "../world/sky";
import { buildWildlifeMeshes, type WildlifeMeshes } from "../world/wildlifeMesh";
import { pickLine } from "../player/squirrelActs";

const W = CONFIG.wildlife, RB = W.rabbits, RP = W.raptors;
const FAR = -1000; // parked instances sit far below the world with zero scale
type HeightAt = (x: number, z: number) => number;

// What the player squirrel reads when a raptor comes for it. Comedic, never hurt: every dive misses.
const SPOTTED = {
  falcon: ["Shadow overhead!", "A falcon has its eye on you. Get under a tree or up a trunk."],
  owl: ["Something is watching", "Two huge yellow eyes in a tree. Find cover!"],
} as const;
const MISSED = {
  falcon: ["Missed by a whisker", "The falcon grabs a fistful of air.", "Talons 0, squirrel 1.", "You feel the wind of the wings. Then just wind."],
  owl: ["Missed by a whisker", "The owl swoops past, silent and slightly embarrassed.", "Whoosh. The owl pretends that was on purpose."],
} as const;
const GAVE_UP = { falcon: "The falcon thinks better of it. Trees win.", owl: "The owl loses interest and swivels its head away." } as const;

/** Lawn rabbits, and a falcon or two by day and an owl or two at night that hunt the squirrels (and the player squirrel). Every hunt misses. */
export class Wildlife implements System {
  private rng = mulberry32(W.seed);
  private rabbits: Rabbit[] = Array.from({ length: RB.count }, () => newRabbit(this.rng));
  private raptors: Raptor[] = Array.from({ length: RP.count }, () => newRaptor(this.rng));
  private meshes: WildlifeMeshes;
  private rBuf = new Float32Array(16 * RB.count);
  private bufs = {
    falcon: { fly: new Float32Array(16 * RP.count), wings: new Float32Array(16 * RP.count), perched: new Float32Array(16 * RP.count) },
    owl: { fly: new Float32Array(16 * RP.count), wings: new Float32Array(16 * RP.count), perched: new Float32Array(16 * RP.count) },
  };
  private lawns: Lawn[];
  private perches: Perch[] = [];
  private perchTimer = 10;
  private t = 0;

  constructor(
    scene: Scene, private events: EventBus, private walker: Walker, private ambient: AmbientLife | null,
    lawns: readonly (readonly [number, number][])[], private trees: readonly Perch[], private heightAt: HeightAt,
    private hour: () => number, private inBuilding: (x: number, z: number) => boolean,
  ) {
    this.lawns = makeLawns(lawns);
    this.meshes = buildWildlifeMeshes(scene);
    this.meshes.rabbit.thinInstanceSetBuffer("matrix", this.rBuf, 16, false);
    for (const k of ["falcon", "owl"] as const) for (const p of ["fly", "wings", "perched"] as const) this.meshes[k][p].thinInstanceSetBuffer("matrix", this.bufs[k][p], 16, false);
  }

  private sound(kind: CritterSound, x: number, z: number): void { this.events.emit("critter", { kind, x, z }); }
  private say(title: string, body: string): void { this.events.emit("toast", { title, body }); }

  /** The player as prey: only as a squirrel outdoors. Safe up a trunk, head first in a bin, or tucked against a tree. */
  private playerPrey(): Prey | null {
    const s = this.walker.squirrelState;
    if (!s || this.inBuilding(s.x, s.z)) return null;
    const underTree = this.perches.some((t) => Math.hypot(t.x - s.x, t.z - s.z) <= RP.safeTreeR);
    return { id: "player", x: s.x, y: s.y, z: s.z, safe: s.climbing || s.busy || underTree };
  }

  update(dt: number): void {
    dt = Math.min(dt, 0.1);
    this.t += dt;
    const p = this.walker.body.position;
    this.perchTimer += dt;
    if (this.perchTimer >= 1) { this.perchTimer = 0; this.perches = this.trees.filter((t) => Math.hypot(t.x - p.x, t.z - p.z) <= RP.leash); }
    this.updateRabbits(dt, p.x, p.z);
    this.updateRaptors(dt, p.x, p.z);
  }

  private updateRabbits(dt: number, px: number, pz: number): void {
    const ctx = { px, pz, fear: this.walker.squirrel ? RB.squirrelFearMul : 1, lawns: this.lawns, rng: this.rng, blocked: this.inBuilding };
    this.rabbits.forEach((r0, i) => {
      const r = (this.rabbits[i] = this.lawns.length ? stepRabbit(r0, dt, ctx, RB) : r0);
      if (r.state === "gone") { writeMatrix(this.rBuf, i, 0, FAR, 0, 0, 0, 0, 0); return; }
      const pose = rabbitPose(r, this.t, RB), s = RB.scale;
      writeMatrix(this.rBuf, i, r.x, this.heightAt(r.x, r.z) + pose.lift, r.z, r.heading + pose.twist, s, s * pose.squash, s, pose.pitch);
    });
    this.meshes.rabbit.thinInstanceBufferUpdated("matrix");
  }

  private updateRaptors(dt: number, px: number, pz: number): void {
    const night = skyState(this.hour()).elevationDeg <= CONFIG.ambient.minElevDeg;
    const player = this.playerPrey();
    const squirrels: Prey[] = (this.ambient?.squirrelSpots() ?? []).map((s) => ({ id: `s${s.i}`, x: s.x, y: s.y, z: s.z }));
    const rabbits: Prey[] = this.rabbits.flatMap((r, i) => (r.state === "gone" ? [] : [{ id: `r${i}`, x: r.x, y: this.heightAt(r.x, r.z), z: r.z }]));
    const preyFor = { falcon: [...squirrels, ...(player ? [player] : [])], owl: [...squirrels, ...rabbits, ...(player ? [player] : [])] }; // owls take a rabbit too
    const parked = (b: Float32Array, i: number): void => writeMatrix(b, i, 0, FAR, 0, 0, 0, 0, 0);
    this.raptors.forEach((r0, i) => {
      const ctx = { px, pz, night, groundAt: this.heightAt, prey: preyFor[r0.kind], perches: this.perches, rng: this.rng };
      const { r, ev } = stepRaptor(r0, dt, ctx, RP);
      this.raptors[i] = r;
      if (ev) this.react(r, ev);
      for (const k of ["falcon", "owl"] as const) {
        const b = this.bufs[k];
        if (k !== r.kind || r.state === "gone") { parked(b.fly, i); parked(b.wings, i); parked(b.perched, i); continue; }
        const w = raptorWings(r, this.t, RP[k].flapHz, i), s = RP.scale;
        if (w.perched) { parked(b.fly, i); parked(b.wings, i); writeMatrix(b.perched, i, r.x, r.y, r.z, r.heading, s, s, s); continue; }
        parked(b.perched, i);
        writeMatrix(b.fly, i, r.x, r.y, r.z, r.heading, s, s, s, r.pitch);
        writeMatrix(b.wings, i, r.x, r.y, r.z, r.heading, s * w.spread, s * w.flap, s, r.pitch);
      }
    });
    for (const k of ["falcon", "owl"] as const) for (const m of Object.values(this.meshes[k]) as Mesh[]) m.thinInstanceBufferUpdated("matrix");
  }

  /** Sounds, warnings and the prey's escape. */
  private react(r: Raptor, ev: RaptorEvent): void {
    const call: CritterSound = r.kind === "falcon" ? "screech" : "hoot";
    const isPlayer = ev.prey === "player";
    switch (ev.kind) {
      case "call": this.sound(call, ev.x, ev.z); break;
      case "perch": this.sound("flap", ev.x, ev.z); break;
      case "spot": {
        if (r.kind === "falcon") this.sound("screech", ev.x, ev.z);
        const target = this.preyAt(ev.prey);
        if (!target) break;
        this.sound("alarm", target.x, target.z); // the neighbors raise the alarm and scatter; the target, of course, keeps eating
        this.ambient?.startle(target.x, target.z, 14, ev.prey?.startsWith("s") ? Number(ev.prey.slice(1)) : -1);
        if (isPlayer) this.say(SPOTTED[r.kind][0], SPOTTED[r.kind][1]);
        break;
      }
      case "dive": this.sound("flap", ev.x, ev.z); break;
      case "abort": if (isPlayer) this.say("Phew", GAVE_UP[r.kind]); break;
      case "miss": {
        this.sound("flap", ev.x, ev.z);
        this.sound("alarm", ev.x, ev.z);
        if (isPlayer) {
          this.walker.fling(r.heading, 3, 2.5); // bowled over by the wind of the wings
          this.say("Missed!", pickLine(MISSED[r.kind], this.rng()));
        } else if (ev.prey?.startsWith("s")) this.ambient?.startle(ev.x, ev.z, 3);
        else if (ev.prey?.startsWith("r")) {
          const k = Number(ev.prey.slice(1)), rb = this.rabbits[k];
          if (rb && rb.state !== "gone") this.rabbits[k] = boltRabbit(rb, ev.x, ev.z, RB);
        }
        break;
      }
    }
  }

  private preyAt(id: string | null): { x: number; z: number } | null {
    if (!id) return null;
    if (id === "player") { const s = this.walker.squirrelState; return s ? { x: s.x, z: s.z } : null; }
    if (id.startsWith("r")) { const r = this.rabbits[Number(id.slice(1))]; return r && r.state !== "gone" ? r : null; }
    return this.ambient?.squirrelSpots().find((s) => s.i === Number(id.slice(1))) ?? null;
  }

  dispose(): void {
    this.meshes.rabbit.dispose();
    for (const k of ["falcon", "owl"] as const) for (const m of Object.values(this.meshes[k]) as Mesh[]) m.dispose();
  }
}
