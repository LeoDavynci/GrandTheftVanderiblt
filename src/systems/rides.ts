import { Mesh, MeshBuilder, Scene, StandardMaterial, TransformNode, Vector3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { EventBus } from "../core/events";
import type { Input } from "../core/input";
import { merge, paint, vertexColorMaterial } from "../player/avatar";
import { wheelSpin } from "../player/avatarAnim";
import type { Walker } from "../player/walker";
import type { Car, Traffic } from "./traffic";
import type { Rack } from "../world/streetProps";

const R = CONFIG.rides;
const T = CONFIG.traffic;
type Kind = "scooter" | "bike";

interface Ride { kind: Kind; root: TransformNode; wheels: TransformNode[]; spin: number; x: number; z: number; y: number }

type RGB = readonly [number, number, number];
const COLORS: Record<Kind, RGB> = { scooter: [0.1, 0.7, 0.45], bike: [0.85, 0.3, 0.15] };
const TIRE: RGB = [0.08, 0.08, 0.09], SPOKE: RGB = [0.75, 0.75, 0.78], METAL: RGB = [0.3, 0.3, 0.33], SEAT: RGB = [0.1, 0.1, 0.12];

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

  private model(scene: Scene, kind: Kind, mat: StandardMaterial): { frame: Mesh; wheel: Mesh } {
    const col = COLORS[kind];
    const box = (w: number, h: number, d: number, c: RGB, y: number, z: number) => paint(MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene), c, 0, y, z);
    // A rod between two points in the (y, z) plane, cylinders point along y so tilt about x.
    const rod = (y0: number, z0: number, y1: number, z1: number, rad: number, c: RGB) => {
      const m = paint(MeshBuilder.CreateCylinder("r", { diameter: rad * 2, height: Math.hypot(y1 - y0, z1 - z0), tessellation: 6 }, scene), c, 0, (y0 + y1) / 2, (z0 + z1) / 2);
      m.rotation.x = Math.atan2(z1 - z0, y1 - y0);
      return m;
    };
    const parts: Mesh[] = [];
    let wheelR: number, front: number, rear: number;
    if (kind === "scooter") {
      const M = CONFIG.rideModel.scooter;
      wheelR = M.wheelR; front = M.frontZ; rear = M.rearZ;
      parts.push(box(0.16, 0.04, front - rear - 0.1, col, M.deckY, (front + rear) / 2 - 0.05), rod(wheelR, front, M.barY, M.barZ, 0.02, METAL), box(0.5, 0.04, 0.04, METAL, M.barY, M.barZ), box(0.12, 0.02, 0.2, col, wheelR * 2 + 0.01, rear));
    } else {
      const M = CONFIG.rideModel.bike;
      wheelR = M.wheelR; front = M.frontZ; rear = M.rearZ;
      const bb: [number, number] = [0.3, -0.05], seat: [number, number] = [M.seatY - 0.05, M.seatZ], head: [number, number] = [M.barY - 0.1, M.barZ - 0.04];
      parts.push(
        rod(bb[0], bb[1], seat[0], seat[1], 0.022, col), rod(seat[0], seat[1], head[0], head[1], 0.022, col), rod(bb[0], bb[1], head[0], head[1], 0.025, col),
        rod(bb[0], bb[1], wheelR, rear, 0.018, col), rod(seat[0], seat[1], wheelR, rear, 0.018, col), rod(wheelR, front, M.barY, M.barZ, 0.02, METAL),
        box(0.16, 0.05, 0.26, SEAT, M.seatY, M.seatZ), box(0.55, 0.04, 0.04, METAL, M.barY, M.barZ), box(0.3, 0.03, 0.1, METAL, bb[0], bb[1]),
      );
    }
    const frame = merge(parts, kind + "Frame", mat);
    const tire = paint(MeshBuilder.CreateCylinder("t", { diameter: wheelR * 2, height: 0.05, tessellation: 14 }, scene), TIRE);
    const spokeA = box(0.07, wheelR * 1.7, 0.02, SPOKE, 0, 0), spokeB = box(0.07, 0.02, wheelR * 1.7, SPOKE, 0, 0);
    tire.rotation.z = Math.PI / 2; // axle along x
    const wheel = merge([tire, spokeA, spokeB], kind + "Wheel", mat);
    frame.isVisible = wheel.isVisible = false; // only the instances draw
    return { frame, wheel };
  }

  /** Local +z is forward, origin at ground level under the rider. */
  private build(scene: Scene, kind: Kind, mat: StandardMaterial): { root: TransformNode; wheels: TransformNode[] } {
    let source = this.sources.get(kind);
    if (!source) this.sources.set(kind, (source = this.model(scene, kind, mat)));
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
