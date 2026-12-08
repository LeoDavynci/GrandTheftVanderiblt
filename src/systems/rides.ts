import { Mesh, Scene, StandardMaterial, TransformNode, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { EventBus } from "../core/events";
import type { Input } from "../core/input";
import { vertexColorMaterial } from "../player/avatar";
import { buildRideMeshes } from "../world/vehicleMeshes";
import { wheelSpin } from "../player/avatarAnim";
import type { Walker } from "../player/walker";
import type { Car, Traffic } from "./traffic";
import type { Rack } from "../world/streetProps";

const R = CONFIG.rides;
const T = CONFIG.traffic;
type Kind = "scooter" | "bike";

interface Ride { kind: Kind; root: TransformNode; wheels: TransformNode[]; spin: number; x: number; z: number; y: number }

// Parked scooters and bikes at racks, and hijacking cars from Traffic. B calls your own bike to your side. E mounts the nearest one in range, E again dismounts beside it.
// Every ride is a hardware instance of one frame and one wheel mesh per kind: 4 draw calls however many are parked.
export class Rides implements System {
  private rides: Ride[] = [];
  private current: Ride | null = null;
  private mine: Ride;
  private car: Car | null = null;
  private holding: Car | null = null;
  private heldFor = 0;
  private sources = new Map<Kind, { frame: Mesh; wheel: Mesh }>();

  constructor(scene: Scene, private input: Input, private walker: Walker, origin: { x: number; z: number }, private heightAt: (x: number, z: number) => number, racks: readonly Rack[] = [], private traffic: Traffic | null = null,
    free: (x: number, z: number, y: number) => boolean = () => true, private events: EventBus | null = null) {
    const mat = vertexColorMaterial(scene, "rides");
    for (const r of R.racks) {
      const x = origin.x + r.dx, z = origin.z + r.dz;
      this.rides.push({ ...this.build(scene, r.kind, mat), kind: r.kind, spin: 0, x, z, y: heightAt(x, z) });
    }
    for (const r of this.rides) this.place(r, 0);
    racks.forEach((rack, i) => { // one ride beside each rack, alternating kinds
      const kind: Kind = i % 2 ? "scooter" : "bike";
      const spot = [R.rackOffset, -R.rackOffset]
        .map((d) => ({ x: rack.x + Math.cos(rack.yaw) * d, z: rack.z - Math.sin(rack.yaw) * d }))
        .find((q) => free(q.x, q.z, heightAt(q.x, q.z)));
      if (!spot) return; // a tree or wall on both sides
      const { x, z } = spot;
      const ride = { ...this.build(scene, kind, mat), kind, spin: 0, x, z, y: rack.y ?? heightAt(x, z) };
      this.place(ride, rack.yaw);
      this.rides.push(ride);
    });
    this.mine = { ...this.build(scene, "bike", mat), kind: "bike", spin: 0, x: 0, z: 0, y: 0 }; // your own bike, summoned with B
    this.mine.root.setEnabled(false);
    this.rides.push(this.mine);
  }

  /** B: put your bike on the ground just ahead of you, wherever it was left. */
  private callBike(): void {
    const p = this.walker.pose, m = this.mine, d = R.callDistance;
    m.x = p.x + Math.sin(p.yaw) * d; m.z = p.z + Math.cos(p.yaw) * d; m.y = this.heightAt(m.x, m.z);
    m.root.setEnabled(true);
    this.place(m, p.yaw);
  }

  /** Local +z is forward, origin at ground level under the rider. */
  private build(scene: Scene, kind: Kind, mat: StandardMaterial): { root: TransformNode; wheels: TransformNode[] } {
    let source = this.sources.get(kind);
    if (!source) this.sources.set(kind, (source = buildRideMeshes(scene, kind, mat)));
    const { frame, wheel } = source, M = CONFIG.rideModel[kind];
    const root = new TransformNode(kind, scene);
    frame.createInstance(kind).parent = root;
    const wheels = [M.frontZ, M.rearZ].map((z) => {
      const n = new TransformNode("wheel", scene);
      n.parent = root;
      n.position.set(0, M.wheelR, z);
      wheel.createInstance("wheel").parent = n;
      return n;
    });
    return { root, wheels };
  }

  private place(r: Ride, yaw: number): void {
    r.root.position.set(r.x, r.y, r.z);
    r.root.rotation.y = yaw;
  }

  private hijack(car: Car): void {
    const w = this.walker;
    this.car = car;
    this.traffic!.take(car);
    w.placeAt(car.x, car.y, car.z, car.yaw);
    w.mount(CONFIG.car);
  }

  /** A car with a driver takes a held E; the ring shows progress. */
  private holdE(dt: number): void {
    const car = this.holding, p = this.walker.pose;
    if (!car) return;
    const keep = this.input.held("KeyE") && this.walker.enabled && Math.hypot(car.x - p.x, car.z - p.z) < T.enterRange;
    this.heldFor = keep ? this.heldFor + dt : 0;
    const t = this.heldFor / T.hijackHoldSec;
    if (!keep || t >= 1) { this.holding = null; this.heldFor = 0; }
    this.events?.emit("hijackProgress", { t: keep && t < 1 ? t : 0 });
    if (keep && t >= 1) this.hijack(car);
  }

  update(dt: number): void {
    const w = this.walker;
    this.holdE(dt);
    if (this.car) this.traffic!.drive(this.car, w.pose);
    if (this.current) {
      const p = w.pose, c = this.current;
      c.spin = wheelSpin(c.spin, Math.hypot(p.x - c.x, p.z - c.z), CONFIG.rideModel[c.kind].wheelR);
      for (const wh of c.wheels) wh.rotation.x = c.spin;
      Object.assign(c, { x: p.x, y: p.y, z: p.z });
      this.place(c, p.yaw);
    }
    if (this.input.pressed("KeyB") && !w.indoors && !this.current && !this.car && w.enabled) this.callBike();
    if (!this.input.pressed("KeyE") || w.indoors || w.flying || !w.enabled) return;
    if (this.car) {
      // Out of the driver's side, sliding along anything in the way.
      const { yaw } = w.pose;
      w.dismount();
      this.traffic!.leave(this.car);
      this.car = null;
      w.body.moveWithCollisions(new Vector3(-Math.cos(yaw) * T.exitSide, 0, Math.sin(yaw) * T.exitSide));
      return;
    }
    if (this.current) {
      // Step off to the right of the ride, then leave it where it stands.
      const p = w.pose;
      w.dismount();
      w.body.position.x += Math.cos(p.yaw) * R.dismountSide;
      w.body.position.z -= Math.sin(p.yaw) * R.dismountSide;
      this.current = null;
      return;
    }
    const p = w.pose;
    let best: Ride | null = null; let bestD: number = R.mountRange;
    for (const r of this.rides) {
      const d = Math.hypot(r.x - p.x, r.z - p.z);
      if (d < bestD) { best = r; bestD = d; }
    }
    if (best) {
      this.current = best;
      best.x = p.x; // so the first frame of riding does not spin the wheels by the walk to the ride
      best.z = p.z;
      w.mount(CONFIG[best.kind]);
      return;
    }
    const car = this.traffic?.nearest(p.x, p.z, T.enterRange);
    if (car?.spot) this.holding = car; // someone is driving it
    else if (car) this.hijack(car);
  }
}
