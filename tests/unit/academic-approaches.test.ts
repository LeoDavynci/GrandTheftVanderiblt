import { describe, expect, it } from "vitest";
import { CAMPUS_FITS_ACADEMIC } from "../../shared/campusFitsAcademic";
import { OLD_GYM_FIT } from "../../shared/fitOldGym";
import { gridPoint } from "../../shared/grid";
import { planBuildingEntrances, walkingDoor } from "../../src/world/buildingEntrances";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

describe("academic exterior approaches", () => {
  // World elevations sampled at walking height after path grading, not the raw LiDAR heights.
  it.each([
    ["way/544597163", 4.77, -393.05, 92.77, 6.24],
    ["way/544413713", 5.98, -306.31, 132.1, 6.47],
    ["way/544413713", 5.98, -306.30, 137.3, 6.47],
  ] as const)("keeps the Stevenson entry at %s above the graded walk (%s, %s, %s)", (id, base, u, w, y) => {
    const massing = CAMPUS_FITS_ACADEMIC[id]!;
    const doors = planBuildingEntrances({ id, massing }, base, [], () => y);
    const [x, z] = gridPoint(massing.grid, u, w);
    const door = walkingDoor(doors, { x, y, z });
    expect(door?.building).toBe(id);
    expect(Math.abs(door!.y - y)).toBeLessThan(0.2);
  });

  it.each([
    ["way/544597264", OLD_GYM_FIT, -137.32, -94.45],
    ["relation/7779786", CAMPUS_FITS_ACADEMIC["relation/7779786"]!, 202.25, 115.9],
  ] as const)("joins the new stair to the door on %s", (id, massing, u, w) => {
    const at = (a: number, b: number) => gridPoint(massing.grid, a, b);
    const building = { id, footprint: [at(u, w)], height: 10 };
    const spec = { id, wall: "brick_red", trim: "stone", roof: "flat", floorHeight: 3, massing };
    const surface = buildingWalkSurfaces([building], new Map([[id, spec]]), () => 0);
    const doors = planBuildingEntrances({ id, massing }, 0, [], () => 0);
    const [x, z] = at(u, w);
    const y = surface(x, z);
    const door = walkingDoor(doors, { x, y, z });
    expect(door?.building).toBe(id);
    expect(y).toBeCloseTo(door!.y);
  });
});
