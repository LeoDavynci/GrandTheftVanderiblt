import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, UniversalCamera, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import { approach, moveDir } from "../player/math";
import type { Walker } from "../player/walker";

const D = CONFIG.drone;
const C = CONFIG.camera;
const DEG = Math.PI / 180;

export interface DroneState { x: number; y: number; z: number; vx: number; vy: number; vz: number }
export interface DroneKeys { forward: number; strafe: number; up: number; boost: boolean }

/** One physics step. Speeds ease toward the input, altitude is kept in [ground + min, ground + max], position within `range` of the anchor. Pure. */
export function stepDrone(s: DroneState, yaw: number, k: DroneKeys, dt: number, ground: number, anchor: { x: number; z: number }): DroneState {
  const top = D.maxSpeed * (k.boost ? D.boost : 1);
  const dir = moveDir(yaw, k.forward, k.strafe);
  const a = D.accel * dt;
  const vx = approach(s.vx, dir.x * top, a), vz = approach(s.vz, dir.z * top, a);
  const vy = approach(s.vy, k.up * D.verticalSpeed, a);
  let x = s.x + vx * dt, z = s.z + vz * dt;
  const dx = x - anchor.x, dz = z - anchor.z, r = Math.hypot(dx, dz);
  if (r > D.range) { x = anchor.x + (dx / r) * D.range; z = anchor.z + (dz / r) * D.range; }
  const y = Math.min(Math.max(s.y + vy * dt, ground + D.minAltitude), ground + D.maxAltitude);
  return { x, y, z, vx, vy, vz };
}

// P spawns a drone just ahead of the player and flies it. P again puts the camera back on the player.
// WASD move, Space up, C down, Shift boost, mouse looks. The camera chases from behind.
// shortcut: no collision with buildings or trees, add capsule vs bounding volumes (PRD drone section) when it matters.
export class Drone implements System {
  private mesh: Mesh | null = null;
  private state: DroneState = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  private yaw = 0;
  private pitch = -25 * DEG; // look down a little so the campus is in view
  private readonly camera: UniversalCamera;

  constructor(private scene: Scene, private events: EventBus, private input: Input, private walker: Walker, private heightAt: (x: number, z: number) => number) {
    this.camera = new UniversalCamera("droneCam", Vector3.Zero(), scene);
    this.camera.fov = C.fovThirdDeg * DEG;
    this.camera.minZ = 0.1;
    this.camera.maxZ = 5000;
  }

  update(dt: number): void {
    if (this.input.pressed("KeyP") && !this.walker.indoors && !this.walker.flying) this.mesh ? this.land() : this.launch();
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
    m.rotation.y = this.yaw;
    const cp = Math.cos(this.pitch);
    const look = new Vector3(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    this.camera.position.copyFrom(m.position.subtract(look.scale(C.distance.drone)));
    this.camera.position.y = Math.max(this.camera.position.y, this.heightAt(this.camera.position.x, this.camera.position.z) + 0.5); // never under the ground
    this.camera.setTarget(m.position);
  }

  private launch(): void {
    const p = this.walker.pose;
    const x = p.x + Math.sin(p.yaw) * D.spawnAhead, z = p.z + Math.cos(p.yaw) * D.spawnAhead;
    this.state = { x, y: this.heightAt(x, z) + D.minAltitude + 1, z, vx: 0, vy: 0, vz: 0 };
    this.yaw = p.yaw;
    this.mesh = this.build();
    this.walker.enabled = false;
    this.scene.activeCamera = this.camera;
    this.events.emit("modeChanged", { mode: "drone" });
  }

  private land(): void {
    this.mesh?.dispose();
    this.mesh = null;
    this.walker.enabled = true;
    this.scene.activeCamera = this.walker.camera;
    this.events.emit("modeChanged", { mode: "student" });
  }

  // Body plus two crossed arms, merged into one mesh. Local +z is forward, the nose is orange.
  private build(): Mesh {
    const body = MeshBuilder.CreateBox("droneBody", { width: 0.35, height: 0.12, depth: 0.5 }, this.scene);
    const armA = MeshBuilder.CreateBox("armA", { width: 1, height: 0.04, depth: 0.06 }, this.scene);
    const armB = MeshBuilder.CreateBox("armB", { width: 1, height: 0.04, depth: 0.06 }, this.scene);
    armA.rotation.y = Math.PI / 4;
    armB.rotation.y = -Math.PI / 4;
    const nose = MeshBuilder.CreateBox("nose", { width: 0.12, height: 0.08, depth: 0.12 }, this.scene);
    nose.position.z = 0.3;
    const mesh = Mesh.MergeMeshes([body, armA, armB], true) as Mesh;
    const mat = new StandardMaterial("drone", this.scene);
    mat.diffuseColor = new Color3(0.15, 0.15, 0.18);
    mesh.material = mat;
    const noseMat = new StandardMaterial("droneNose", this.scene);
    noseMat.diffuseColor = new Color3(1, 0.45, 0.1);
    nose.material = noseMat;
    nose.parent = mesh;
    mesh.isPickable = nose.isPickable = false;
    return mesh;
  }
}
