import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { fsaeParkSpot } from "../../src/props/fsaePark";
import { TrafficSim } from "../../src/sim/trafficSim";
import { gridPoint } from "../../shared/grid";

const road = { width: 10, points: [[0, 0], [0, 2000]] as [number, number][] };

describe("parked FSAE car", () => {
  it("stays where it is parked however far the players go, and never joins traffic", () => {
    const sim = new TrafficSim([road], () => 2, () => true, [], () => 0, 4);
    const car = sim.park(50, 100, 0.3, "Drive FSAE car");
    for (let t = 0; t < 30; t += 0.1) sim.update(0.1, [{ x: 0, z: 1900 }]);
    expect(car).toMatchObject({ active: true, x: 50, z: 100, yaw: 0.3, y: 2, spot: null, label: "Drive FSAE car" });
    sim.resume(car);
    expect(car.spot).toBeNull();
  });

  it("waits where a player left it", () => {
    const sim = new TrafficSim([road], () => 0, () => true, [], () => 0, 0);
    const car = sim.park(0, 0, 0);
    sim.take(car);
    sim.drive(car, { x: 5, y: 0, z: 40, yaw: 1 });
    sim.leave(car);
    for (let t = 0; t < 5; t += 0.1) sim.update(0.1, [{ x: 0, z: 1900 }]);
    expect(car).toMatchObject({ x: 5, z: 40, yaw: 1, active: true });
  });

  it("follows another player's drive, can not be taken from them, and stays where the room says", () => {
    const sim = new TrafficSim([road], () => 0, () => true, [], () => 0, 0);
    const car = sim.park(0, 0, 0, "Drive FSAE car", "fsae");
    sim.follow(car, { x: 5, y: 1, z: 40, yaw: 1 });
    expect(car).toMatchObject({ x: 5, y: 1, z: 40, away: true, driven: true });
    expect(sim.nearest(5, 40, 3)).toBeNull();
    sim.restAt(car, { x: 6, z: 41, yaw: 1.2 }); // arrives while they are still drawn driving
    expect(car).toMatchObject({ x: 5, z: 40 });
    sim.follow(car, null);
    expect(car).toMatchObject({ x: 6, z: 41, yaw: 1.2, away: false, driven: false });
    expect(sim.nearest(6, 41, 3)).toBe(car);
    sim.restAt(car, null); // a fresh room: back where it started
    expect(car).toMatchObject({ x: 0, z: 0, yaw: 0 });
  });

  it("ignores the room while we are driving it", () => {
    const sim = new TrafficSim([road], () => 0, () => true, [], () => 0, 0);
    const car = sim.park(0, 0, 0, "Drive FSAE car", "fsae");
    sim.take(car);
    sim.drive(car, { x: 9, y: 0, z: 9, yaw: 0 });
    sim.follow(car, { x: 50, y: 0, z: 50, yaw: 0 });
    sim.restAt(car, null);
    sim.follow(car, null);
    expect(car).toMatchObject({ x: 9, z: 9, driven: true });
  });

  it("parks south of Featheringill's south doors, lined up with the front", () => {
    const P = CONFIG.fsae.park, s = fsaeParkSpot(), [dx, dz] = gridPoint(P.grid, 0, 1);
    expect(P.u).toBeLessThan(-414); // on the lawn, clear of the bowed south patio
    expect(Math.hypot(Math.sin(s.yaw) - dx, Math.cos(s.yaw) - dz)).toBeLessThan(1e-9);
  });

  it("has at least the rulebook wheelbase, and seats the driver behind the physics point", () => {
    const F = CONFIG.fsae;
    expect(F.axleF - F.axleR).toBeGreaterThanOrEqual(1.525);
    expect(F.rider.back).toBeGreaterThan(0);
  });
});
