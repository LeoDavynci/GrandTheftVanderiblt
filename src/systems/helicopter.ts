import { isTabAudioActive, watchTabAudio } from "../core/audioFocus";
import { mixLevel } from "../core/mixer";
import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, TransformNode, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import type { HeliPad } from "../props/heliPad";
import type { Walker } from "../player/walker";
import { type DroneState, stepDrone } from "./drone";
import { board, HELI_RESPAWN_SEC, HELI_RIDERS, leave, nearHeli, padHeli, respawn, type HeliPose, type HeliState } from "../net/heli";
import type { Net } from "./net";

const H = CONFIG.helicopter, C = CONFIG.camera, DEG = Math.PI / 180;
const SH = CONFIG.student.height;
const PAD_R = H.padR; // meters from the pad where the deck counts as the ground

/** The sky helicopter's shape, nose toward +z about one unit long, scaled up. */
function build(scene: Scene): { root: TransformNode; rotor: TransformNode; tail: TransformNode } {
  const flat = (name: string, c: [number, number, number]): StandardMaterial => { const m = new StandardMaterial(name, scene); m.diffuseColor = new Color3(...c); m.specularColor = Color3.Black(); return m; };
  const hull = flat("playerHeliHull", [0.75, 0.12, 0.12]), dark = flat("playerHeliDark", [0.16, 0.18, 0.22]), blade = flat("playerHeliBlade", [0.3, 0.3, 0.33]);
  const root = new TransformNode("playerHeli", scene), shell = new TransformNode("heliShell", scene); // the shell is lifted so the skids rest on the floor
  shell.parent = root; shell.position.y = H.skidLift;
  const part = (m: Mesh, mat: StandardMaterial, parent: TransformNode, x = 0, y = 0, z = 0): Mesh => { m.material = mat; m.parent = parent; m.position.set(x, y, z); m.isPickable = false; return m; };
  const body = part(MeshBuilder.CreateSphere("heliBody", { diameter: 1, segments: 8 }, scene), hull, shell); body.scaling.set(0.3, 0.3, 0.5);
  part(MeshBuilder.CreateBox("heliWindow", { width: 0.2, height: 0.12, depth: 0.2 }, scene), dark, shell, 0, 0.04, 0.2);
  part(MeshBuilder.CreateBox("heliBoom", { width: 0.06, height: 0.07, depth: 0.55 }, scene), hull, shell, 0, 0.04, -0.5);
  part(MeshBuilder.CreateBox("heliFin", { width: 0.02, height: 0.18, depth: 0.1 }, scene), hull, shell, 0, 0.12, -0.74);
  for (const x of [-0.12, 0.12]) part(MeshBuilder.CreateBox("heliSkid", { width: 0.02, height: 0.02, depth: 0.5 }, scene), dark, shell, x, -0.2, 0.02);
  for (const x of [-0.12, 0.12]) for (const z of [-0.12, 0.14]) part(MeshBuilder.CreateBox("heliStrut", { width: 0.015, height: 0.12, depth: 0.015 }, scene), dark, shell, x, -0.14, z);
  const rotor = new TransformNode("heliRotor", scene); rotor.parent = shell; rotor.position.y = 0.2;
  for (const r of [0, Math.PI / 2]) { const b = part(MeshBuilder.CreateBox("heliBlade", { width: 1.5, height: 0.01, depth: 0.05 }, scene), blade, rotor); b.rotation.y = r; }
  const tail = new TransformNode("heliTail", scene); tail.parent = shell; tail.position.set(0.05, 0.14, -0.76);
  part(MeshBuilder.CreateBox("heliTailBlade", { width: 0.01, height: 0.22, depth: 0.03 }, scene), blade, tail);
  root.scaling.setAll(H.scale);
  return { root, rotor, tail };
}

/** Where it is drawn: root position (the skids' level), facing, and how far it leans into its speed. */
interface Drawn { x: number; y: number; z: number; yaw: number; lean: number }

// One helicopter on the Zeppos tower roof, shared by the room: the first to press E beside it flies, up to three more climb in while it
// sits on the ground. Flies like the drone: WASD, Space up, C down, Shift fast, mouse turns. E on the ground climbs out; E in the air jumps
// out in the zip pose. When the pilot leaves, the first rider takes the controls; when the last one jumps out in the air it crashes and is
// back on the pad after a minute. The relay decides who is aboard (src/net/heli.ts); offline the same rules run here for a room of one.
// shortcut: no collision with buildings or trees, same as the drone, add it when flying into walls matters.
export class Helicopter implements System {
  private pad: HeliPad | null = null;
  private heli: ReturnType<typeof build> | null = null;
  private model: HeliState = padHeli();
  private role: "none" | "pilot" | "rider" = "none";
  private state: DroneState = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  private yaw = 0;
  private pitch = -15 * DEG;
  private lean = 0;
  private drawn: Drawn = { x: 0, y: 0, z: 0, yaw: 0, lean: 0 };
  private vel = { x: 0, y: 0, z: 0 }; // how fast the drawn helicopter is moving, for a rider who jumps
  private wreck: { vx: number; vy: number; vz: number; rest: boolean } | null = null;
  private wreckSec = 0;
  private prompted = "";
  private sound = new Audio("/assets/audio/sfx/helicopter.mp3");
  private volume: number;
  private paused = false;
  private focused = isTabAudioActive();
  private readonly unwatch: () => void;
  private net: Net | null = null;

