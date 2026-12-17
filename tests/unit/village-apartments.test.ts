import { expect, it } from "vitest";
import { northTower, southTower } from "../../shared/villageApartments";
import { gridPoint } from "../../shared/grid";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

it("keeps the garden route between both pairs of stair towers", () => {
  for (const tower of [northTower, southTower]) {
    const mass = tower.massing!;
    for (const v of mass.volumes) {
      expect(v.u[1] <= 15.5 - 938 || v.u[0] >= 17.9 - 938).toBe(true);
    }
    expect(mass.doors?.map(d => d.w - 358)).toEqual([60.65, 136.45].map(w => (w + 358) - 358));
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
