import { Color3, type InstancedMesh, Matrix, Mesh, MeshBuilder, Scene, Space, StandardMaterial, TransformNode, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import { merge, paint, vertexColorMaterial } from "../player/avatar";
import { approach, moveDir } from "../player/math";
import type { Walker } from "../player/walker";
import { DroneHud, droneReadout } from "../ui/droneHud";

const D = CONFIG.drone;
const M = D.missile;
const C = CONFIG.camera;
const DEG = Math.PI / 180;

interface Missile { mesh: Mesh; p: Vector3; v: Vector3; age: number; right: Vector3; up: Vector3; last: Vector3; trail: number }
interface Fx { mesh: Mesh | InstancedMesh; age: number; life: number; step: (t: number) => void }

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
  private missiles: Missile[] = [];
  private fx: Fx[] = [];
  private reload = 0;
  private fireMat: StandardMaterial | null = null;
  /** The explosion at (x, z) with this radius: bowls over everyone near it. Returns how many. */
  blast: (x: number, z: number, radius: number) => number = () => 0;

  constructor(private scene: Scene, private events: EventBus, private input: Input, private walker: Walker, private heightAt: (x: number, z: number) => number) {
  }

  update(dt: number): void {
    this.stepMissiles(dt);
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
    this.reload -= dt;
    if (this.input.pressed("Mouse0") && this.reload <= 0) { this.reload = M.reloadSec; this.fire(m.position, look); }
    if (this.lostSec >= D.lostSec) this.land(); // connection lost: the view returns to the player
  }

  private material(): StandardMaterial {
    if (!this.fireMat) {
      const m = this.fireMat = new StandardMaterial("droneFire", this.scene);
      m.disableLighting = true; m.emissiveColor = new Color3(1, 0.55, 0.15); m.fogEnabled = false;
    }
    return this.fireMat;
  }

  private darkMat?: StandardMaterial;
  private smokeBall?: Mesh;

  private dark(): StandardMaterial {
    if (!this.darkMat) {
      const m = this.darkMat = new StandardMaterial("missileDark", this.scene);
      m.diffuseColor = new Color3(0.1, 0.1, 0.12); m.specularColor = new Color3(0.25, 0.25, 0.3);
    }
    return this.darkMat;
  }

  /** Grey puffs are instances of one hidden ball, so a long trail stays cheap. */
  private smoke(x: number, y: number, z: number, size: number, life: number, rise: number): void {
    if (!this.smokeBall) {
      const m = new StandardMaterial("missileSmoke", this.scene);
      m.disableLighting = true; m.emissiveColor = new Color3(0.42, 0.42, 0.44); m.alpha = 0.55;
      const ball = this.smokeBall = MeshBuilder.CreateSphere("smokeBall", { diameter: 1, segments: 6 }, this.scene);
      ball.material = m; ball.isVisible = false; ball.isPickable = false;
    }
    const inst = this.smokeBall.createInstance("smoke");
    inst.isPickable = false; inst.position.set(x, y, z); inst.scaling.setAll(0.01);
    this.fx.push({ mesh: inst, age: 0, life, step: (t) => { inst.scaling.setAll(size * Math.sin(Math.PI * Math.min(1, t) ** 0.6)); inst.position.y = y + rise * t; } });
  }

  /** A dark rocket (body, nose cone, fins, orange flame) built along +z, so lookAt aims it. */
  private buildMissile(): Mesh {
    const L = M.length, R = M.radius;
    const body = MeshBuilder.CreateCylinder("mb", { height: L, diameter: R * 2, tessellation: 10 }, this.scene);
    const nose = MeshBuilder.CreateCylinder("mn", { height: L * 0.35, diameterTop: 0, diameterBottom: R * 2, tessellation: 10 }, this.scene);
    nose.position.y = L * 0.675;
    const parts: Mesh[] = [body, nose];
    for (let i = 0; i < 4; i++) {
      const fin = MeshBuilder.CreateBox("mf", { width: 0.03, height: L * 0.28, depth: R * 3.2 }, this.scene);
      fin.position.y = -L * 0.36; fin.rotation.y = (i * Math.PI) / 2; parts.push(fin);
    }
    const m = Mesh.MergeMeshes(parts, true, true)!;
    m.bakeTransformIntoVertices(Matrix.RotationX(Math.PI / 2)); // lay the +y axis along +z
    m.material = this.dark(); m.isPickable = false;
    const flame = MeshBuilder.CreateCylinder("mfl", { height: L * 0.9, diameterTop: R * 1.6, diameterBottom: 0, tessellation: 8 }, this.scene);
    flame.rotation.x = -Math.PI / 2; flame.position.z = -L * 0.95; flame.material = this.material(); flame.isPickable = false; flame.parent = m;
    return m;
  }

  /** A missile leaves the nose and corkscrews toward where you aimed. Comedy only: it bowls people over, nothing worse, and nobody can chase a drone. */
  private fire(from: Vector3, dir: Vector3): void {
    const mesh = this.buildMissile();
    const p = from.add(dir.scale(1.2));
    const right = Vector3.Cross(Vector3.Up(), dir).normalize(), up = Vector3.Cross(dir, right).normalize();
    mesh.position.copyFrom(p);
    this.missiles.push({ mesh, p, v: dir.scale(M.speed), age: 0, right, up, last: p.clone(), trail: 0 });
  }

  private stepMissiles(dt: number): void {
    this.missiles = this.missiles.filter((q) => {
      q.age += dt;
      q.p.addInPlace(q.v.scale(dt * (M.launchSpeed + (1 - M.launchSpeed) * Math.min(1, q.age / M.speedUp)))); // it kicks out slowly, then the motor takes it up to full speed
      const amp = M.windAmp * Math.min(1, q.age / M.windRamp), w = q.age * M.windFreq; // the weave grows in after launch
      const at = q.p.add(q.right.scale(Math.cos(w) * amp)).add(q.up.scale(Math.sin(w) * amp * 0.6));
      const heading = at.subtract(q.last);
      if (heading.lengthSquared() > 1e-6) q.mesh.lookAt(q.mesh.position.add(heading)); // nose follows the weave
      q.mesh.position.copyFrom(at);
      q.mesh.rotate(Vector3.Forward(), q.age * 6, Space.LOCAL); // slow roll
      q.last.copyFrom(at);
      q.trail += dt;
      while (q.trail >= M.trailEvery) { q.trail -= M.trailEvery; this.smoke(at.x - heading.x * 2, at.y - heading.y * 2, at.z - heading.z * 2, M.trailSize, M.trailSec, 0.6); }
      const ground = this.heightAt(at.x, at.z);
      const hit = at.y <= ground + 0.2;
      if (!hit && q.age < M.lifeSec) return true;
      q.mesh.dispose();
      if (hit) this.explode(at.x, ground, at.z);
      return false;
    });
    this.fx = this.fx.filter((f) => {
      f.age += dt;
      const t = f.age / f.life;
      if (t >= 1) { f.mesh.dispose(); return false; }
      f.step(t);
      return true;
    });
  }

  private explode(x: number, y: number, z: number): void {
    const ball = MeshBuilder.CreateSphere("puff", { diameter: 2, segments: 8 }, this.scene);
    ball.material = this.material(); ball.isPickable = false; ball.position.set(x, y + 0.5, z);
    this.fx.push({ mesh: ball, age: 0, life: M.puffSec, step: (t) => { ball.scaling.setAll(M.blastR * 0.7 * (1 - (1 - t) ** 3)); ball.visibility = 0.9 * (1 - t); } });
    const ring = MeshBuilder.CreateTorus("ring", { diameter: 2, thickness: 0.12, tessellation: 24 }, this.scene);
    ring.material = this.material(); ring.isPickable = false; ring.position.set(x, y + 0.2, z);
    this.fx.push({ mesh: ring, age: 0, life: M.puffSec, step: (t) => { ring.scaling.set(M.blastR * 1.6 * t, 1, M.blastR * 1.6 * t); ring.visibility = 1 - t; } });
    for (let i = 0; i < M.smokePuffs; i++) { // a dark column of smoke that billows up and drifts off
      const a = (i / M.smokePuffs) * Math.PI * 2, r = 0.5 + (i % 3) * 0.7;
      this.smoke(x + Math.cos(a) * r, y + 0.6 + (i % 4) * 0.5, z + Math.sin(a) * r, M.blastR * 0.55, M.smokeSec, 5 + (i % 3) * 1.5);
    }
    this.blast(x, z, M.blastR);
    this.events.emit("crash", { x, z, force: 0.6 });
  }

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
