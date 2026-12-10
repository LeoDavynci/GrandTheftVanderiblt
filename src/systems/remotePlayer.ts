import { Color3, DynamicTexture, Mesh, MeshBuilder, type InstancedMesh, type Scene, StandardMaterial, TransformNode } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { Avatar, vertexColorMaterial } from "../player/avatar";
import { advancePhase, avatarPose, poseKind, strideLen, wheelSpin, type AvatarState } from "../player/avatarAnim";
import type { Look } from "../player/character";
import { push, sample, type Snap } from "../net/interp";
import type { NetPose, RideCode } from "../net/protocol";
import { buildCarMesh, buildRideMeshes } from "../world/vehicleMeshes";

const A = CONFIG.avatar;
const N = CONFIG.net;
const TAU = Math.PI * 2;
type RideName = "scooter" | "bike";
const RIDES: Record<1 | 2, RideName> = { 1: "scooter", 2: "bike" };

/** Meshes every remote player shares: one frame and wheel per ride kind, one car. */
export class RemoteKit {
  readonly mat: StandardMaterial;
  readonly rides: Record<RideName, { frame: Mesh; wheel: Mesh }>;
  readonly car: Mesh;
  constructor(scene: Scene) {
    this.mat = vertexColorMaterial(scene, "remoteRides");
    this.rides = { scooter: buildRideMeshes(scene, "scooter", this.mat), bike: buildRideMeshes(scene, "bike", this.mat) };
    this.car = buildCarMesh(scene, CONFIG.traffic.colors[0]);
  }
}

// Another player: their avatar, the bike or car under them, and a name above. Drawn from snapshots about delayMs in the past.
export class RemotePlayer {
  private avatar: Avatar;
  private buf: Snap[] = [];
  private phase = 0; private crank = 0; private time = 0; private spin = 0;
  private kind = ""; private blendT = 0;
  private ride: { code: RideCode; root: TransformNode; wheels: TransformNode[] } | null = null;
  private readonly tag: Mesh;

  constructor(private scene: Scene, private kit: RemoteKit, readonly id: number, readonly name: string, look: object | null) {
    this.avatar = new Avatar(scene, (look ?? undefined) as Look | undefined);
    this.avatar.setVisible(false); // until the first snapshot says where
    this.tag = this.makeTag();
  }

  push(pose: NetPose, now: number): void { push(this.buf, { t: now, pose }); }

  private makeTag(): Mesh {
    const w = N.tagWidth, h = w / 4;
    const tex = new DynamicTexture(`tag${this.id}`, { width: 512, height: 128 }, this.scene, true);
    tex.hasAlpha = true;
    const ctx = tex.getContext() as CanvasRenderingContext2D;
    ctx.clearRect(0, 0, 512, 128);
    ctx.font = `bold ${N.tagFont}px sans-serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = 8; ctx.strokeStyle = "rgba(0,0,0,0.65)"; ctx.strokeText(this.name, 256, 82);
    ctx.fillStyle = "#fff"; ctx.fillText(this.name, 256, 82);
    tex.update();
    const mat = new StandardMaterial(`tagMat${this.id}`, this.scene);
    mat.diffuseTexture = tex; mat.emissiveColor = Color3.White(); mat.disableLighting = true; mat.useAlphaFromDiffuseTexture = true; mat.backFaceCulling = false;
    const m = MeshBuilder.CreatePlane(`tagPlane${this.id}`, { width: w, height: h }, this.scene);
    m.material = mat; m.billboardMode = Mesh.BILLBOARDMODE_ALL; m.isPickable = false; m.layerMask = CONFIG.render.sharedLayerMask;
    m.setEnabled(false);
    return m;
  }

  private setRide(code: RideCode): void {
    if (this.ride?.code === code) return;
    this.ride?.root.dispose(false, true);
    this.ride = null;
    if (code === 0) return;
    const root = new TransformNode("remoteRide", this.scene), wheels: TransformNode[] = [];
    if (code === 3) {
      (this.kit.car.createInstance("remoteCar") as InstancedMesh).parent = root;
    } else {
      const kind = RIDES[code], src = this.kit.rides[kind], M = CONFIG.rideModel[kind];
      src.frame.createInstance(kind).parent = root;
      for (const z of [M.frontZ, M.rearZ]) {
        const n = new TransformNode("wheel", this.scene);
        n.parent = root; n.position.set(0, M.wheelR, z);
        src.wheel.createInstance("wheel").parent = n;
        wheels.push(n);
      }
    }
    for (const m of root.getChildMeshes()) m.layerMask = CONFIG.render.sharedLayerMask;
    this.ride = { code, root, wheels };
  }

  update(dt: number, now: number): void {
    const s = sample(this.buf, now - N.delayMs, N.teleportM);
    if (!s) return;
    this.time += dt;
    const onRide = s.ride !== 0, kind = s.ride === 0 || s.ride === 3 ? null : RIDES[s.ride];
    this.setRide(s.squirrel ? 0 : s.ride);
    if (onRide) this.crank = (this.crank + (s.speed * dt) / CONFIG.rideModel.bike.metersPerCrank * TAU) % TAU;
    else this.phase = advancePhase(this.phase, s.speed, dt, strideLen(s.speed));
    const state: AvatarState = {
      mode: "walk", speed: s.speed, grounded: s.grounded, vy: s.vy, slide: s.slide, ride: kind,
      phase: onRide ? this.crank : this.phase, time: this.time, climbT: 0, glide: s.glide,
      stride: strideLen(s.speed), scale: this.avatar.root.scaling.y,
    };
    // Same easing rule as the player: blend across a change of state, never while walking (feet would skate) or riding.
    const k = poseKind(state);
    if (k !== this.kind) { this.kind = k; this.blendT = A.blendSec; }
    this.blendT = Math.max(0, this.blendT - dt);
    this.avatar.apply(avatarPose(state), onRide || this.blendT <= 0 ? 0 : dt);
    this.avatar.setGlider(s.glide);
    this.avatar.setRiding(onRide);
    this.avatar.place(s.x, s.y, s.z, s.yaw);
    this.avatar.setVisible(!s.squirrel && s.ride !== 3); // a driver is hidden inside the car
    if (this.ride) {
      this.ride.root.position.set(s.x, s.y, s.z);
      this.ride.root.rotation.y = s.yaw;
      if (kind) { this.spin = wheelSpin(this.spin, s.speed * dt, CONFIG.rideModel[kind].wheelR); for (const w of this.ride.wheels) w.rotation.x = this.spin; }
    }
    this.tag.setEnabled(!s.squirrel);
    this.tag.position.set(s.x, s.y + CONFIG.student.height * this.avatar.root.scaling.y + N.tagHeight, s.z);
  }

  dispose(): void {
    this.avatar.dispose();
    this.ride?.root.dispose(false, true);
    this.tag.material?.dispose(true, true);
    this.tag.dispose();
  }
}
