import { Scene, TransformNode, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import type { NetDrone } from "../net/protocol";
import { approach, moveDir } from "../player/math";
import type { Walker } from "../player/walker";
import { DroneHud, droneReadout } from "../ui/droneHud";
import { assembleDrone, buildDroneSources, type DroneSources } from "../world/droneMesh";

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
  /** Where the drone is while it flies, for the other players in the room. */
  get netState(): NetDrone | null { return this.mesh ? { x: this.state.x, y: this.state.y, z: this.state.z, yaw: this.yaw } : null; }
  private mesh: TransformNode | null = null; // root: position and yaw
  private tilt: TransformNode | null = null; // lean about the body center
  private props: TransformNode[] = [];
  private src: DroneSources | null = null;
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

  /** The drone's meshes, built on the first launch and instanced for each flight after. */
  private build(): TransformNode {
    this.src ??= buildDroneSources(this.scene);
    const rig = assembleDrone(this.scene, this.src);
    this.tilt = rig.tilt;
    this.props = rig.props;
    return rig.root;
  }
}
