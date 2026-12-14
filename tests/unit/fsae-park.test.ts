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

  it("parks south of Featheringill's south doors, lined up with the front", () => {
    const P = CONFIG.fsae.park, s = fsaeParkSpot(), [dx, dz] = gridPoint(P.grid, 0, 1);
    expect(P.u).toBeLessThan(-414); // on the lawn, clear of the bowed south patio
    expect(Math.hypot(Math.sin(s.yaw) - dx, Math.cos(s.yaw) - dz)).toBeLessThan(1e-9);
  });

  it("keeps its wings inside the rulebook box", () => {
    const F = CONFIG.fsae;
    expect(F.axleF - F.axleR).toBeGreaterThanOrEqual(1.525); // minimum wheelbase
    expect(F.rearWingSpan / 2).toBeLessThan(F.wheelX - 0.1); // inside the rear tires
    expect(F.frontWingSpan / 2).toBeLessThanOrEqual(F.wheelX + 0.1); // inside the outer tire faces
  });
});
