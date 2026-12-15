// Headless traffic: cars cruising the wider roads near any number of players. No engine imports, so the same code
// runs in the solo game (via systems/traffic.ts) and on a multiplayer server. Units are meters and seconds.
import { CONFIG } from "../core/config";
import { type Junction, lightFor, stopLine } from "../props/junctions";
import { mulberry32 } from "../props/ambientMath";
import { advance, buildRoadNet, inPath, lanePose, type Road, type RoadNet, type Spot } from "../props/roadMath";

const T = CONFIG.traffic;
const J = CONFIG.junctions;
type HeightAt = (x: number, z: number) => number;
export interface Pt { x: number; z: number }

export interface SimCar {
  active: boolean; // in the world (false: waiting to respawn)
  x: number; y: number; z: number; yaw: number;
  spot: Spot | null; // null: parked or driven by a player
  driven: boolean; waited: number; passed: Junction | null; speed: number; stopped: number; offX: number; offZ: number;
  pinned?: boolean; // a parked special: never recycled or sent into traffic, stays where it was last left
  label?: string; // what E says beside it, instead of the usual car prompt
  special?: "fsae"; // a one-off model the player sits in view in
  home?: CarSpot; // where a parked special started
  away?: boolean; // another player in the room is driving it
  rest?: CarSpot; // where the room says it was left, applied once they are out
}

export interface CarSpot { x: number; z: number; yaw: number }

export class TrafficSim {
  /** Cruising speed multiplier: cars take it slowly in snow. */
  speedMul = 1;
  private rng = mulberry32(T.seed);
  private net: RoadNet;
  private spots: Spot[] = [];
  readonly cars: SimCar[] = [];
  private time = 0;

  constructor(
    roads: readonly Road[], private heightAt: HeightAt, private loaded: (x: number, z: number) => boolean = () => true,
    private junctions: readonly Junction[] = [], private clock: () => number = () => 0, count: number = T.count,
  ) {
    this.net = buildRoadNet(roads.filter((r) => r.width >= T.minRoadWidth && r.points.length > 1));
    this.net.lines.forEach((l, road) => { for (let s = T.spotSpacing / 2; s < l.length; s += T.spotSpacing) this.spots.push({ road, s, dir: this.rng() < 0.5 ? 1 : -1 }); });
    for (let i = 0; i < (this.spots.length ? count : 0); i++) {
      this.cars.push({ active: false, x: 0, y: 0, z: 0, yaw: 0, spot: null, driven: false, waited: 0, passed: null, speed: 0, stopped: 0, offX: 0, offZ: 0 });
    }
  }

  /** Closest car within horizontal range (and optional vertical reach around y), or null. */
  nearest(x: number, z: number, range: number, y?: number, heightTol: number = CONFIG.rides.verticalReach): SimCar | null {
    let best: SimCar | null = null, bestD = range;
    for (const c of this.cars) {
      if (!c.active || c.away) continue;
      if (y !== undefined && Math.abs(c.y - y) > heightTol) continue;
      const d = Math.hypot(c.x - x, c.z - z);
      if (d < bestD) { best = c; bestD = d; }
    }
    return best;
  }

  /** A driver was dragged out onto the road at (x, z). */
  onEject: (x: number, z: number, car: SimCar) => void = () => {};

  /** Where a driver gets back in (the left door), or null if the car is taken or gone. */
  door(c: SimCar): Pt | null {
    return c.driven || !c.active ? null : { x: c.x - Math.cos(c.yaw) * T.exitSide, z: c.z + Math.sin(c.yaw) * T.exitSide };
  }