  constructor(private scene: Scene, private events: EventBus, private input: Input, private walker: Walker, private heightAt: (x: number, z: number) => number, volume: number) {
    this.volume = volume;
    this.sound.loop = true;
    events.on("settingsChanged", (s) => { this.volume = s.volume * mixLevel(s.mix, "helicopters"); this.syncSound(); });
    events.on("pauseChanged", ({ paused }) => { this.paused = paused; this.syncSound(); });
    this.unwatch = watchTabAudio((on) => { this.focused = on; this.syncSound(); });
  }

  private syncSound(): void {
    const active = this.role !== "none" && !this.paused && this.focused;
    this.sound.volume = active ? Math.min(1, this.volume * H.soundGain) : 0;
    if (active) { if (this.sound.paused) void this.sound.play().catch(() => { /* needs a gesture, E is one */ }); }
    else if (!this.sound.paused) this.sound.pause();
  }

  /** Join the room's helicopter: the relay's word on who is aboard replaces the local rules. */
  attach(net: Net): void {
    this.net = net;
    this.walker.hooks = (o, look, reach) => this.hook(o, look, reach);
    net.onHeli = (state, take) => this.apply(state, take);
  }

  /** Called once the Zeppos footprint is known. */
  setPad(pad: HeliPad): void {
    this.pad = pad;
    this.heli ??= build(this.scene);
    this.apply(this.model, 0);
  }

  private get me(): number { return this.net?.id || 1; } // offline we are the only one, id 1
  private get online(): boolean { return !!this.net?.online; }

  private padPose(): HeliPose { const p = this.pad!; return { x: p.x, y: p.y, z: p.z, yaw: p.yaw, vx: 0, vy: 0, vz: 0 }; }
  private restPose(): HeliPose { return this.model.at ?? this.padPose(); }

  private ground(x: number, z: number): number {
    const p = this.pad!;
    return Math.hypot(x - p.x, z - p.z) < PAD_R ? Math.max(p.y, this.heightAt(x, z)) : this.heightAt(x, z); // the deck holds it up near the tower
  }

