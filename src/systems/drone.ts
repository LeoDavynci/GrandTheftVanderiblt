import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, TransformNode, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import { merge, paint, vertexColorMaterial } from "../player/avatar";
import { approach, moveDir } from "../player/math";
import type { Walker } from "../player/walker";
import { DroneHud, droneReadout } from "../ui/droneHud";

const D = CONFIG.drone;
const C = CONFIG.camera;
const DEG = Math.PI / 180;


export interface DroneState { x: number; y: number; z: number; vx: number; vy: number; vz: number }
export interface DroneKeys { forward: number; strafe: number; up: number; boost: boolean }
/** The flight numbers stepDrone reads; the helicopter passes its own. */
export interface FlightSpec { maxSpeed: number; boost: number; verticalSpeed: number; accel: number; range: number; minAltitude: number; maxAltitude: number }

/** One physics step. Speeds ease toward the input, altitude is kept in [ground + min, ground + max], position within `range` of the anchor. Pure. */
export function stepDrone(s: DroneState, yaw: number, k: DroneKeys, dt: number, ground: number, anchor: { x: number; z: number }, spec: FlightSpec = D): DroneState {
  const top = spec.maxSpeed * (k.boost ? spec.boost : 1);
  const dir = moveDir(yaw, k.forward, k.strafe);
  const a = spec.accel * dt;
  const vx = approach(s.vx, dir.x * top, a), vz = approach(s.vz, dir.z * top, a);
  const vy = approach(s.vy, k.up * spec.verticalSpeed, a);
  let x = s.x + vx * dt, z = s.z + vz * dt;
  const dx = x - anchor.x, dz = z - anchor.z, r = Math.hypot(dx, dz);
  if (r > spec.range) { x = anchor.x + (dx / r) * spec.range; z = anchor.z + (dz / r) * spec.range; }
  const y = Math.min(Math.max(s.y + vy * dt, ground + spec.minAltitude), ground + spec.maxAltitude);
  return { x, y, z, vx, vy, vz };
}

/** Pure: how hard the drone leans, each -1..1. forward is +1 flying where the nose points, right is +1 flying to its right, so diagonals lean on both axes. */
export function droneLean(vx: number, vz: number, yaw: number): { forward: number; right: number } {
  const f = vx * Math.sin(yaw) + vz * Math.cos(yaw), r = vx * Math.cos(yaw) - vz * Math.sin(yaw);
  const k = (v: number) => Math.min(1, Math.max(-1, v / D.maxSpeed));
  return { forward: k(f), right: k(r) };
}

// P puts a drone on the ground at the player's feet and flies it. P again puts the camera back on the player. just ahead of the player and flies it. P again puts the camera back on the player.
// WASD move, Space up, C down, Shift boost, mouse looks. The camera chases from behind.
// shortcut: no collision with buildings or trees, add capsule vs bounding volumes (PRD drone section) when it matters.
export class Drone implements System {
  /** True while the player is flying it. For the key hints. */
  get active(): boolean { return this.mesh !== null; }
  private mesh: TransformNode | null = null; // root: position and yaw
  private tilt: TransformNode | null = null; // lean about the body center
  private props: Mesh[] = [];
  private mats: { body: StandardMaterial; prop: StandardMaterial } | null = null;
  private lean = { pitch: 0, roll: 0 };
  private state: DroneState = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  private yaw = 0;
  private flightSec = 0;
  private lostSec = 0; // seconds spent at the range limit
  private hud: DroneHud | null = null;
  private pitch = -25 * DEG; // look down a little so the campus is in view

  constructor(private scene: Scene, private events: EventBus, private input: Input, private walker: Walker, private heightAt: (x: number, z: number) => number) {
  }

