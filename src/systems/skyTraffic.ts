import { isTabAudioActive, watchTabAudio } from "../core/audioFocus";
import { mixLevel } from "../core/mixer";
import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, TransformNode, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { EventBus } from "../core/events";
import type { System } from "../core/game";
import { mulberry32 } from "../props/ambientMath";
import { writeMatrix } from "../props/instanceLod";
import { skyState } from "../world/sky";
import { along, between, crossing, earshot, headingYaw, vFormation, type Crossing } from "./skyTrafficMath";

const K = CONFIG.skyTraffic;
const MAX_FLOCKS = 2, MAX_BIRDS = K.birds.count[1];

type Rgb = readonly [number, number, number];
const flat = (scene: Scene, name: string, c: Rgb): StandardMaterial => {
  const m = new StandardMaterial(name, scene);
  m.disableLighting = true; m.emissiveColor = new Color3(...c); m.specularColor = Color3.Black(); m.fogEnabled = false; m.backFaceCulling = false;
  return m;
};
const tag = (m: Mesh, parent?: TransformNode): Mesh => { m.isPickable = false; m.checkCollisions = false; if (parent) m.parent = parent; return m; };

interface Pass { path: Crossing; s: number; alt: number; speed: number }
interface Flock extends Pass { n: number; seed: number }

/** Bird flocks, helicopters and planes crossing the sky from time to time. Helicopters carry a faint rotor sound. All unlit and fog-free so far ones stay visible. */
export class SkyTraffic implements System {
  private rng = mulberry32(8123);
  private flocks: Flock[] = [];
  private heli: Pass | null = null;
  private plane: Pass | null = null;
  private wait = { birds: between(this.rng, K.birds.firstSec), heli: between(this.rng, K.heli.firstSec), plane: between(this.rng, K.plane.firstSec) };
  private t = 0;
  private birdMesh: Mesh;
  private birdBuf = new Float32Array(16 * MAX_FLOCKS * MAX_BIRDS);
  private heliNode: TransformNode;
  private rotor: TransformNode;
  private tailRotor: TransformNode;
  private planeNode: TransformNode;
  private trail: Mesh;
  private planeMat: StandardMaterial;
  private sound = new Audio("/assets/audio/sfx/helicopter.mp3");
  private volume: number;
  private paused = false;
  private focused = isTabAudioActive();
  private readonly unwatch: () => void;

