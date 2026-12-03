import { Color3, Mesh, MeshBuilder, Ray, Scene, StandardMaterial, UniversalCamera, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import { approach, jumpSpeed, moveDir } from "./math";
import { blendedDistance, blendedFov, stepBlend } from "./viewBlend";

const S = CONFIG.student;
const C = CONFIG.camera;
const DEG = Math.PI / 180;

// On-foot player: WASD, shift sprint, space jump, mouse look, third-person camera that does not clip walls.
export class Walker implements System {
  readonly body: Mesh;
  readonly camera: UniversalCamera;
  private yaw = 0;
  private pitch = -10 * DEG; // negative looks down
  private vx = 0;
  private vz = 0;
  private vy = 0;
  private grounded = false;
  sensitivityScale = 1; // from the settings menu
  private firstPerson = false;
  private blend = 0; // 0 third person, 1 first person
  private fixedView: { pos: Vector3; target: Vector3 } | null = null;

  constructor(private scene: Scene, private input: Input, spawn: { x: number; y: number; z: number }) {
    // One capsule is both the visible placeholder and the collider (ellipsoid), center is half the height above the feet.
    this.body = MeshBuilder.CreateCapsule("player", { height: S.height, radius: S.radius }, scene);
    const mat = new StandardMaterial("player", scene);
    mat.diffuseColor = new Color3(0.9, 0.8, 0.2);
    this.body.material = mat;
    this.body.ellipsoid = new Vector3(S.radius, S.height / 2, S.radius);
    this.body.checkCollisions = false; // never collide with ourselves in ray picks
    this.body.isPickable = false;
    this.body.position.set(spawn.x, spawn.y + S.height / 2, spawn.z);

    this.camera = new UniversalCamera("walkerCam", Vector3.Zero(), scene);
    this.camera.fov = C.fovThirdDeg * DEG;
    this.camera.minZ = 0.1;
    this.camera.maxZ = 5000;
    scene.activeCamera = this.camera;
  }

  setFirstPerson(on: boolean, snap = false): void {
    this.firstPerson = on;
    if (snap) this.blend = on ? 1 : 0;
  }

  update(dt: number): void {
    if (this.input.pressed("KeyV")) this.firstPerson = !this.firstPerson;
    this.blend = stepBlend(this.blend, this.firstPerson ? 1 : 0, dt, C.blendSec);
    const { dx, dy } = this.input.look();
    this.yaw += dx * C.sensitivity * this.sensitivityScale;
    this.pitch = Math.min(Math.max(this.pitch - dy * C.sensitivity * this.sensitivityScale, C.pitchMinDeg * DEG), C.pitchMaxDeg * DEG);

    const i = this.input;
    const dir = moveDir(this.yaw, +i.held("KeyW") - +i.held("KeyS"), +i.held("KeyD") - +i.held("KeyA"));
    const speed = i.held("ShiftLeft") || i.held("ShiftRight") ? S.sprint : S.walk;
    this.vx = approach(this.vx, dir.x * speed, S.accel * dt);
    this.vz = approach(this.vz, dir.z * speed, S.accel * dt);

    if (this.grounded && i.held("Space")) this.vy = jumpSpeed(S.jumpHeight, S.gravity);
    this.vy -= S.gravity * dt;

    const before = this.body.position.y;
    this.body.moveWithCollisions(new Vector3(this.vx * dt, this.vy * dt, this.vz * dt));
    const moved = this.body.position.y - before;
    // Falling but moved less than asked means something stopped us: that is the ground.
    this.grounded = this.vy <= 0 && moved > this.vy * dt + 1e-4;
    if (this.grounded || (this.vy > 0 && moved < this.vy * dt - 1e-4)) this.vy = 0; // also bonk on ceilings

    this.placeCamera();
  }

  /** Pin the camera to a fixed view (screenshot harness). Pass null to hand control back to the player. */
  setFixedView(view: { pos: [number, number, number]; target: [number, number, number] } | null): void {
    this.fixedView = view && { pos: new Vector3(...view.pos), target: new Vector3(...view.target) };
  }

  private placeCamera(): void {
    if (this.fixedView) {
      this.camera.position.copyFrom(this.fixedView.pos);
      this.camera.setTarget(this.fixedView.target);
      this.body.isVisible = true;
      return;
    }
    const head = this.body.position.add(new Vector3(0, S.eyeHeight - S.height / 2, 0));
    const cp = Math.cos(this.pitch);
    const look = new Vector3(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    let dist = blendedDistance(C.distance.student, this.blend);
    // Pull the camera in front of any wall between the head and where it wants to be.
    if (dist > 0) {
      const hit = this.scene.pickWithRay(new Ray(head, look.scale(-1), dist + 0.3), (m) => m.checkCollisions && m !== this.body);
      if (hit?.hit) dist = Math.min(dist, Math.max(hit.distance - 0.3, 0.3));
    }
    this.camera.position.copyFrom(head.subtract(look.scale(dist)));
    this.camera.fov = blendedFov(C.fovThirdDeg, C.fovFirstDeg, this.blend) * DEG;
    // Hide the capsule once the camera is inside it, so it never fills the screen.
    this.body.isVisible = dist > S.radius + 0.3;
    this.camera.setTarget(this.camera.position.add(look)); // aim along the look vector, valid even at distance 0
  }
}