  update(dt: number): void {
    if (this.input.pressed("KeyP") && !this.walker.indoors && !this.walker.flying && !this.walker.squirrel) this.mesh ? this.land() : this.launch();
    const m = this.mesh;
    if (!m) return;
    const { dx, dy } = this.input.look();
    this.yaw += dx * C.sensitivity * this.walker.sensitivityScale;
    this.pitch = Math.min(Math.max(this.pitch - dy * C.sensitivity * this.walker.sensitivityScale, C.pitchMinDeg * DEG), C.pitchMaxDeg * DEG);
    const held = (c: string) => (this.input.held(c) ? 1 : 0);
    const keys = { forward: held("KeyW") - held("KeyS"), strafe: held("KeyD") - held("KeyA"), up: held("Space") - held("KeyC"), boost: this.input.held("ShiftLeft") };
    const p = this.walker.body.position;
    const s = this.state = stepDrone(this.state, this.yaw, keys, dt, this.heightAt(this.state.x, this.state.z), p);
    m.position.set(s.x, s.y, s.z);
    this.flightSec += dt;
    const dist = Math.hypot(s.x - p.x, s.z - p.z);
    this.lostSec = dist >= D.range - 0.5 ? this.lostSec + dt : 0; // pinned at the range limit: signal gone
    this.hud?.update(droneReadout(s, s.y - this.heightAt(s.x, s.z), dist, this.flightSec), dt, this.lostSec > 0);
    m.rotation.y = this.yaw;
    this.animate(dt, s);
    const cp = Math.cos(this.pitch);
    const look = new Vector3(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    const cam = this.walker.camera; // the walker's own camera, so the post-processing pipeline (exposure, tone map, bloom) keeps applying and the view is not darker
    cam.position.copyFrom(m.position.subtract(look.scale(C.distance.drone * this.walker.chaseView(m.position.x, m.position.y, m.position.z, dt))));
    cam.position.y = Math.max(cam.position.y, this.heightAt(cam.position.x, cam.position.z) + 0.5); // never under the ground
    cam.setTarget(m.position);
    if (this.lostSec >= D.lostSec) this.land(); // connection lost: the view returns to the player
  }

  /** Fly the drone from the hotbar: false when it is already up. */
  start(): boolean { if (this.mesh) return false; this.launch(); return true; }

  /** Put the camera back on the player. */
  stop(): void { if (this.mesh) this.land(); }

  private launch(): void {
    const p = this.walker.pose;
    const x = p.x, z = p.z; // at the feet, resting on its legs until you lift off
    this.state = { x, y: this.heightAt(x, z) + D.minAltitude, z, vx: 0, vy: 0, vz: 0 };
    this.yaw = p.yaw;
    this.lean = { pitch: 0, roll: 0 };
    this.mesh = this.build();
    this.flightSec = 0;
    this.lostSec = 0;
    (this.hud ??= new DroneHud()).show(true);
    this.walker.resetChaseView();
    this.walker.enabled = false;
    this.events.emit("modeChanged", { mode: "drone" });
  }

  private land(): void {
    this.mesh?.dispose();
    this.mesh = this.tilt = null;
    this.props = [];
    this.hud?.show(false);
    this.walker.enabled = true;
    this.events.emit("modeChanged", { mode: "student" });
  }

  /** Lean toward the direction of travel (diagonals included) and spin the props. */
  private animate(dt: number, s: DroneState): void {
    const t = this.tilt;
    if (!t) return;
    const l = droneLean(s.vx, s.vz, this.yaw), max = D.tiltDeg * DEG, k = 1 - Math.exp(-D.tiltEase * dt);
    this.lean.pitch += (l.forward * max - this.lean.pitch) * k; // nose down when flying forward
    this.lean.roll += (l.right * max - this.lean.roll) * k; // bank toward the side it flies to
    t.rotation.x = this.lean.pitch;
    t.rotation.z = -this.lean.roll;
    this.props.forEach((p, i) => { p.rotation.y += (i % 2 ? -1 : 1) * D.propSpin * dt; });
  }

  // Quadcopter: shell, four arms with motors, skids, a camera gimbal and nose LEDs in one merged mesh, plus four spinning props.
  // Local +z is forward, the root sits on the ground under the skids.
  private build(): TransformNode {
    const scene = this.scene;
    if (!this.mats) {
      const prop = new StandardMaterial("dronePropMat", scene);
      prop.diffuseColor = new Color3(0.75, 0.78, 0.82); prop.alpha = 0.55; prop.backFaceCulling = false; prop.specularColor = Color3.Black();
      this.mats = { body: vertexColorMaterial(scene, "droneBody"), prop };
    }
    const root = new TransformNode("drone", scene), tilt = new TransformNode("droneTilt", scene);
    tilt.parent = root; tilt.position.y = 0.13;
    root.scaling.setAll(D.scale); // bigger than a real one so it reads from the chase camera
    const SHELL: [number, number, number] = [0.2, 0.21, 0.25], TOP: [number, number, number] = [0.33, 0.35, 0.4], DARK: [number, number, number] = [0.07, 0.07, 0.09];
    const box = (w: number, h: number, d: number, c: [number, number, number], x: number, y: number, z: number, ry = 0) => {
      const m = paint(MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene), c, x, y, z); m.rotation.y = ry; return m;
    };
    const parts: Mesh[] = [
      box(0.3, 0.09, 0.44, SHELL, 0, 0, 0), box(0.22, 0.05, 0.3, TOP, 0, 0.065, -0.02), box(0.14, 0.06, 0.12, SHELL, 0, 0.02, -0.26), // body, shell, battery
      box(0.95, 0.03, 0.05, SHELL, 0, 0.0, 0, Math.PI / 4), box(0.95, 0.03, 0.05, SHELL, 0, 0.0, 0, -Math.PI / 4), // arms along the diagonals
      paint(MeshBuilder.CreateSphere("gimbal", { diameter: 0.11, segments: 8 }, scene), DARK, 0, -0.06, 0.25), // camera
      paint(MeshBuilder.CreateCylinder("lens", { diameter: 0.05, height: 0.04, tessellation: 8 }, scene), [0.1, 0.2, 0.4], 0, -0.06, 0.31),
    ];
    parts[parts.length - 1]!.rotation.x = Math.PI / 2;
    const motors: [number, number, boolean][] = [[0.33, 0.33, true], [-0.33, 0.33, true], [0.33, -0.33, false], [-0.33, -0.33, false]]; // x, z, front
    for (const [x, z, front] of motors) {
      parts.push(paint(MeshBuilder.CreateCylinder("motor", { diameter: 0.08, height: 0.07, tessellation: 10 }, scene), DARK, x, 0.03, z));
      parts.push(box(0.045, 0.02, 0.045, front ? [1, 0.45, 0.1] : [0.25, 0.9, 0.6], x, -0.02, z)); // LED: orange front, teal rear
      parts.push(box(0.03, 0.1, 0.03, DARK, x * 0.7, -0.07, z * 0.7)); // leg
    }
    for (const z of [0.23, -0.23]) parts.push(box(0.5, 0.02, 0.03, DARK, 0, -0.12, z * 1.0, Math.PI / 2)); // skids
    merge(parts, "droneFrame", this.mats.body).parent = tilt;
    this.props = motors.map(([x, z], i) => {
      const disc = MeshBuilder.CreateDisc("propDisc", { radius: 0.17, tessellation: 20 }, scene);
      disc.rotation.x = Math.PI / 2;
      const blade = MeshBuilder.CreateBox("blade", { width: 0.36, height: 0.006, depth: 0.03 }, scene);
      const prop = Mesh.MergeMeshes([disc, blade], true, true, undefined, false, true) as Mesh;
      prop.name = "prop" + i; prop.material = this.mats!.prop; prop.isPickable = false; prop.checkCollisions = false;
      prop.parent = tilt; prop.position.set(x, 0.085, z);
      return prop;
    });
    this.tilt = tilt;
    return root;
  }
}