  /** A new word on who is aboard and what the helicopter is doing. */
  private apply(state: HeliState, take: number): void {
    const was = this.role, prev = this.model;
    this.model = state;
    if (!this.pad || !this.heli) return;
    const role = state.pilot === this.me ? "pilot" : state.riders.includes(this.me) ? "rider" : "none";
    if (state.phase === "wreck" && prev.phase !== "wreck") {
      const p = state.at ?? this.padPose();
      this.drawn = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, lean: 0 };
      this.wreck = { vx: p.vx, vy: p.vy, vz: p.vz, rest: false };
      this.wreckSec = 0;
      this.events.emit("toast", { title: "Helicopter down", body: `It will be back on the roof in ${HELI_RESPAWN_SEC} seconds.` });
    } else if (state.phase !== "wreck") this.wreck = null;
    if (role === "pilot" && was !== "pilot") {
      const from = take === this.me ? state.at ?? { ...this.drawn, vx: this.vel.x, vy: this.vel.y, vz: this.vel.z } : this.restPose(); // a handoff carries on from the pose it had
      this.startPilot(from, was === "none");
    } else if (role === "rider" && was !== "rider") this.startRider();
    else if (role === "none" && was !== "none") this.release();
    this.role = role;
    this.syncSound();
    if (role === "none" && state.phase !== "flying") this.parkAt(state.phase === "wreck" ? this.drawn : this.restPose());
  }

  private parkAt(p: { x: number; y: number; z: number; yaw: number }): void {
    this.drawn = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, lean: 0 };
    this.vel = { x: 0, y: 0, z: 0 };
  }

  private takeCockpit(): void {
    this.walker.resetChaseView();
    this.walker.enabled = false;
    this.walker.hideAvatar(); // everyone aboard is inside; placeCamera brings the avatar back once they step out
    this.events.emit("modeChanged", { mode: "drone" });
  }

  private startPilot(from: HeliPose, fresh: boolean): void {
    this.yaw = from.yaw;
    this.state = { x: from.x, y: from.y, z: from.z, vx: from.vx, vy: from.vy, vz: from.vz };
    if (fresh) this.takeCockpit();
  }

  private startRider(): void {
    const p = this.drawn;
    this.yaw = p.yaw;
    this.takeCockpit();
  }

  /** We are no longer aboard (the relay says so, or the room went away): back on our feet at the pad if we were still in. */
  private release(): void {
    if (this.walker.enabled) return;
    this.sound.pause();
    this.walker.heliYaw = null;
    this.walker.enabled = true;
    const p = this.padPose(), x = p.x + Math.cos(p.yaw) * H.exitSide, z = p.z - Math.sin(p.yaw) * H.exitSide;
    this.walker.placeAt(x, this.ground(x, z), z, p.yaw);
    this.events.emit("modeChanged", { mode: "student" });
  }

  /** The cabin of a helicopter someone else is flying, for webs: where a ray along `look` from `o` first meets it within `reach`. */
  hook(o: Vector3, look: Vector3, reach: number): { t: number; pt: Vector3; track: () => { x: number; y: number; z: number } | null } | null {
    const c = this.hookPoint();
    if (!c) return null;
    const oc = c.subtract(o), tca = Vector3.Dot(oc, look), d2 = oc.lengthSquared() - tca * tca, R = 0.45 * H.scale; // a generous ball round the cabin: it is a moving target
    if (tca < 0 || d2 > R * R) return null;
    const t = Math.max(0, tca - Math.sqrt(R * R - d2));
    return t <= reach ? { t, pt: c, track: () => this.hookPoint() } : null;
  }

  /** The cabin, while someone else is flying: a web can hold on to it. Null when it is parked, ours, or crashed. */
  private hookPoint(): Vector3 | null {
    if (this.role !== "none" || this.model.phase !== "flying" || !this.heli) return null;
    const d = this.drawn;
    return new Vector3(d.x, d.y + H.skidLift * H.scale, d.z);
  }

  /** Whether this player is flying it, riding in it, or neither. For the key hints. */
  get seat(): "none" | "pilot" | "rider" { return this.role; }

  private canBoard(): boolean {
    const w = this.walker;
    return w.enabled && !w.indoors && !w.squirrel && !w.flying && !w.motion.riding && !w.seated;
  }

  private groundedAt(p: { x: number; y: number; z: number }): boolean { return p.y - this.ground(p.x, p.z) < 0.5; }

  /** What E would do right now, and doing it. */
  private offer(): string {
    if (this.role !== "none") return this.groundedAt(this.drawn) ? "Climb out" : "Jump out";
    if (!this.canBoard()) return "";
    const m = this.model, p = m.phase === "parked" ? this.restPose() : this.drawn, b = this.walker.body.position;
    if (m.phase === "wreck" || !nearHeli(b.x, b.z, p, H.boardRange) || Math.abs(this.walker.pose.y - p.y) > 4) return "";
    if (m.phase === "parked") return "Fly helicopter";
    return m.riders.length < HELI_RIDERS && this.groundedAt(this.drawn) ? `Ride with ${this.net?.nameOf(m.pilot) ?? "pilot"}` : "";
  }

  private requestBoard(): void {
    if (this.online) { this.net!.heliBoard(); return; }
    const next = board(this.model, this.me);
    if (next) this.apply(next, 0);
  }

  /** Get out: on the ground we step out the right side, in the air we jump with the helicopter's speed. */
  private getOut(): void {
    const d = this.drawn, grounded = this.groundedAt(d), pilot = this.role === "pilot";
    const side = grounded ? H.exitSide : H.jumpOut, x = d.x + Math.cos(d.yaw) * side, z = d.z - Math.sin(d.yaw) * side;
    const at: HeliPose = { x: d.x, y: d.y, z: d.z, yaw: d.yaw, vx: this.vel.x, vy: this.vel.y, vz: this.vel.z };
    this.sound.pause();
    this.walker.heliYaw = null;
    this.walker.enabled = true;
    this.walker.placeAt(x, grounded ? this.ground(x, z) : d.y, z, d.yaw);
    if (!grounded) this.walker.leap(at.vx, at.vy, at.vz);
    this.events.emit("modeChanged", { mode: "student" });
    this.role = "none";
    if (this.online) { this.net!.heliLeave(grounded, pilot ? at : null); return; }
    const r = leave(this.model, this.me, grounded, pilot ? at : null);
    this.apply(r.state, r.takeover);
  }

  update(dt: number): void {
    if (!this.pad || !this.heli) return;
    const h = this.heli, m = this.model;
    if (!this.online && m.phase === "wreck" && (this.wreckSec += dt) >= HELI_RESPAWN_SEC) this.apply(respawn(m), 0); // offline, the relay is us
    const text = this.walker.sitting ? "" : this.offer(), aboard = this.role !== "none";
    if (text !== this.prompted) { this.prompted = text; this.events.emit(aboard ? "aboardTip" : "ridePrompt", { text }); if (aboard) this.events.emit("ridePrompt", { text: "" }); else this.events.emit("aboardTip", { text: "" }); } // boarding offers sit mid screen, the way out is a corner tip
    if (text && this.input.pressed("KeyE")) { if (this.role === "none") this.requestBoard(); else this.getOut(); }
    if (this.role === "pilot") this.fly(dt);
    else if (this.role === "rider") this.followPilot(dt);
    else if (m.phase === "flying") this.followPilot(dt);
    else if (m.phase === "wreck") this.crash(dt);
    else this.parkAt(this.restPose());
    const d = this.drawn, grounded = this.groundedAt(d), spin = m.phase === "flying" ? (grounded ? 0.3 : 1) : 0; // rotors idle on the ground, stop when parked
    h.root.position.set(d.x, d.y, d.z);
    h.root.rotation.set(d.lean, d.yaw, this.wreck?.rest ? 0.45 : 0);
    h.rotor.rotation.y += H.rotorSpin * spin * dt; h.tail.rotation.x += H.rotorSpin * 1.6 * spin * dt;
  }

  /** A crashed helicopter drops and lies where it lands. */
  private crash(dt: number): void {
    const w = this.wreck;
    if (!w || w.rest) return;
    const d = this.drawn;
    w.vy -= 25 * dt;
    d.x += w.vx * dt; d.y += w.vy * dt; d.z += w.vz * dt;
    const g = this.ground(d.x, d.z);
    if (d.y <= g) { d.y = g; w.rest = true; w.vx = w.vy = w.vz = 0; }
  }

  /** Riders, and everyone else watching, draw it where the pilot is. */
  private followPilot(dt: number): void {
    const p = this.net?.poseOf(this.model.pilot);
    if (!p) return;
    const d = this.drawn, k = Math.max(dt, 1e-3);
    this.vel = { x: (p.x - d.x) / k, y: (p.y - d.y) / k, z: (p.z - d.z) / k };
    this.drawn = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, lean: 0 };
    if (this.role === "rider") this.aboard(dt, this.drawn);
  }

  private fly(dt: number): void {
    const h = this.heli!;
    const { dx, dy } = this.input.look(), S = this.walker.sensitivityScale;
    this.yaw += dx * C.sensitivity * S;
    this.pitch = Math.min(Math.max(this.pitch - dy * C.sensitivity * S, C.pitchMinDeg * DEG), C.pitchMaxDeg * DEG);
    const held = (c: string) => (this.input.held(c) ? 1 : 0);
    const keys = { forward: held("KeyW") - held("KeyS"), strafe: held("KeyD") - held("KeyA"), up: held("Space") - held("KeyC"), boost: this.input.held("ShiftLeft") };
    const s = this.state = stepDrone(this.state, this.yaw, keys, dt, this.ground(this.state.x, this.state.z), this.state, H);
    this.lean += ((Math.hypot(s.vx, s.vz) / H.maxSpeed) * H.lean - this.lean) * Math.min(1, dt * 6);
    this.vel = { x: s.vx, y: s.vy, z: s.vz };
    this.drawn = { x: s.x, y: s.y, z: s.z, yaw: this.yaw, lean: this.lean };
    this.aboard(dt, this.drawn, h);
  }

  /** Whoever is aboard: the body rides along (chunks stream, the others see us at the helicopter) and the camera chases it. */
  private aboard(dt: number, d: Drawn, h = this.heli!): void {
    if (this.role === "rider") { // a rider looks around with the mouse while the pilot steers
      const { dx, dy } = this.input.look(), S = this.walker.sensitivityScale;
      this.yaw += dx * C.sensitivity * S;
      this.pitch = Math.min(Math.max(this.pitch - dy * C.sensitivity * S, C.pitchMinDeg * DEG), C.pitchMaxDeg * DEG);
    }
    this.walker.heliYaw = d.yaw;
    this.walker.body.position.set(d.x, d.y + SH / 2, d.z); // feet at the skids, so the others read the same height
    const cp = Math.cos(this.pitch), look = new Vector3(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    const cam = this.walker.camera, at = new Vector3(d.x, d.y, d.z);
    cam.position.copyFrom(at.subtract(look.scale(H.chaseDistance * this.walker.chaseView(d.x, d.y, d.z, dt))));
    cam.position.y = Math.max(cam.position.y, this.heightAt(cam.position.x, cam.position.z) + 0.5);
    cam.setTarget(at.add(new Vector3(0, 0.2 * H.scale, 0))); // look at the cabin, not the skids
    void h;
  }

  dispose(): void {
    this.unwatch();
    this.sound.pause();
  }
}
