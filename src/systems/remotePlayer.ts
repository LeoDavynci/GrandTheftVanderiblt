import type { MountedAction } from "../player/mountedStrike";
import type { PlayingEmote } from "../player/emotes";
import { Color3, DynamicTexture, LinesMesh, Mesh, MeshBuilder, Vector3, type InstancedMesh, type Scene, StandardMaterial, TransformNode } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { BODY_BACK } from "../vehicles/carPhysics";
import { Avatar, vertexColorMaterial } from "../player/avatar";
import { ragdollPose, restFor } from "../player/knock";
import { advancePhase, avatarPose, poseKind, strideLen, wheelSpin, type AvatarState } from "../player/avatarAnim";
import type { Look } from "../player/character";
import { push, sample, type Snap } from "../net/interp";
import { newWebTrack, remoteWebState } from "../player/remoteWebPose";
import { hillPitch } from "../player/rideFit";
import { movingPitch } from "../vehicles/airtime";
import type { NetPose, NetSkid, RideCode } from "../net/protocol";
import { seatSpot } from "../net/seat";
import { buildCarMesh, buildRideMeshes } from "../world/vehicleMeshes";
import { SquirrelRig } from "../world/squirrelMesh";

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
  private emote: PlayingEmote | undefined;
  private mountedAction: MountedAction | undefined;
  private avatar: Avatar;
  private buf: Snap[] = [];
  private koT = -1; private punchT = -1; // seconds into a knockdown / a swing, -1 when not
  private phase = 0; private crank = 0; private time = 0; private spin = 0;
  private kind = ""; private blendT = 0;
  private ride: { code: RideCode; root: TransformNode; wheels: TransformNode[] } | null = null;
  private readonly tag: Mesh;
  private rope: LinesMesh | null = null; // the web line, made the first time they web
  private squirrel: { rig: SquirrelRig; build: number; y: number } | null = null; // their squirrel, while they play as one
  private webTrack = newWebTrack(); private ropeMode = 0; private ropeT = 0; // web poses and flips; rope mode and seconds in it

  constructor(private scene: Scene, private kit: RemoteKit, readonly id: number, readonly name: string, look: object | null, private heightAt: (x: number, z: number) => number = () => 0) {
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
    let size = N.tagFont; // as big as fits: long names shrink instead of running off the plate
    for (ctx.font = `bold ${size}px sans-serif`; ctx.measureText(this.name).width > 480 && size > 24; ctx.font = `bold ${size}px sans-serif`) size -= 4;
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0,0,0,0.75)"; ctx.shadowBlur = 10; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 4; // a soft shadow behind white text, no outline
    ctx.fillStyle = "#fff"; ctx.fillText(this.name, 256, 64 + size * 0.35);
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
      const car = this.kit.car.createInstance("remoteCar") as InstancedMesh;
      car.parent = root;
      car.position.z = -BODY_BACK; // the pose is the center of mass; the model's middle sits behind it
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

  /** Inside the shared helicopter: not drawn, no name tag. */
  hidden = false;

  /** Where this player is drawn right now, and whether they are down (nothing to hit then). Null before their first update. */
  shown: { x: number; y: number; z: number; yaw: number; speed: number; ride: RideCode; down: boolean; squirrel: boolean; seatHeight?: number; skid?: NetSkid; fsae?: boolean; vy: number; grounded: boolean } | null = null;
  /** Set while this player rides along with a driver: the driver's pose, which this player then sits on. */
  anchor: (() => { x: number; y: number; z: number; yaw: number; speed: number; ride: RideCode } | null) | null = null;

  update(dt: number, now: number, delayMs: number): void {
    let s = sample(this.buf, now - delayMs, N.teleportM);
    if (!s) return;
    const a = this.anchor?.() ?? null; // riding along: take the driver's pose, sit behind them
    if (a) s = { ...s, ...seatSpot(a.x, a.z, a.yaw, a.ride), y: a.y, yaw: a.yaw, speed: a.speed, ride: a.ride, grounded: true, slide: false, glide: false, squirrel: false };
    this.time += dt;
    const fsae = s.ride === 3 && !!s.fsae && !a; // the FSAE car is the shared one in the world, and its driver sits in view
    this.shown = { vy: s.vy, grounded: s.grounded, x: s.x, y: s.y, z: s.z, yaw: s.yaw, speed: s.speed, ride: s.ride, down: s.down, squirrel: s.squirrel, seatHeight: s.seatHeight, ...(s.skid && !a ? { skid: s.skid } : {}), ...(fsae ? { fsae } : {}) };
    const onRide = s.ride !== 0, kind = s.ride === 0 || s.ride === 3 ? null : RIDES[s.ride];
    this.setRide(s.squirrel || a || fsae || this.hidden ? 0 : s.ride); // the driver's screen-mate draws the ride; a passenger only sits on it
    if (onRide) this.crank = (this.crank + (s.speed * dt) / CONFIG.rideModel.bike.metersPerCrank * TAU) % TAU;
    else this.phase = advancePhase(this.phase, s.speed, dt, strideLen(s.speed));
    const emote = !onRide && !a && !s.squirrel && !s.down ? s.emote : undefined;
    if (!emote) this.emote = undefined;
    else if (this.emote?.kind !== emote) this.emote = { kind: emote, elapsed: 0 };
    else this.emote.elapsed += dt;
    const mounted = kind && !a && !s.down ? s.mountedStrike : undefined;
    if (!mounted) this.mountedAction = undefined;
    else if (this.mountedAction?.kind !== mounted) this.mountedAction = { kind: mounted, elapsed: 0 };
    else this.mountedAction.elapsed += dt;
    const state: AvatarState = {
      mountedStrike: this.mountedAction,
      emote: this.emote,
      seat: fsae ? "racecar" : s.seatHeight ? "chair" : undefined, seatHeight: fsae ? CONFIG.fsae.rider.hipY : s.seatHeight,
      mode: "walk", speed: s.speed, grounded: s.grounded, vy: s.vy, slide: s.slide, ride: kind,
      phase: onRide ? this.crank : this.phase, time: this.time, climbT: 0, glide: s.glide,
      stride: strideLen(s.speed), scale: this.avatar.root.scaling.y,
    };
    const web = s.web ?? null;
    const rm = web && web.mode < 3 ? web.mode : 0;
    if (rm !== this.ropeMode) { this.ropeMode = rm; this.ropeT = 0; } else this.ropeT += dt;
    Object.assign(state, remoteWebState(this.webTrack, web, s.roll, s.x, s.y, s.z, s.speed, s.vy, dt));
    this.koT = s.down ? Math.max(0, this.koT) + dt : -1; // the victim reports being down; we play the fall from when we first see it
    this.punchT = s.punch ? Math.max(0, this.punchT) + dt : -1;
    if (this.punchT >= 0) { state.punchP = Math.min(1, this.punchT / A.punch.sec); state.punchMove = 0; }
    // Same easing rule as the player: blend across a change of state, never while walking (feet would skate) or riding.
    const k = poseKind(state);
    if (k !== this.kind) { this.kind = k; this.blendT = A.blendSec; }
    this.blendT = Math.max(0, this.blendT - dt);
    this.avatar.apply(this.koT >= 0 ? ragdollPose(0, Math.max(0, this.koT), restFor(0.5)) : avatarPose(state), onRide || this.blendT <= 0 || this.koT >= 0 ? 0 : dt);
    this.avatar.setGlider(s.glide);
    this.avatar.setRiding(onRide);
    const back = fsae ? CONFIG.fsae.rider.back : 0; // in the FSAE seat, behind the driving point
    this.avatar.place(s.x - Math.sin(s.yaw) * back, s.y, s.z - Math.cos(s.yaw) * back, s.yaw);
    this.avatar.setVisible(!s.squirrel && (s.ride !== 3 || fsae) && !this.hidden); // a driver is hidden inside a closed car
    this.drawRope(web, rm);
    this.drawSquirrel(s.squirrel && !a && !this.hidden ? s : null, dt);
    if (this.ride) {
      const pitch = movingPitch(s.vy, s.speed, !s.grounded) ?? (kind
        ? hillPitch(s.x, s.z, s.yaw, CONFIG.rideModel[kind].frontZ, CONFIG.rideModel[kind].rearZ, this.heightAt)
        : hillPitch(s.x, s.z, s.yaw, CONFIG.traffic.axle, -CONFIG.traffic.axle, this.heightAt));
      this.ride.root.position.set(s.x, s.y, s.z);
      this.ride.root.rotation.x = pitch;
      this.ride.root.rotation.y = s.yaw;
      this.avatar.root.rotation.x = kind ? pitch : 0;
      if (kind) { this.spin = wheelSpin(this.spin, s.speed * dt, CONFIG.rideModel[kind].wheelR); for (const w of this.ride.wheels) w.rotation.x = this.spin; }
    } else {
      this.avatar.root.rotation.x = 0;
    }
    const head = s.squirrel && !a ? CONFIG.squirrel.eyeHeight * N.squirrelTagLift // a squirrel's tag floats just over it
      : (s.seatHeight ?? CONFIG.student.height) * this.avatar.root.scaling.y + (s.seatHeight ? CONFIG.furniture.seatedTagLift : 0);
    this.tag.position.set(s.x, s.y + head + N.tagHeight, s.z);
    const cam = this.scene.activeCamera, d = cam ? Vector3.Distance(cam.globalPosition, this.tag.position) : 0;
    const fade = Math.min(1, Math.max(0, (N.tagFadeEnd - d) / (N.tagFadeEnd - N.tagFadeStart))); // full up close, gone by tagFadeEnd
    if (this.tag.material) this.tag.material.alpha = fade;
    this.tag.setEnabled(fade > 0 && !this.hidden);
  }

  /** Their squirrel, built for their build on first sight and rebuilt if it changes. Climbing speed comes from how fast they rise. */
  private drawSquirrel(s: NetPose | null, dt: number): void {
    if (!s) { this.squirrel?.rig.dispose(); this.squirrel = null; return; }
    const build = s.squirrelBuild ?? 0;
    if (this.squirrel?.build !== build) {
      this.squirrel?.rig.dispose();
      const rig = new SquirrelRig(this.scene, build);
      for (const m of rig.meshes) m.layerMask = CONFIG.render.sharedLayerMask;
      this.squirrel = { rig, build, y: s.y };
    }
    const q = this.squirrel, climbSpeed = dt > 0 ? Math.abs(s.y - q.y) / dt : 0;
    q.y = s.y;
    q.rig.place(s.x, s.y, s.z, s.yaw, s.climb ? Math.PI / 2 : 0);
    q.rig.animate(s.climb ? climbSpeed : s.speed, s.grounded, !!s.climb, dt);
  }

  /** The web line from their hand to the anchor, shooting out the way it does for the player. */
  private drawRope(web: NetPose["web"], mode: number): void {
    const S = CONFIG.funMode.swing;
    if (!web || !mode) { this.rope?.setEnabled(false); return; } // mode 2 is the zip catch: the web stays up through it
    const hand = this.avatar.handPos(web.hand);
    if (!hand) { this.rope?.setEnabled(false); return; }
    const anchor = new Vector3(web.ax, web.ay, web.az);
    const end = mode === 1 ? Vector3.Lerp(anchor, hand, Math.max(0, S.shootSec - this.ropeT) / S.shootSec) : Vector3.Lerp(hand, anchor, Math.min(1, this.ropeT / (S.shootSec * 0.75)));
    if (!this.rope) {
      this.rope = MeshBuilder.CreateLines("remoteRope", { points: [hand, end], updatable: true }, this.scene);
      this.rope.color = new Color3(0.95, 0.95, 0.95);
      this.rope.isPickable = false; this.rope.checkCollisions = false;
      this.rope.alwaysSelectAsActiveMesh = true; // bounds are not refreshed when the points move
      this.rope.layerMask = CONFIG.render.sharedLayerMask;
    }
    MeshBuilder.CreateLines("remoteRope", { points: [hand, end], instance: this.rope });
    this.rope.setEnabled(true);
  }

  dispose(): void {
    this.rope?.dispose();
    this.squirrel?.rig.dispose();
    this.avatar.dispose();
    this.ride?.root.dispose(false, true);
    this.tag.material?.dispose(true, true);
    this.tag.dispose();
  }
}
