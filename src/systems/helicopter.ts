import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, TransformNode, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import type { HeliPad } from "../props/heliPad";
import type { Walker } from "../player/walker";
import { type DroneState, stepDrone } from "./drone";

const H = CONFIG.helicopter, C = CONFIG.camera, DEG = Math.PI / 180;
const PAD_R = 7; // meters from the pad where the deck counts as the ground

/** The sky helicopter's shape, nose toward +z about one unit long, scaled up. */
function build(scene: Scene): { root: TransformNode; rotor: TransformNode; tail: TransformNode } {
  const flat = (name: string, c: [number, number, number]): StandardMaterial => { const m = new StandardMaterial(name, scene); m.diffuseColor = new Color3(...c); m.specularColor = Color3.Black(); return m; };
  const hull = flat("playerHeliHull", [0.75, 0.12, 0.12]), dark = flat("playerHeliDark", [0.16, 0.18, 0.22]), blade = flat("playerHeliBlade", [0.3, 0.3, 0.33]);
  const root = new TransformNode("playerHeli", scene);
  const part = (m: Mesh, mat: StandardMaterial, parent: TransformNode, x = 0, y = 0, z = 0): Mesh => { m.material = mat; m.parent = parent; m.position.set(x, y, z); m.isPickable = false; return m; };
  const body = part(MeshBuilder.CreateSphere("heliBody", { diameter: 1, segments: 8 }, scene), hull, root); body.scaling.set(0.3, 0.3, 0.5);
  part(MeshBuilder.CreateBox("heliWindow", { width: 0.2, height: 0.12, depth: 0.2 }, scene), dark, root, 0, 0.04, 0.2);
  part(MeshBuilder.CreateBox("heliBoom", { width: 0.06, height: 0.07, depth: 0.55 }, scene), hull, root, 0, 0.04, -0.5);
  part(MeshBuilder.CreateBox("heliFin", { width: 0.02, height: 0.18, depth: 0.1 }, scene), hull, root, 0, 0.12, -0.74);
  for (const x of [-0.12, 0.12]) part(MeshBuilder.CreateBox("heliSkid", { width: 0.02, height: 0.02, depth: 0.5 }, scene), dark, root, x, -0.2, 0.02);
  for (const x of [-0.12, 0.12]) for (const z of [-0.12, 0.14]) part(MeshBuilder.CreateBox("heliStrut", { width: 0.015, height: 0.12, depth: 0.015 }, scene), dark, root, x, -0.14, z);
  const rotor = new TransformNode("heliRotor", scene); rotor.parent = root; rotor.position.y = 0.2;
  for (const r of [0, Math.PI / 2]) { const b = part(MeshBuilder.CreateBox("heliBlade", { width: 1.5, height: 0.01, depth: 0.05 }, scene), blade, rotor); b.rotation.y = r; }
  const tail = new TransformNode("heliTail", scene); tail.parent = root; tail.position.set(0.05, 0.14, -0.76);
  part(MeshBuilder.CreateBox("heliTailBlade", { width: 0.01, height: 0.22, depth: 0.03 }, scene), blade, tail);
  root.scaling.setAll(H.scale);
  return { root, rotor, tail };
}

// A helicopter parked on the Zeppos tower roof. E beside it to climb in, then it flies like the drone: WASD, Space up, C down, Shift fast, mouse turns.
// Land (hover near the ground or deck) and press E to climb out. shortcut: no collision with buildings or trees, same as the drone, add it when flying into walls matters.
export class Helicopter implements System {
  private pad: HeliPad | null = null;
  private heli: ReturnType<typeof build> | null = null;
  private flying = false;
  private state: DroneState = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  private yaw = 0;
  private pitch = -15 * DEG;
  private lean = 0;
  private prompted = false;
  private sound = new Audio("/assets/audio/sfx/helicopter.mp3");
  private volume: number;

  constructor(private scene: Scene, private events: EventBus, private input: Input, private walker: Walker, private heightAt: (x: number, z: number) => number, volume: number) {
    this.volume = volume;
    this.sound.loop = true;
    events.on("settingsChanged", (s) => { this.volume = s.volume; });
  }

  /** Called once the Zeppos footprint is known. */
  setPad(pad: HeliPad): void {
    this.pad = pad;
    this.heli ??= build(this.scene);
    if (!this.flying) this.park();
  }

