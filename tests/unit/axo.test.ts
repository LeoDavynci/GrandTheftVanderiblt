import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { GREEK_NORTH } from "../../shared/offcampus/greek-north";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

const id = "way/544597243";
const fit = GREEK_NORTH[id]!;
const massing = fit.massing!;
const at = (u: number, w: number) => gridPoint(massing.grid, u, w);
const building = {
  id,
  height: 9.6,
  footprint: [at(-425.4, 91), at(-409, 91), at(-409, 105.8)],
};
const spec = {
  id,
  massing,
  wall: fit.wall!,
  floorHeight: 3.2,
  roof: "gable",
  trim: "white_column",
};
const walk = buildingWalkSurfaces([building], new Map([[id, spec]]), () => 0);

it("meets the doors on both sides of AXO at the finished terrace height", () => {
  expect(massing.doors).toHaveLength(4);
  for (const door of massing.doors!) {
    const outside = door.w + (door.flip ? -0.15 : 0.15);
    expect(walk(...at(door.u, outside))).toBeCloseTo(door.y);
  }
});
it("joins both courtyard approaches without a lip", () => {
  for (const w of [112.47, 112.49])
    expect(walk(...at(-412.02, w))).toBeCloseTo(0.39);
  for (const u of [-409.01, -408.99])
    expect(walk(...at(u, 106.95))).toBeCloseTo(0.39);
});
it("keeps the rear flight clear of the cross-campus sidewalk", () => {
  const flight = massing.stairs![0]!;
  expect(flight.w - flight.risers! * flight.tread!).toBeGreaterThanOrEqual(86);
  expect(walk(...at(flight.u, flight.w + 0.01))).toBeCloseTo(
    flight.y0! + flight.rise!,
  );
});
