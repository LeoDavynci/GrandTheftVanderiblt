import { type InstancedMesh, Mesh, MeshBuilder, type Scene, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { Avatar, merge, paint, vertexColorMaterial } from "../player/avatar";
import { avatarPose } from "../player/avatarAnim";
import { roundedBoxData } from "../player/roundedBox";
import { mulberry32 } from "../props/ambientMath";
import type { Circle } from "../props/colliders";
import { advance, buildRoadNet, inPath, lanePose, type Road, type RoadNet, type Spot } from "../props/roadMath";

const T = CONFIG.traffic;
type RGB = readonly [number, number, number];
type HeightAt = (x: number, z: number) => number;
type Visit = (source: (c: Circle) => void) => void;

export interface Car {
  mesh: InstancedMesh; x: number; y: number; z: number; yaw: number;
  spot: Spot | null; // null: parked or driven by the player
  driven: boolean; speed: number; stopped: number; offX: number; offZ: number;
}

/** Local +z is forward, origin on the road under the middle of the car. */
function carMesh(scene: Scene, color: RGB): Mesh {
  const mat = vertexColorMaterial(scene, "car");
  const box = (w: number, h: number, d: number, c: RGB, x: number, y: number, z: number, r = 0.02) => {
    const m = new Mesh("c", scene), v = roundedBoxData(w, h, d, r), data = new VertexData();
    data.positions = v.positions; data.normals = v.normals; data.indices = v.indices;
    data.uvs = new Array((v.positions.length / 3) * 2).fill(0); // merge needs the same attributes as the cylinders
    data.applyToMesh(m);
    return paint(m, c, x, y, z);
  };
  const GLASS: RGB = [0.12, 0.17, 0.22], TIRE: RGB = [0.07, 0.07, 0.08], HUB: RGB = [0.72, 0.72, 0.76];
  const parts = [
    box(1.85, 0.55, 4.3, color, 0, 0.62, 0, 0.18),
    box(1.66, 0.52, 2.2, GLASS, 0, 1.12, -0.25, 0.2),
    box(1.7, 0.09, 1.55, color, 0, 1.4, -0.3, 0.04),
    box(1.7, 0.5, 0.1, color, 0, 1.12, -0.35), // door pillar
  ];
  for (const x of [-0.6, 0.6]) parts.push(box(0.38, 0.14, 0.06, [1, 0.96, 0.75], x, 0.68, 2.15), box(0.38, 0.14, 0.06, [0.8, 0.08, 0.06], x, 0.68, -2.15));
  for (const x of [-0.86, 0.86]) for (const z of [-T.axle, T.axle]) {
    for (const [d, w, c] of [[0.7, 0.28, TIRE], [0.36, 0.3, HUB]] as const) {
      const wheel = paint(MeshBuilder.CreateCylinder("w", { diameter: d, height: w, tessellation: 14 }, scene), c, x, 0.35, z);
      wheel.rotation.z = Math.PI / 2; // axle along x
      parts.push(wheel);
    }
  }
  const mesh = merge(parts, "carMesh", mat);
  mesh.isVisible = false; // only the instances draw
  return mesh;
}

// Cars cruising the wider roads near the player. Rides hijacks them. One draw call per paint color.
export class Traffic implements System {
  private rng = mulberry32(T.seed);
  private net: RoadNet;
  private spots: Spot[] = [];
  readonly cars: Car[] = [];
  private driver: Avatar;
  private fleeing = 0;
  private fleeYaw = 0;
  private time = 0;

  constructor(
    scene: Scene, roads: readonly Road[], private heightAt: HeightAt, private player: () => { x: number; z: number },
    private people: Visit, private loaded: (x: number, z: number) => boolean = () => true,
  ) {
    this.net = buildRoadNet(roads.filter((r) => r.width >= T.minRoadWidth && r.points.length > 1));
    this.net.lines.forEach((l, road) => { for (let s = T.spotSpacing / 2; s < l.length; s += T.spotSpacing) this.spots.push({ road, s, dir: this.rng() < 0.5 ? 1 : -1 }); });
    const sources = T.colors.map((c) => carMesh(scene, c));
    for (let i = 0; i < (this.spots.length ? T.count : 0); i++) {
      const mesh = sources[i % sources.length]!.createInstance("trafficCar");
      mesh.isPickable = false;
      mesh.setEnabled(false);
      this.cars.push({ mesh, x: 0, y: 0, z: 0, yaw: 0, spot: null, driven: false, speed: 0, stopped: 0, offX: 0, offZ: 0 });
    }
    this.driver = new Avatar(scene); // the ejected driver, one is enough
    this.driver.setVisible(false);
  }

  /** Two circles per car, so nobody walks through one. The driven car is the player. */
  colliderSource = (visit: (c: Circle) => void): void => {
    for (const c of this.cars) {
      if (c.driven || !c.mesh.isEnabled()) continue;
      for (const k of [-T.axle, T.axle]) visit({ x: c.x + Math.sin(c.yaw) * k, z: c.z + Math.cos(c.yaw) * k, r: T.colliderR, y0: c.y, h: T.colliderH });
    }
  };

  /** Closest car within range of (x, z), or null. */
  nearest(x: number, z: number, range: number): Car | null {
    let best: Car | null = null, bestD = range;
    for (const c of this.cars) {
      const d = Math.hypot(c.x - x, c.z - z);
      if (c.mesh.isEnabled() && d < bestD) { best = c; bestD = d; }
    }
    return best;
  }

  /** The player takes the wheel. A car that was in traffic ejects its driver, who runs off. */
  take(car: Car): void {
    if (car.spot) {
      this.fleeing = T.fleeSec;
      this.fleeYaw = car.yaw - Math.PI / 2; // out of the left door
      this.driver.place(car.x - Math.cos(car.yaw) * 1.4, car.y, car.z + Math.sin(car.yaw) * 1.4, this.fleeYaw);
      this.driver.setVisible(true);
    }
    car.driven = true;
    car.spot = null;
  }

  /** The player's car follows them. */
  drive(car: Car, p: { x: number; y: number; z: number; yaw: number }): void {
    car.x = p.x; car.y = p.y; car.z = p.z; car.yaw = p.yaw;
    this.place(car);
  }

  leave(car: Car): void { car.driven = false; }

  update(dt: number): void {
    dt = Math.min(dt, 0.1);
    if (dt <= 0) return;
    this.time += dt;
    const p = this.player();
    const obstacles: { x: number; z: number }[] = [p];
    this.people((c) => obstacles.push({ x: c.x, z: c.z }));
    for (const car of this.cars) {
      if (car.driven) continue;
      if (!car.mesh.isEnabled() || Math.hypot(car.x - p.x, car.z - p.z) > T.recycleRange) this.spawn(car, p);
      else if (car.spot) this.cruise(car, obstacles, dt);
    }
    this.flee(dt);
  }

  private spawn(car: Car, p: { x: number; z: number }): void {
    car.mesh.setEnabled(false);
    for (let tries = 0; tries < T.spawnAttempts; tries++) {
      const spot = this.spots[Math.floor(this.rng() * this.spots.length)]!;
      const q = lanePose(this.net, spot), d = Math.hypot(q.x - p.x, q.z - p.z);
      const first = this.time < T.warmSec ? 0.4 : 1; // the opening fill may be closer than later respawns
      if (d < T.spawnMin * first || d > T.range || !this.loaded(q.x, q.z) || this.nearest(q.x, q.z, T.gap)) continue;
      Object.assign(car, { spot: { ...spot }, x: q.x, z: q.z, yaw: q.yaw, y: this.heightAt(q.x, q.z), speed: T.speed, stopped: 0, offX: 0, offZ: 0 });
      car.mesh.setEnabled(true);
      this.place(car);
      return;
    }
  }

  private cruise(car: Car, obstacles: readonly { x: number; z: number }[], dt: number): void {
    const you = obstacles[0]!; // the player, who can flag a car down just by standing next to it
    const person = Math.hypot(you.x - car.x, you.z - car.z) < T.enterRange + 0.5 || obstacles.some((o) => inPath(car, o.x, o.z, T.brakeReach, T.laneHalf));
    // Two cars can block each other at a junction, so after a while a car noses through.
    const queued = car.stopped < T.patienceSec && this.cars.some((o) => o !== car && o.mesh.isEnabled() && inPath(car, o.x, o.z, T.brakeReach, T.laneHalf));
    const target = person || queued ? 0 : T.speed;
    car.speed += Math.max(-T.brake * dt, Math.min(T.accel * dt, target - car.speed));
    car.stopped = car.speed < 0.1 ? car.stopped + dt : car.stopped > T.patienceSec ? car.stopped - dt : 0;
    const before = car.spot!, after = advance(this.net, before, car.speed * dt, this.rng);
    const q = lanePose(this.net, after);
    if (after.road !== before.road || after.dir !== before.dir) { car.offX = car.x - q.x; car.offZ = car.z - q.z; } // ease across a junction instead of jumping
    const keep = Math.exp(-T.easeRate * dt);
    car.spot = after;
    car.offX *= keep; car.offZ *= keep;
    car.x = q.x + car.offX; car.z = q.z + car.offZ;
    car.yaw += Math.atan2(Math.sin(q.yaw - car.yaw), Math.cos(q.yaw - car.yaw)) * (1 - keep);
    car.y = this.heightAt(car.x, car.z);
    this.place(car);
  }

  private place(c: Car): void {
    const dx = Math.sin(c.yaw) * T.axle, dz = Math.cos(c.yaw) * T.axle;
    const rise = this.heightAt(c.x + dx, c.z + dz) - this.heightAt(c.x - dx, c.z - dz);
    c.mesh.position.set(c.x, c.y, c.z);
    c.mesh.rotation.set(-Math.atan2(rise, 2 * T.axle), c.yaw, 0);
  }

  private flee(dt: number): void {
    if (this.fleeing <= 0) return;
    this.fleeing -= dt;
    if (this.fleeing <= 0) { this.driver.setVisible(false); return; }
    const r = this.driver.root.position;
    const x = r.x + Math.sin(this.fleeYaw) * T.fleeSpeed * dt, z = r.z + Math.cos(this.fleeYaw) * T.fleeSpeed * dt;
    this.driver.place(x, this.heightAt(x, z), z, this.fleeYaw);
    const pose = avatarPose({ mode: "walk", speed: T.fleeSpeed, grounded: true, vy: 0, slide: false, ride: null, phase: this.time * 11, time: this.time, climbT: 0 });
    this.driver.apply({ ...pose, armL: 2.8, armR: 2.8 }); // arms up, outraged
  }
}
