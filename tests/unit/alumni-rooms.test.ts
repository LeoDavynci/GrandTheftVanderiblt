import { describe, expect, it } from "vitest";
import { ALUMNI_INTERIOR_PLAN as PLAN } from "../../shared/alumniInteriorPlan";
import { ALUMNI_ROOMS } from "../../shared/alumniRooms";
import { floorWalls } from "../../src/world/alumniFloors";

describe("Alumni Hall room list", () => {
  it("lists each room once", () => {
    expect(new Set(ALUMNI_ROOMS.map((r) => r.number)).size).toBe(ALUMNI_ROOMS.length);
  });

  it("puts every room's point clear of the walls on its floor", () => {
    const bad = ALUMNI_ROOMS.filter((r) => (r.floor === "1" ? PLAN.walls : floorWalls(r.floor))
      .some((b) => r.u > b.u[0] && r.u < b.u[1] && r.w > b.w[0] && r.w < b.w[1]));
    expect(bad.map((r) => r.number)).toEqual([]);
  });

  it("agrees with the level 1 zones", () => {
    for (const [number, id] of [["100", "lounge"], ["101", "hallWest"], ["103", "bistro"], ["108", "hallEast"], ["117", "grad"]]) {
      const room = ALUMNI_ROOMS.find((r) => r.number === number)!, zone = PLAN.zones.find((z) => z.id === id)!;
      expect(room.u > zone.u[0] && room.u < zone.u[1] && room.w > zone.w[0] && room.w < zone.w[1], number).toBe(true);
    }
  });
});
