import { describe, expect, it } from "vitest";
import { checkInterior } from "../../shared/interiorChecks";
import { layoutInterior, type InteriorPlan, type PlanWall } from "../../shared/interiorPlan";
import { CONFIG } from "../../src/core/config";
import { PLAN_DIMS } from "../../src/world/planInterior";
import { readyFloor, type ReadyPlan } from "../../tools/ready/planFloor";

// A 10 x 6 m flat: a corridor along the bottom, a lounge and a bedroom above it. The drawing leaves a gap at
// the lounge door and draws the wall straight through the bedroom door.
const PLAN: ReadyPlan = {
  metersPerSheetUnit: 2,
  walls: [
    [0, 0, 10, 0, 0.3, 1], [0, 6, 10, 6, 0.3, 1], [0, 0, 0, 6, 0.3, 1], [10, 0, 10, 6, 0.3, 1],
    [0, 2, 2, 2, 0.1, 1], [2.9, 2, 10, 2, 0.1, 1], [5, 2, 5, 6, 0.1, 1], [6, 3, 7, 4, 0.1, 0],
  ],
  doorLines: [["h", 2, 2, 2.9], ["h", 2.02, 7, 7.9], ["h", 4, 20, 21]],
  windows: [{ axis: "x", at: 6, a: 1, b: 3 }, { axis: "d" }],
  rooms: [
    { id: "100", use: "940", inside: [5, 1] }, { id: "101", use: "910", inside: [7.5, 4] },
    { id: "102", use: "650", inside: [2.5, 4] }, { id: "S1", use: "W07", inside: [9, 1] },
  ],
  hallDoors: [{ code: "101", kind: "room", at: [7.45, 2] }, { code: "102", kind: "room", at: [2.45, 2] }],
  communityRooms: [{ code: "102" }],
};

const C = CONFIG.planInterior.check;
const check = (walls: PlanWall[], floor: ReturnType<typeof readyFloor>): string[] => {
  const plan: InteriorPlan = {
    slug: "ready", buildingId: "test/ready", grid: 0, elevation: 1600, storey: 4,
    frame: { px: [0, 340], uw: [0, 0], pxPerM: 20, top: "+u" },
    // The converter cannot know which door leads outside, so the plan file says so.
    floors: [{ id: "1", y: 0, slabs: floor.slabs, rooms: floor.rooms, walls }],
  };
  return checkInterior(layoutInterior(plan, PLAN_DIMS), {
    radius: CONFIG.student.radius, height: CONFIG.student.height, step: C.stepHeight, cell: C.cell,
    maxSlopeDeg: C.maxSlopeDeg, minStorey: C.minStorey, maxDoorGap: C.maxDoorGap,
  });
};
const withExit = (walls: PlanWall[]): PlanWall[] => walls.map((w) => (w.dir === "y" && w.at === 0 ? { ...w, openings: [{ kind: "exit", a: 310, b: 330 }] } : w));
const kinds = (walls: PlanWall[]): string[] => walls.flatMap((w) => (w.openings ?? []).map((o) => o.kind)).sort();

describe("floor plan data to plan walls", () => {
  it("cuts doors and windows and passes the shared checks", () => {
    const floor = readyFloor(PLAN);
    expect(kinds(floor.walls)).toEqual(["door", "door", "window"]);
    // The two pieces beside the lounge door became one wall, so the door has a header over it.
    expect(floor.walls.filter((w) => w.dir === "x" && w.at === 300)).toHaveLength(1);
    expect(floor.rooms.map((r) => r.name)).toEqual(["100", "101", "102"]);
    expect(floor.skipped).toEqual({ angledWalls: 1, angledWindows: 1, looseDoors: 1, looseWindows: 0 });
    expect(check(withExit(floor.walls), floor)).toEqual([]);
  });

  it("keeps bedroom doors shut for a hallway only interior", () => {
    const floor = readyFloor(PLAN, true);
    expect(kinds(floor.walls)).toEqual(["door", "shut", "window"]);
    expect(floor.rooms.map((r) => r.name)).toEqual(["100", "102"]);
    expect(check(withExit(floor.walls), floor)).toEqual([]);
    const sealed = { ...floor, rooms: [{ name: "101", at: readyFloor(PLAN).rooms[1]!.at }] };
    expect(check(withExit(floor.walls), sealed)).toContainEqual(expect.stringContaining("cannot be reached"));
  });
});