  private park(): void {
    const p = this.pad!, r = this.heli!.root;
    r.position.set(p.x, p.y, p.z);
    r.rotation.set(0, p.yaw, 0);
    this.state = { x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0 };
  }

  private ground(x: number, z: number): number {
    const p = this.pad!;
    return Math.hypot(x - p.x, z - p.z) < PAD_R ? Math.max(p.y, this.heightAt(x, z)) : this.heightAt(x, z); // the deck holds it up near the tower
  }

  private nearPad(): boolean {
    const w = this.walker, b = w.body.position, p = this.pad!;
    return w.enabled && !w.indoors && !w.squirrel && !w.flying && !w.motion.riding && Math.hypot(b.x - p.x, b.z - p.z) < H.boardRange && Math.abs(w.pose.y - p.y) < 4;
  }

  private board(): void {
    const p = this.pad!;
    this.yaw = p.yaw;
    this.state = { x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0 };
    this.flying = true;
    this.walker.enabled = false;
    this.walker.hideAvatar(); // the pilot is inside; placeCamera brings the avatar back once they step out
    this.sound.volume = Math.min(1, this.volume * H.soundGain);
    void this.sound.play().catch(() => { /* needs a gesture, E is one */ });
    this.events.emit("modeChanged", { mode: "drone" });
  }

  private exit(): void {
    const s = this.state, p = this.pad!, onPad = Math.hypot(s.x - p.x, s.z - p.z) < PAD_R;
    let x = s.x + Math.cos(this.yaw) * H.exitSide, z = s.z - Math.sin(this.yaw) * H.exitSide; // out the right side
    if (onPad) { const d = Math.hypot(p.cx - s.x, p.cz - s.z) || 1; x = s.x + ((p.cx - s.x) / d) * H.exitSide; z = s.z + ((p.cz - s.z) / d) * H.exitSide; } // the deck is small: step toward its middle
    this.flying = false;
    this.sound.pause();
    this.walker.enabled = true;
    this.walker.placeAt(x, this.ground(x, z), z, this.yaw);
    this.events.emit("modeChanged", { mode: "student" });
  }

  update(dt: number): void {
    if (!this.pad || !this.heli) return;
    const here = !this.flying && this.nearPad();
    if (here !== this.prompted) { this.prompted = here; this.events.emit("ridePrompt", { text: here ? "Fly helicopter" : "" }); }
    const h = this.heli;
    if (!this.flying) {
      if (here && this.input.pressed("KeyE")) this.board();
      return;
    }
    const { dx, dy } = this.input.look(), S = this.walker.sensitivityScale;
    this.yaw += dx * C.sensitivity * S;
    this.pitch = Math.min(Math.max(this.pitch - dy * C.sensitivity * S, C.pitchMinDeg * DEG), C.pitchMaxDeg * DEG);
    const held = (c: string) => (this.input.held(c) ? 1 : 0);
    const keys = { forward: held("KeyW") - held("KeyS"), strafe: held("KeyD") - held("KeyA"), up: held("Space") - held("KeyC"), boost: this.input.held("ShiftLeft") };
    const s = this.state = stepDrone(this.state, this.yaw, keys, dt, this.ground(this.state.x, this.state.z), this.state, H);
    this.lean += ((Math.hypot(s.vx, s.vz) / H.maxSpeed) * H.lean - this.lean) * Math.min(1, dt * 6);
    h.root.position.set(s.x, s.y, s.z);
    h.root.rotation.set(this.lean, this.yaw, 0);
    const grounded = s.y - this.ground(s.x, s.z) < 0.5, spin = grounded ? 0.3 : 1; // rotors idle on the ground
    h.rotor.rotation.y += H.rotorSpin * spin * dt; h.tail.rotation.x += H.rotorSpin * 1.6 * spin * dt;
    this.walker.body.position.set(s.x, s.y, s.z); // chunks stream and the minimap follows the helicopter
    const cp = Math.cos(this.pitch), look = new Vector3(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    const cam = this.walker.camera;
    cam.position.copyFrom(h.root.position.subtract(look.scale(H.chaseDistance)));
    cam.position.y = Math.max(cam.position.y, this.heightAt(cam.position.x, cam.position.z) + 0.5);
    cam.setTarget(h.root.position);
    if (grounded && this.input.pressed("KeyE")) this.exit();
  }
}
