import type { Colliders } from "../props/colliders";
import { Mesh, MeshBuilder, Ray, Scene, UniversalCamera, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { Input } from "../core/input";
import { Avatar } from "./avatar";
import { advancePhase, avatarPose, smoothYaw } from "./avatarAnim";
import { approach, jumpSpeed, moveDir } from "./math";
import { type RideSpec, rideSpeed, rideTurn, canJump, climbPos, grabbable, hangFeetY, slideSpeed, tick, wallRight } from "./moves";
import { blendedDistance, blendedFov, stepBlend } from "./viewBlend";

const F = CONFIG.flight;
const S = CONFIG.student;
const M = CONFIG.moves;
const C = CONFIG.camera;
const A = CONFIG.avatar;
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
  private collided = false;
  private groundT = 0; // time since the last real ground hit
  private coyote = 0;
  private buffer = 0;
  private regrab = 0;
  private slideT = 0;
  private ride: RideSpec | null = null;
  private rideV = 0;
  private mode: "walk" | "hang" | "climb" = "walk";
  private ledge = { top: 0, nx: 0, nz: 0, px: 0, pz: 0 }; // wall contact point and outward normal
  private lastX = 0;
  private lastZ = 0;
  private climbT = 0;
  private climbFrom: [number, number, number] = [0, 0, 0];
  private climbTo: [number, number, number] = [0, 0, 0];
  sensitivityScale = 1; // from the settings menu
  enabled = true; // false while another system (the drone) owns input and camera
  indoors = false;
  flying = false;
  private firstPerson = false;
  private blend = 0; // 0 third person, 1 first person
  private fixedView: { pos: Vector3; target: Vector3 } | null = null;
  private avatar: Avatar;
  private avatarYaw = 0;
  private phase = 0;
  private time = 0;

  constructor(private scene: Scene, private input: Input, spawn: { x: number; y: number; z: number }) {
    // The capsule is an invisible collider (ellipsoid), center is half the height above the feet. The avatar is the visual.
    this.body = MeshBuilder.CreateCapsule("player", { height: S.height, radius: S.radius }, scene);
    this.body.isVisible = false;
    this.avatar = new Avatar(scene);
    this.body.ellipsoid = new Vector3(S.radius, S.height / 2, S.radius);
    this.body.checkCollisions = false; // never collide with ourselves in ray picks
    this.body.isPickable = false;
    this.body.onCollideObservable.add(() => { this.collided = true; });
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
    const toggleFlight = this.input.doubleSpace(F.doubleTapMs);
    if (!this.enabled) return;
    if (toggleFlight && !this.indoors && !this.ride) {
      this.input.pressed("Space");
      this.flying = !this.flying;
      this.mode = "walk";
      this.vx = this.vy = this.vz = 0;
      this.coyote = this.buffer = this.slideT = 0;
      this.grounded = false;
    }
    if (this.input.pressed("KeyV")) this.firstPerson = !this.firstPerson;
    this.blend = stepBlend(this.blend, this.firstPerson ? 1 : 0, dt, C.blendSec);
    const { dx, dy } = this.input.look();
    this.yaw += dx * C.sensitivity * this.sensitivityScale;
    this.pitch = Math.min(Math.max(this.pitch - dy * C.sensitivity * this.sensitivityScale, C.pitchMinDeg * DEG), C.pitchMaxDeg * DEG);

    if (this.flying) this.updateFlight(dt);
    else if (this.mode === "hang") this.updateHang(dt);
    else if (this.mode === "climb") this.updateClimb(dt);
    else if (this.ride) this.updateRide(dt);
    else this.updateWalk(dt);
    this.updateAvatar(dt);
    this.placeCamera();
  }

  private updateFlight(dt: number): void {
    const i = this.input;
    i.pressed("Space");
    const dir = moveDir(this.yaw, +i.held("KeyW") - +i.held("KeyS"), +i.held("KeyD") - +i.held("KeyA"));
    const up = +i.held("Space") - +i.held("KeyC");
    this.body.moveWithCollisions(new Vector3(dir.x * F.speed * dt, up * F.verticalSpeed * dt, dir.z * F.speed * dt));
  }

  private updateAvatar(dt: number): void {
    const hs = this.mode === "walk" ? (this.ride ? this.rideV : Math.hypot(this.vx, this.vz)) : 0;
    this.phase = advancePhase(this.phase, hs, dt);
    this.time += dt;
    // Face the heading while riding, hanging and climbing; otherwise face where we are moving.
    if (this.mode !== "walk" || this.ride) this.avatarYaw = smoothYaw(this.avatarYaw, this.yaw, dt);
    else if (hs > A.turnMinSpeed) this.avatarYaw = smoothYaw(this.avatarYaw, Math.atan2(this.vx, this.vz), dt);
    const pose = avatarPose({
      mode: this.mode, speed: hs, grounded: this.grounded, vy: this.vy, slide: this.slideT > 0,
      ride: this.ride ? (this.ride === CONFIG.bike ? "bike" : "scooter") : null,
      phase: this.phase, time: this.time, climbT: this.climbT,
    });
    this.avatar.apply(pose);
    this.avatar.place(this.body.position.x, this.feetY(), this.body.position.z, this.avatarYaw);
  }

  private updateWalk(dt: number): void {
    const i = this.input;
    this.coyote = this.grounded ? M.coyoteSec : tick(this.coyote, dt);
    this.buffer = i.pressed("Space") ? M.jumpBufferSec : tick(this.buffer, dt);
    this.regrab = tick(this.regrab, dt);
    this.slideT = tick(this.slideT, dt);

    const dir = moveDir(this.yaw, +i.held("KeyW") - +i.held("KeyS"), +i.held("KeyD") - +i.held("KeyA"));
    const sprint = i.held("ShiftLeft") || i.held("ShiftRight");
    const speed = sprint ? S.sprint : S.walk;
    const hs = Math.hypot(this.vx, this.vz);
    if (this.grounded && this.slideT === 0 && i.pressed("KeyC") && hs >= M.slideMinSpeed) {
      const k = slideSpeed(hs) / hs;
      this.vx *= k;
      this.vz *= k;
      this.slideT = M.slideSec;
    }
    if (this.slideT > 0) {
      // Committed slide: no steering, friction brings it to a stop.
      const d = (hs / M.slideSec) * dt;
      this.vx = approach(this.vx, 0, Math.abs(this.vx) / Math.max(hs, 1e-6) * d);
      this.vz = approach(this.vz, 0, Math.abs(this.vz) / Math.max(hs, 1e-6) * d);
    } else {
      const a = (this.grounded ? S.accel : M.airAccel) * dt;
      this.vx = approach(this.vx, dir.x * speed, a);
      this.vz = approach(this.vz, dir.z * speed, a);
    }

    if (canJump(this.buffer, this.coyote)) {
      this.vy = jumpSpeed(S.jumpHeight, S.gravity);
      this.buffer = 0;
      this.coyote = 0;
      this.grounded = false;
    }
    this.move(dt);

    if (!this.grounded && this.regrab === 0 && (i.held("Space") || i.held("KeyW"))) this.tryGrab();
  }

  private move(dt: number): void {
    this.vy -= S.gravity * dt;

    const before = this.body.position.y;
    this.collided = false;
    this.body.moveWithCollisions(new Vector3(this.vx * dt, this.vy * dt, this.vz * dt));
    const moved = this.body.position.y - before;
    if (this.colliders) { // thin-instanced props and the crowd are not meshes, so push out of their circles by hand
      const r = this.colliders.resolve(this.body.position.x, this.body.position.z, S.radius, this.feetY());
      this.body.position.x = r.x; this.body.position.z = r.z;
    }
    // Babylon discards tiny moves even in midair. Only an actual collision can stop vertical velocity.
    const hit = this.collided && this.vy < 0 && moved > this.vy * dt + 1e-4;
    this.groundT = hit ? 0 : this.groundT + dt;
    // At high frame rates one frame of gravity is under the collision skin, so contact reports every other frame. Hold grounded through that gap so the pose does not flicker.
    this.grounded = hit || (this.grounded && this.vy <= 0 && this.groundT < M.groundGraceSec);
    if (hit || (this.collided && this.vy > 0 && moved < this.vy * dt - 1e-4)) this.vy = 0;
  }


  /** Put the player on solid ground at (x, feetY, z) with no momentum. */
  rescue(x: number, feetY: number, z: number): void {
    this.body.position.set(x, feetY + S.height / 2, z);
    this.vx = this.vy = this.vz = this.rideV = 0;
    if (this.mode !== "walk") this.mode = "walk";
  }

  /** Arrive on a door threshold facing into the new space. */
  placeAt(x: number, y: number, z: number, yaw: number): void {
    this.rescue(x, y, z);
    this.yaw = this.avatarYaw = yaw;
    this.pitch = -10 * DEG;
    this.coyote = this.buffer = this.slideT = 0;
    this.grounded = false;
    this.body.computeWorldMatrix(true);
    this.updateAvatar(0);
    this.placeCamera();
  }

  /** Eye position and unit look direction, for throwing. */
  get aim(): { origin: Vector3; dir: Vector3 } {
    const cp = Math.cos(this.pitch);
    return {
      origin: this.body.position.add(new Vector3(0, S.eyeHeight - S.height / 2, 0)),
      dir: new Vector3(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp),
    };
  }

  get riding(): boolean {
    return this.ride !== null;
  }

  mount(spec: RideSpec): void {
    this.ride = spec;
    this.rideV = Math.hypot(this.vx, this.vz) > 0 ? Math.min(Math.hypot(this.vx, this.vz), spec.maxSpeed) : 0;
    this.slideT = 0;
    this.lastX = this.body.position.x;
    this.lastZ = this.body.position.z;
  }

  dismount(): void {
    this.ride = null;
    this.vx = Math.sin(this.yaw) * this.rideV;
    this.vz = Math.cos(this.yaw) * this.rideV;
  }

  /** Feet position and heading, for the ride mesh to follow. */
  get pose(): { x: number; y: number; z: number; yaw: number } {
    return { x: this.body.position.x, y: this.feetY(), z: this.body.position.z, yaw: this.yaw };
  }

  private updateRide(dt: number): void {
    const i = this.input, r = this.ride;
    if (!r) return;
    this.coyote = this.grounded ? M.coyoteSec : tick(this.coyote, dt);
    this.buffer = i.held("Space") ? M.jumpBufferSec : tick(this.buffer, dt); // hold Space to keep hopping
    this.yaw += rideTurn(this.rideV, +i.held("KeyD") - +i.held("KeyA"), r, dt);
    this.rideV = rideSpeed(this.rideV, +i.held("KeyW") - +i.held("KeyS"), r, dt);
    this.vx = Math.sin(this.yaw) * this.rideV;
    this.vz = Math.cos(this.yaw) * this.rideV;
    if (canJump(this.buffer, this.coyote)) {
      this.vy = jumpSpeed(r.hopHeight, S.gravity);
      this.buffer = 0;
      this.coyote = 0;
      this.grounded = false;
    }
    this.move(dt);
    // Hitting something head on stops the ride.
    const wanted = this.rideV * dt;
    if (wanted > 0 && Math.hypot(this.body.position.x - this.lastX, this.body.position.z - this.lastZ) < wanted * 0.3) this.rideV = 0;
    this.lastX = this.body.position.x;
    this.lastZ = this.body.position.z;
  }

  colliders: Colliders | null = null;
  private solid = (m: { checkCollisions: boolean }): boolean => m.checkCollisions && m !== this.body;

  private feetY(): number {
    return this.body.position.y - S.height / 2;
  }

  /** Height of the first collidable surface straight below (x, fromY, z), or null. */
  private topBelow(x: number, z: number, fromY: number, len: number): number | null {
    const hit = this.scene.pickWithRay(new Ray(new Vector3(x, fromY, z), new Vector3(0, -1, 0), len), this.solid);
    return hit?.hit && hit.pickedPoint ? hit.pickedPoint.y : null;
  }

  private tryGrab(): void {
    const p = this.body.position;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const feet = this.feetY();
    const wall = this.scene.pickWithRay(new Ray(new Vector3(p.x, feet + 1.0, p.z), new Vector3(fx, 0, fz), S.radius + M.wallProbe), this.solid);
    const n = wall?.hit ? wall.getNormal(true) : null;
    if (!wall?.pickedPoint || !n || Math.abs(n.y) > 0.3) return; // want a wall, not a slope
    const len = Math.hypot(n.x, n.z) || 1;
    const nx = n.x / len, nz = n.z / len;
    const px = wall.pickedPoint.x, pz = wall.pickedPoint.z;
    const top = this.topBelow(px - nx * M.ledgeInset, pz - nz * M.ledgeInset, feet + M.ledgeReach + 0.6, M.ledgeReach + 0.6);
    if (top === null) return;
    const roof = this.scene.pickWithRay(new Ray(new Vector3(px - nx * M.ledgeInset, top + 0.05, pz - nz * M.ledgeInset), new Vector3(0, 1, 0), S.height), this.solid);
    if (!grabbable(feet, top, !roof?.hit)) return;
    this.ledge = { top, nx, nz, px, pz };
    this.mode = "hang";
    this.vx = this.vy = this.vz = 0;
    this.slideT = 0;
    this.yaw = Math.atan2(-nx, -nz);
    this.body.position.set(px + nx * (S.radius + 0.05), hangFeetY(top) + S.height / 2, pz + nz * (S.radius + 0.05));
  }

  private updateHang(dt: number): void {
    const i = this.input;
    const L = this.ledge;
    if (i.pressed("Space") || i.held("KeyW")) return this.startClimb();
    if (i.held("KeyS") || i.pressed("KeyC")) {
      this.mode = "walk";
      this.regrab = M.regrabSec;
      return;
    }
    const side = +i.held("KeyD") - +i.held("KeyA");
    if (side === 0) return;
    const r = wallRight(L.nx, L.nz);
    const step = side * M.shimmySpeed * dt;
    const px = L.px + r.x * step, pz = L.pz + r.z * step;
    const top = this.topBelow(px - L.nx * M.ledgeInset, pz - L.nz * M.ledgeInset, L.top + 0.3, 0.6);
    if (top === null || Math.abs(top - L.top) > 0.15) return; // edge ran out or changed height
    this.ledge = { ...L, px, pz, top };
    this.body.position.set(px + L.nx * (S.radius + 0.05), hangFeetY(top) + S.height / 2, pz + L.nz * (S.radius + 0.05));
  }

  private startClimb(): void {
    const L = this.ledge, p = this.body.position;
    this.climbFrom = [p.x, p.y, p.z];
    const over = M.ledgeInset + S.radius + 0.05;
    this.climbTo = [L.px - L.nx * over, L.top + S.height / 2 + 0.02, L.pz - L.nz * over];
    this.climbT = 0;
    this.mode = "climb";
  }

  private updateClimb(dt: number): void {
    this.climbT += dt / M.climbSec;
    const [x, y, z] = climbPos(this.climbFrom, this.climbTo, this.climbT);
    this.body.position.set(x, y, z);
    if (this.climbT >= 1) {
      this.mode = "walk";
      this.grounded = true;
      this.regrab = M.regrabSec;
    }
  }

  /** Pin the camera to a fixed view (screenshot harness). Pass null to hand control back to the player. */
  setFixedView(view: { pos: [number, number, number]; target: [number, number, number] } | null): void {
    this.fixedView = view && { pos: new Vector3(...view.pos), target: new Vector3(...view.target) };
  }

  private placeCamera(): void {
    if (this.fixedView) {
      this.camera.position.copyFrom(this.fixedView.pos);
      this.camera.setTarget(this.fixedView.target);
      this.avatar.setVisible(true);
      return;
    }
    const head = this.body.position.add(new Vector3(0, S.eyeHeight - S.height / 2, 0));
    const cp = Math.cos(this.pitch);
    const look = new Vector3(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    let dist = blendedDistance(this.ride ? C.distance.scooter : C.distance.student, this.blend);
    // Pull the camera in front of any wall between the head and where it wants to be.
    if (dist > 0) {
      const hit = this.scene.pickWithRay(new Ray(head, look.scale(-1), dist + 0.3), (m) => m.checkCollisions && m !== this.body);
      if (hit?.hit && Number.isFinite(hit.distance)) dist = Math.min(dist, Math.max(hit.distance - 0.3, 0.3));
    }
    this.camera.position.copyFrom(head.subtract(look.scale(dist)));
    this.camera.fov = blendedFov(C.fovThirdDeg, C.fovFirstDeg, this.blend) * DEG;
    // Hide the avatar once the camera is inside it, so it never fills the screen.
    this.avatar.setVisible(dist > S.radius + 0.3);
    this.camera.setTarget(this.camera.position.add(look)); // aim along the look vector, valid even at distance 0
  }
}