  constructor(scene: Scene, events: EventBus, volume: number, private player: () => { x: number; y: number; z: number }, private hour: () => number) {
    this.volume = volume;
    this.sound.loop = true; this.sound.volume = 0;
    events.on("settingsChanged", (s) => { this.volume = s.volume * mixLevel(s.mix, "helicopters"); });
    events.on("pauseChanged", ({ paused }) => { this.paused = paused; if (paused) { this.sound.volume = 0; if (!this.sound.paused) this.sound.pause(); } });
    this.unwatch = watchTabAudio((on) => { this.focused = on; if (!on) { this.sound.volume = 0; if (!this.sound.paused) this.sound.pause(); } });
    // Bird: the same V of two wings the ambient birds use, flapped by scaling y.
    const bird = new Mesh("sky_bird", scene), vd = new VertexData();
    vd.positions = [0, 0, 0.2, 0, 0, -0.2, -0.6, 0.25, 0, 0.6, 0.25, 0]; vd.indices = [0, 1, 2, 0, 3, 1]; vd.normals = [];
    VertexData.ComputeNormals(vd.positions, vd.indices, vd.normals);
    vd.applyToMesh(bird);
    bird.material = flat(scene, "skyBirdMat", [1, 1, 1]);
    bird.alwaysSelectAsActiveMesh = true;
    bird.thinInstanceSetBuffer("matrix", this.birdBuf, 16, false);
    bird.thinInstanceCount = 0;
    this.birdMesh = tag(bird);
    // Helicopter, nose toward +z, about one unit long: a dark body, tail boom with a fin, skids, a spinning main rotor and tail rotor.
    const hm = flat(scene, "skyHeliMat", [0.16, 0.18, 0.22]), rm = flat(scene, "skyRotorMat", [0.3, 0.3, 0.33]);
    this.heliNode = new TransformNode("sky_heli", scene);
    const body = MeshBuilder.CreateSphere("sky_heliBody", { diameter: 1, segments: 8 }, scene); body.scaling.set(0.3, 0.3, 0.5); body.material = hm; tag(body, this.heliNode);
    const boom = MeshBuilder.CreateBox("sky_heliBoom", { width: 0.06, height: 0.07, depth: 0.55 }, scene); boom.position.set(0, 0.04, -0.5); boom.material = hm; tag(boom, this.heliNode);
    const fin = MeshBuilder.CreateBox("sky_heliFin", { width: 0.02, height: 0.18, depth: 0.1 }, scene); fin.position.set(0, 0.12, -0.74); fin.material = hm; tag(fin, this.heliNode);
    for (const x of [-0.12, 0.12]) { const sk = MeshBuilder.CreateBox("sky_heliSkid", { width: 0.02, height: 0.02, depth: 0.5 }, scene); sk.position.set(x, -0.2, 0.02); sk.material = hm; tag(sk, this.heliNode); }
    this.rotor = new TransformNode("sky_heliRotor", scene); this.rotor.parent = this.heliNode; this.rotor.position.y = 0.2;
    for (const r of [0, Math.PI / 2]) { const b = MeshBuilder.CreateBox("sky_heliBlade", { width: 1.5, height: 0.01, depth: 0.05 }, scene); b.rotation.y = r; b.material = rm; tag(b, this.rotor); }
    this.tailRotor = new TransformNode("sky_heliTail", scene); this.tailRotor.parent = this.heliNode; this.tailRotor.position.set(0.05, 0.14, -0.76);
    const tb = MeshBuilder.CreateBox("sky_heliTailBlade", { width: 0.01, height: 0.22, depth: 0.03 }, scene); tb.material = rm; tag(tb, this.tailRotor);
    this.heliNode.setEnabled(false);
    // Plane: a small airliner, nose toward +z, one unit long, with a long thin contrail behind it.
    this.planeMat = flat(scene, "skyPlaneMat", [0.92, 0.93, 0.95]);
    this.planeNode = new TransformNode("sky_plane", scene);
    const fus = MeshBuilder.CreateCylinder("sky_planeBody", { diameter: 0.09, height: 1, tessellation: 8 }, scene); fus.rotation.x = Math.PI / 2; fus.material = this.planeMat; tag(fus, this.planeNode);
    const wing = MeshBuilder.CreateBox("sky_planeWing", { width: 0.95, height: 0.012, depth: 0.16 }, scene); wing.position.z = 0.02; wing.material = this.planeMat; tag(wing, this.planeNode);
    const tail = MeshBuilder.CreateBox("sky_planeTail", { width: 0.3, height: 0.01, depth: 0.08 }, scene); tail.position.z = -0.45; tail.material = this.planeMat; tag(tail, this.planeNode);
    const tfin = MeshBuilder.CreateBox("sky_planeFin", { width: 0.01, height: 0.14, depth: 0.1 }, scene); tfin.position.set(0, 0.07, -0.44); tfin.material = this.planeMat; tag(tfin, this.planeNode);
    const trailMat = flat(scene, "skyTrailMat", [1, 1, 1]); trailMat.alpha = 0.28;
    this.trail = tag(MeshBuilder.CreateBox("sky_planeTrail", { width: 0.03, height: 0.012, depth: K.plane.trail / K.plane.scale }, scene), this.planeNode);
    this.trail.position.z = -0.5 - K.plane.trail / K.plane.scale / 2; this.trail.material = trailMat;
    this.planeNode.setEnabled(false);
    this.planeNode.scaling.setAll(K.plane.scale);
    this.heliNode.scaling.setAll(K.heli.scale);
  }