  /** A driver is back at the wheel: rejoin the closest lane heading roughly the way the car points, easing over from where it stands. */
  resume(car: SimCar): void {
    if (car.driven || car.spot || car.pinned) return;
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

  /** The lane point within range of (x, z) closest to it, facing along its lane, or null when no road is that near. */
  laneNear(x: number, z: number, range: number): { x: number; z: number; yaw: number } | null {
    let best: { x: number; z: number; yaw: number } | null = null, bestD = range;
    for (let road = 0; road < this.net.lines.length; road++) {
      const l = this.net.lines[road]!;
      for (let i = 1; i < l.points.length; i++) { // closest point on each segment first, so far roads cost one projection
        const [ax, az] = l.points[i - 1]!, [bx, bz] = l.points[i]!, len = l.at[i]! - l.at[i - 1]!;
        const t = len > 1e-6 ? Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (len * len))) : 0;
        if (Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z) > range + l.width / 2) continue;
        for (const dir of [1, -1] as const) {
          const q = lanePose(this.net, { road, s: l.at[i - 1]! + t * len, dir }), d = Math.hypot(q.x - x, q.z - z);
          if (d <= bestD) { best = q; bestD = d; }
        }
      }
    }
    return best;
  }

  /** Put a car on the closest lane within range of (x, z), facing along it, for the player to drive: one that was out of the world, or else the traffic car farthest from here. Null when no road is that near. */
  summon(x: number, z: number, range: number): SimCar | null {
    const q = this.laneNear(x, z, range);
    if (!q) return null;
    const free = this.cars.filter((c) => !c.pinned && !c.driven);
    const car = free.find((c) => !c.active) ?? free.reduce<SimCar | null>((far, c) => (!far || Math.hypot(c.x - x, c.z - z) > Math.hypot(far.x - x, far.z - z) ? c : far), null);
    if (!car) return null;
    Object.assign(car, { active: true, spot: null, x: q.x, z: q.z, yaw: q.yaw, y: this.heightAt(q.x, q.z), speed: 0, stopped: 0, waited: 0, passed: null, offX: 0, offZ: 0 });
    return car;
  }

  /** A player takes the wheel. A car that was in traffic ejects its driver, who is not pleased. */
  take(car: SimCar): void {
    if (car.spot) this.onEject(car.x - Math.cos(car.yaw) * T.exitSide, car.z + Math.sin(car.yaw) * T.exitSide, car); // out of the left door
    car.driven = true;
    car.spot = null;
    car.rest = undefined; // we are moving it now
  }

  /** A driven car follows its player. */
  drive(car: SimCar, p: { x: number; y: number; z: number; yaw: number }): void {
    car.x = p.x; car.y = p.y; car.z = p.z; car.yaw = p.yaw;
  }

  leave(car: SimCar): void { car.driven = false; }

  /** Another player's drive of a parked special: it follows them, or, given null, stays where they got out. */
  follow(car: SimCar, p: { x: number; y: number; z: number; yaw: number } | null): void {
    if (p) {
      if (car.driven && !car.away) return; // we are at the wheel
      car.away = car.driven = true;
      this.drive(car, p);
    } else if (car.away) {
      car.away = car.driven = false;
      if (car.rest) Object.assign(car, car.rest);
      car.rest = undefined;
    }
  }

  /** The room says where a parked special was left (null: where it started). */
  restAt(car: SimCar, at: CarSpot | null): void {
    const spot = at ?? car.home;
    if (!spot || (car.driven && !car.away)) return;
    if (car.away) car.rest = { ...spot }; // they are still drawn driving it, a moment behind
    else Object.assign(car, spot);
  }

  /** Add a parked car that stays put until a player drives it somewhere else. */
  park(x: number, z: number, yaw: number, label?: string, special?: SimCar["special"]): SimCar {
    const car: SimCar = { active: true, x, y: this.heightAt(x, z), z, yaw, spot: null, driven: false, waited: 0, passed: null, speed: 0, stopped: 0, offX: 0, offZ: 0, pinned: true, label, special, home: { x, z, yaw } };
    this.cars.push(car);
    return car;
  }

  /** players anchor the world (cars spawn near any of them and flag down for them); people are extra things a car must not hit. */
  update(dt: number, players: readonly Pt[], people: readonly Pt[] = []): void {
    dt = Math.min(dt, 0.1);
    if (dt <= 0 || !players.length) return;
    this.time += dt;
    const obstacles = [...players, ...people];
    for (const car of this.cars) {
      if (car.pinned && !car.driven) car.y = this.heightAt(car.x, car.z); // the ground under it may stream in after it was parked
      if (car.driven || car.pinned) continue;
      if (!car.active || this.distToNearest(car, players) > T.recycleRange) this.spawn(car, players);
      else if (car.spot) this.cruise(car, players, obstacles, dt);
    }
  }

  private distToNearest(p: Pt, players: readonly Pt[]): number {
    let d = Infinity;
    for (const q of players) d = Math.min(d, Math.hypot(p.x - q.x, p.z - q.z));
    return d;
  }

  private spawn(car: SimCar, players: readonly Pt[]): void {
    car.active = false;
    for (let tries = 0; tries < T.spawnAttempts; tries++) {
      const spot = this.spots[Math.floor(this.rng() * this.spots.length)]!;
      const q = lanePose(this.net, spot), d = this.distToNearest(q, players);
      const first = this.time < T.warmSec ? 0.4 : 1; // the opening fill may be closer than later respawns
      if (d < T.spawnMin * first || d > T.range || !this.loaded(q.x, q.z) || this.nearest(q.x, q.z, T.gap)) continue;
      Object.assign(car, { spot: { ...spot }, x: q.x, z: q.z, yaw: q.yaw, y: this.heightAt(q.x, q.z), speed: T.speed, stopped: 0, waited: 0, passed: null, offX: 0, offZ: 0 });
      car.active = true;
      return;
    }
  }

  private cruise(car: SimCar, players: readonly Pt[], obstacles: readonly Pt[], dt: number): void {
    // a player can flag a car down just by standing next to it
    const person = players.some((you) => Math.hypot(you.x - car.x, you.z - car.z) < T.enterRange + 0.5) || obstacles.some((o) => inPath(car, o.x, o.z, T.brakeReach, T.laneHalf));
    // Two cars can block each other at a junction, so after a while a car noses through.
    const queued = car.stopped < T.patienceSec && this.cars.some((o) => o !== car && o.active && inPath(car, o.x, o.z, T.brakeReach, T.laneHalf));
    const target = person || queued || this.mustStop(car, dt) ? 0 : T.speed * this.speedMul;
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
  }

  /** Red or yellow light, or a stop sign not yet waited at. A car already past the line keeps going. */
  private mustStop(car: SimCar, dt: number): boolean {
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
}
