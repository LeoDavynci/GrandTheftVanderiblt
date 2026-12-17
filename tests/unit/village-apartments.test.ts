import { expect, it } from "vitest";
import { northTower, southTower } from "../../shared/villageApartments";
import { garageCars, garageRuns, halfAisle, stallDepth, stallWidth } from "../../shared/villageGarage";
import { gridPoint, toGrid } from "../../shared/grid";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

it("keeps the garden route between both pairs of stair towers", () => {
  for (const tower of [northTower, southTower]) {
    const mass = tower.massing!;
    for (const v of mass.volumes) {
      expect(v.u[1] <= 15.5 - 938 || v.u[0] >= 17.9 - 938).toBe(true);
    }
    expect(mass.doors?.map(d => d.w - 358)).toEqual([61.8, 137.4].map(w => (w + 358) - 358));
  }
});

it("joins the upper west stair to the courtyard walk without a drop", () => {
  const massing = southTower.massing!;
  const at = (w: number) => gridPoint(massing.grid, 16.75 - 938, w + 358);
  const b = { id: "way/234871499", height: 14, footprint: [at(52), at(146), gridPoint(7.1, -977, 410)] };
  const spec = { id: b.id, massing, wall: southTower.wall!, floorHeight: 3.02, roof: "flat", trim: "stone" };
  const walk = buildingWalkSurfaces([b], new Map([[b.id, spec]]), () => 0);
  expect(walk(...at(77.99))).toBeCloseTo(walk(...at(78.01)), 2);
});

it("keeps a vehicle-width path from the west driveway through both basement turns", () => {
  const garage = southTower.massing!;
  const solids = [
    ...garage.volumes.filter(v => (v.y0 ?? 0) < 3.28 && v.eave > 1.24),
    ...garage.slabs!.filter(s => s.y0 !== undefined && s.y0 < 3.28 && s.y0 + s.h > 1.24),
  ];
  const path = [[6.45, 43], [6.45, 62.5], [-29, 62.5], [-29, 134], [6, 134]] as const;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = path[i - 1]!, [c, d] = path[i]!;
    const overlaps = solids.filter(({u, w}) =>
      u[0] + 938 < Math.max(a, c) + 1.55 && u[1] + 938 > Math.min(a, c) - 1.55 &&
      w[0] - 358 < Math.max(b, d) + 1.55 && w[1] - 358 > Math.min(b, d) - 1.55);
    expect(overlaps).toEqual([]);
  }
});

it("parks each South Tower car inside a distinct marked bay, facing the aisle", () => {
  const used = new Set<string>();
  for (const car of garageCars) {
    const [u, w] = toGrid(7.1, car.x, car.z);
    const bay = garageRuns.find(({across, start, center, bays}) => {
      const [s, t] = across ? [w - 358, u + 938] : [u + 938, w - 358];
      const index = (s - start) / stallWidth - 0.5;
      if (Math.abs(index - Math.round(index)) > 1e-6 || Math.round(index) < 0 || index >= bays * 3) return false;
      if (Math.abs(Math.abs(t - center) - halfAisle - stallDepth / 2) > 1e-6) return false;
      const [du, dw] = toGrid(7.1, Math.sin(car.yaw), Math.cos(car.yaw));
      return (across ? du : dw) * (center - t) > 0;
    });
    expect(bay).toBeDefined();
    used.add([u, w].join(","));
  }
  expect(used.size).toBe(15);
});

it("connects each Village stair entrance to the top floor with clear headroom over every tread", () => {
  for (const tower of [southTower, northTower]) {
    const north = tower === northTower;
    for (const east of [false, true]) {
      const c = east ? 132.2 : 56.6;
      const mid = north ? (east ? 20.475 : 20.825) : east ? 12.025 : 12.325;
      const floor = north ? 5.04 : 4.74;
      const slabs = tower.massing!.slabs!;
      let feet = east ? floor : north ? 1.16 : 1.25;
      const sample = (u: number, w: number) => {
        const stack = slabs.filter(s => s.y0 !== undefined && u - 938 >= s.u[0] && u - 938 <= s.u[1] &&
          w + 358 >= s.w[0] && w + 358 <= s.w[1]);
        const next = Math.max(...stack.map(s => s.y0! + s.h).filter(h => h <= feet + 0.21));
        if (Math.abs(next - feet) > 0.21) throw new Error(`Missing tread at ${u}, ${w} above ${feet}`);
        if (stack.some(s => s.y0! < next + 2 && s.y0! + s.h > next + 0.001))
          throw new Error(`Blocked stair at ${u}, ${w} above ${next}`);
        feet = next;
      };
      for (let level = east ? 0 : -1; level < 2; level++) {
        for (let i = 0; i <= 80; i++) sample(mid - 0.78, c + 5.15 - i * 0.05);
        for (let i = -7; i <= 7; i++) sample(mid + i / 10, c + 1.15);
        for (let i = 0; i <= 80; i++) sample(mid + 0.78, c + 1.15 + i * 0.05);
        for (let i = 7; i >= -7; i--) sample(mid + i / 10, c + 5.15);
        expect(feet).toBeCloseTo(floor + (level + 1) * 3.02, 3);
      }
    }
  }
});
