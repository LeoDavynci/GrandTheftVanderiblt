import { type InstancedMesh, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { buildCarMesh } from "../world/vehicleMeshes";
import { type Junction, lightFor, stopLine } from "../props/junctions";
import { mulberry32 } from "../props/ambientMath";
import type { Circle } from "../props/colliders";
import { advance, buildRoadNet, inPath, lanePose, type Road, type RoadNet, type Spot } from "../props/roadMath";

const T = CONFIG.traffic;
const J = CONFIG.junctions;
type HeightAt = (x: number, z: number) => number;
type Visit = (source: (c: Circle) => void) => void;

export interface Car {
  mesh: InstancedMesh; x: number; y: number; z: number; yaw: number;
  spot: Spot | null; // null: parked or driven by the player
  driven: boolean; waited: number; passed: Junction | null; speed: number; stopped: number; offX: number; offZ: number;
}

// Cars cruising the wider roads near the player. Rides hijacks them. One draw call per paint color.
export class Traffic implements System {
  private rng = mulberry32(T.seed);
  private net: RoadNet;
  private spots: Spot[] = [];
  readonly cars: Car[] = [];
  private time = 0;

  constructor(
    scene: Scene, roads: readonly Road[], private heightAt: HeightAt, private player: () => { x: number; z: number },
    private people: Visit, private loaded: (x: number, z: number) => boolean = () => true,
    private junctions: readonly Junction[] = [], private clock: () => number = () => 0,
  ) {
    this.net = buildRoadNet(roads.filter((r) => r.width >= T.minRoadWidth && r.points.length > 1));
    this.net.lines.forEach((l, road) => { for (let s = T.spotSpacing / 2; s < l.length; s += T.spotSpacing) this.spots.push({ road, s, dir: this.rng() < 0.5 ? 1 : -1 }); });
    const sources = T.colors.map((c) => buildCarMesh(scene, c));
    for (let i = 0; i < (this.spots.length ? T.count : 0); i++) {
      const mesh = sources[i % sources.length]!.createInstance("trafficCar");
      mesh.isPickable = false;
      mesh.setEnabled(false);
      this.cars.push({ mesh, x: 0, y: 0, z: 0, yaw: 0, spot: null, driven: false, waited: 0, passed: null, speed: 0, stopped: 0, offX: 0, offZ: 0 });
    }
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

  /** A driver was dragged out onto the road at (x, z). */
  onEject: (x: number, z: number, car: Car) => void = () => {};

  /** Where a driver gets back in (the left door), or null if the car is taken or gone. */
  door(c: Car): { x: number; z: number } | null {
    return c.driven || !c.mesh.isEnabled() ? null : { x: c.x - Math.cos(c.yaw) * T.exitSide, z: c.z + Math.sin(c.yaw) * T.exitSide };
  }

  /** A driver is back at the wheel: rejoin the closest lane heading roughly the way the car points, easing over from where it stands. */
  resume(car: Car): void {
    if (car.driven || car.spot) return;
    let best: Spot | null = null, bestScore = Infinity;
    this.net.lines.forEach((l, road) => {
      for (let s = 0; s <= l.length; s += 3) for (const dir of [1, -1] as const) {
        const q = lanePose(this.net, { road, s, dir }), score = Math.hypot(q.x - car.x, q.z - car.z) + 3 * (1 - Math.cos(q.yaw - car.yaw));
        if (score < bestScore) { best = { road, s, dir }; bestScore = score; }
      }
    });
    if (!best) return;
    const q = lanePose(this.net, best);
    Object.assign(car, { spot: best, offX: car.x - q.x, offZ: car.z - q.z, speed: 0, stopped: 0, waited: 0, passed: null });
  }

  /** The player takes the wheel. A car that was in traffic ejects its driver, who is not pleased. */
  take(car: Car): void {
    if (car.spot) this.onEject(car.x - Math.cos(car.yaw) * T.exitSide, car.z + Math.sin(car.yaw) * T.exitSide, car); // out of the left door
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
  }

  private spawn(car: Car, p: { x: number; z: number }): void {
    car.mesh.setEnabled(false);
    for (let tries = 0; tries < T.spawnAttempts; tries++) {
      const spot = this.spots[Math.floor(this.rng() * this.spots.length)]!;
      const q = lanePose(this.net, spot), d = Math.hypot(q.x - p.x, q.z - p.z);
      const first = this.time < T.warmSec ? 0.4 : 1; // the opening fill may be closer than later respawns
      if (d < T.spawnMin * first || d > T.range || !this.loaded(q.x, q.z) || this.nearest(q.x, q.z, T.gap)) continue;
      Object.assign(car, { spot: { ...spot }, x: q.x, z: q.z, yaw: q.yaw, y: this.heightAt(q.x, q.z), speed: T.speed, stopped: 0, waited: 0, passed: null, offX: 0, offZ: 0 });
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
    const target = person || queued || this.mustStop(car, dt) ? 0 : T.speed;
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

  /** Red or yellow light, or a stop sign not yet waited at. A car already past the line keeps going. */
  private mustStop(car: Car, dt: number): boolean {
    const j = stopLine(this.junctions, car, J.brakeReach);
    if (!j) return false;
    if (j.signal) return lightFor(j, car.yaw, this.clock()) !== "green";
    if (car.passed === j) return false;
    if (car.speed < 0.2) car.waited += dt;
    if (car.waited < J.stopSec) return true;
    car.passed = j;
    car.waited = 0;
    return false;
  }

  private place(c: Car): void {
    const dx = Math.sin(c.yaw) * T.axle, dz = Math.cos(c.yaw) * T.axle;
    const rise = this.heightAt(c.x + dx, c.z + dz) - this.heightAt(c.x - dx, c.z - dz);
    c.mesh.position.set(c.x, c.y, c.z);
    c.mesh.rotation.set(-Math.atan2(rise, 2 * T.axle), c.yaw, 0);
  }
}
