import { type InstancedMesh, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { buildCarMesh } from "../world/vehicleMeshes";
import type { Junction } from "../props/junctions";
import type { Circle } from "../props/colliders";
import type { Road } from "../props/roadMath";
import { type Pt, type SimCar, TrafficSim } from "../sim/trafficSim";

const T = CONFIG.traffic;
type HeightAt = (x: number, z: number) => number;
type Visit = (source: (c: Circle) => void) => void;
export type Car = SimCar;

// Cars cruising the wider roads near the player: the cars are simulated by TrafficSim, this draws them. Rides hijacks them. One draw call per paint color.
export class Traffic implements System {
  private sim: TrafficSim;
  private meshes = new Map<SimCar, InstancedMesh>();
  readonly cars: Car[];
  /** A stopped car leans on its horn. */
  /** Cruising speed multiplier, 1 on dry roads. */
  set speedMul(v: number) { this.sim.speedMul = v; }
  onHonk: (x: number, z: number) => void = () => {};
  private clock = 0;
  private nextHonk = new Map<Car, number>(); // clock time each car may honk again

  constructor(
    scene: Scene, roads: readonly Road[], private heightAt: HeightAt, private player: () => Pt,
    private people: Visit, loaded: (x: number, z: number) => boolean = () => true,
    junctions: readonly Junction[] = [], clock: () => number = () => 0,
  ) {
    this.sim = new TrafficSim(roads, heightAt, loaded, junctions, clock);
    this.cars = this.sim.cars;
    const sources = T.colors.map((c) => buildCarMesh(scene, c));
    this.cars.forEach((car, i) => {
      const mesh = sources[i % sources.length]!.createInstance("trafficCar");
      mesh.isPickable = false;
      mesh.setEnabled(false);
      this.meshes.set(car, mesh);
    });
  }

  /** Two circles per car, so nobody walks through one. The driven car is the player. */
  colliderSource = (visit: (c: Circle) => void): void => {
    for (const c of this.cars) {
      if (c.driven || !c.active) continue;
      for (const k of [-T.axle, T.axle]) visit({ x: c.x + Math.sin(c.yaw) * k, z: c.z + Math.cos(c.yaw) * k, r: T.colliderR, y0: c.y, h: T.colliderH });
    }
  };

  nearest(x: number, z: number, range: number): Car | null { return this.sim.nearest(x, z, range); }

  /** A driver was dragged out onto the road at (x, z). */
  get onEject(): TrafficSim["onEject"] { return this.sim.onEject; }
  set onEject(f: TrafficSim["onEject"]) { this.sim.onEject = f; }

  door(c: Car): Pt | null { return this.sim.door(c); }
  resume(car: Car): void { this.sim.resume(car); }
  take(car: Car): void { this.sim.take(car); }
  leave(car: Car): void { this.sim.leave(car); }

  /** The player's car follows them. */
  drive(car: Car, p: { x: number; y: number; z: number; yaw: number }): void {
    this.sim.drive(car, p);
    this.place(car);
  }

  update(dt: number): void {
    const obstacles: Pt[] = [];
    this.people((c) => obstacles.push({ x: c.x, z: c.z }));
    this.sim.update(dt, [this.player()], obstacles);
    for (const car of this.cars) this.place(car);
    this.clock += dt;
    const me = this.player(), H = T.honk;
    for (const car of this.cars) {
      if (!car.active || car.driven || car.stopped < H.afterSec || this.clock < (this.nextHonk.get(car) ?? 0) || Math.hypot(car.x - me.x, car.z - me.z) > H.range) continue;
      this.nextHonk.set(car, this.clock + H.gapSec * (1 + Math.random()));
      this.onHonk(car.x, car.z);
    }
  }

  private place(c: Car): void {
    const mesh = this.meshes.get(c)!;
    if (mesh.isEnabled() !== c.active) mesh.setEnabled(c.active);
    if (!c.active) return;
    const dx = Math.sin(c.yaw) * T.axle, dz = Math.cos(c.yaw) * T.axle;
    const rise = this.heightAt(c.x + dx, c.z + dz) - this.heightAt(c.x - dx, c.z - dz);
    mesh.position.set(c.x, c.y, c.z);
    mesh.rotation.set(-Math.atan2(rise, 2 * T.axle), c.yaw, 0);
  }
}