  update(dt: number): void {
    dt = Math.min(dt, 0.1);
    this.t += dt;
    const p = this.player(), sun = skyState(this.hour()).elevationDeg;
    const day = sun > CONFIG.ambient.minElevDeg, bright = sun > K.minElevDeg;
    // Scheduling: only count down in the right light, so a pass never starts into the dark.
    this.wait.birds -= day ? dt : 0; this.wait.heli -= bright ? dt : 0; this.wait.plane -= bright ? dt : 0;
    if (this.wait.birds <= 0 && day && this.flocks.length < MAX_FLOCKS) { this.spawnFlock(p); this.wait.birds = between(this.rng, K.birds.everySec); }
    if (this.wait.heli <= 0 && bright && !this.heli) { this.heli = this.spawn(p, K.heli); this.wait.heli = between(this.rng, K.heli.everySec); this.heliNode.setEnabled(true); if (!this.paused && this.focused) void this.sound.play().catch(() => { /* needs a gesture first, try again next pass */ }); }
    if (this.wait.plane <= 0 && bright && !this.plane) { this.plane = this.spawn(p, K.plane); this.wait.plane = between(this.rng, K.plane.everySec); this.planeNode.setEnabled(true); }
    this.updateBirds(dt);
    this.updateHeli(dt, p);
    this.updatePlane(dt, sun);
  }

  private spawn(p: { x: number; y: number; z: number }, c: { radius: number; alt: readonly [number, number]; speed: number }): Pass {
    return { path: crossing(this.rng, p.x, p.z, c.radius), s: 0, alt: p.y + between(this.rng, c.alt), speed: c.speed };
  }

  private spawnFlock(p: { x: number; y: number; z: number }): void {
    this.flocks.push({ ...this.spawn(p, K.birds), n: Math.round(between(this.rng, K.birds.count)), seed: this.rng() * 100 });
  }

  private updateBirds(dt: number): void {
    let k = 0;
    this.flocks = this.flocks.filter((f) => f.s < f.path.len);
    for (const f of this.flocks) {
      f.s += f.speed * dt;
      const yaw = headingYaw(f.path.dx, f.path.dz);
      for (let i = 0; i < f.n && k < MAX_FLOCKS * MAX_BIRDS; i++) {
        const [back, side] = vFormation(i, K.birds.spread), head = along(f.path, f.s - back);
        const x = head.x - f.path.dz * side, z = head.z + f.path.dx * side;
        const flap = 0.15 + 0.85 * Math.abs(Math.sin(this.t * K.birds.flapHz * Math.PI + i * 1.7 + f.seed));
        writeMatrix(this.birdBuf, k++, x, f.alt + Math.sin(this.t * 0.5 + i) * 1.5, z, yaw, K.birds.size, K.birds.size * flap, K.birds.size);
      }
    }
    this.birdMesh.thinInstanceCount = k;
    this.birdMesh.thinInstanceBufferUpdated("matrix");
  }

  private updateHeli(dt: number, p: { x: number; z: number }): void {
    const h = this.heli;
    if (!h) { this.sound.volume = 0; if (!this.sound.paused) this.sound.pause(); return; }
    h.s += h.speed * dt;
    if (h.s >= h.path.len) { this.heli = null; this.heliNode.setEnabled(false); return; }
    const pos = along(h.path, h.s);
    this.heliNode.position.set(pos.x, h.alt, pos.z);
    this.heliNode.rotation.set(0.12, headingYaw(h.path.dx, h.path.dz), 0); // nose slightly down
    this.rotor.rotation.y += K.heli.rotorSpin * dt; this.tailRotor.rotation.x += K.heli.rotorSpin * 1.6 * dt;
    const dist = Math.hypot(pos.x - p.x, h.alt - this.player().y, pos.z - p.z);
    const active = !this.paused && this.focused;
    this.sound.volume = active ? Math.min(1, earshot(dist, K.heli.audibleM[0], K.heli.audibleM[1]) * K.heli.soundGain * this.volume) : 0;
    if (active && this.sound.volume > 0 && this.sound.paused) void this.sound.play().catch(() => { /* wait for gesture */ });
    else if (!active && !this.sound.paused) this.sound.pause();
  }

  private updatePlane(dt: number, sun: number): void {
    const a = this.plane;
    if (!a) return;
    a.s += a.speed * dt;
    if (a.s >= a.path.len) { this.plane = null; this.planeNode.setEnabled(false); return; }
    const pos = along(a.path, a.s);
    this.planeNode.position.set(pos.x, a.alt, pos.z);
    this.planeNode.rotation.y = headingYaw(a.path.dx, a.path.dz);
    const warm = Math.max(0, 1 - sun / 25); // low sun tints it gold
    this.planeMat.emissiveColor.set(0.92, 0.93 - warm * 0.12, 0.95 - warm * 0.3);
  }

  dispose(): void {
    this.unwatch();
    this.sound.pause();
  }
}
