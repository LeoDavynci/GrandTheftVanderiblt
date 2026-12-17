import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { GREEK_MID } from "../../shared/offcampus/greek-mid";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

const id = "way/856050858";
const fit = GREEK_MID[id]!;
const massing = fit.massing!;
const at = (u: number, w: number) => gridPoint(massing.grid, u, w);

it("connects the promenade steps and both recessed portals to their thresholds", () => {
  const building = {
    id,
    height: 14.5,
    footprint: [at(-376, 16), at(-361, 16), at(-361, 38)],
  };
  const spec = {
    id,
    massing,
    wall: fit.wall!,
    floorHeight: 3.9,
    roof: "hip",
    trim: "stone",
  };
  const walk = buildingWalkSurfaces([building], new Map([[id, spec]]), () => 0);
  expect(massing.hoods).toHaveLength(2);
  for (const hood of massing.hoods!) {
    const door = massing.doors!.find(
      (d) => d.axis === hood.axis && d.flip === hood.flip,
    )!;
    expect(door.width).toBeLessThan(hood.opening!.width);
    expect(walk(...at(hood.u, hood.w))).toBeCloseTo(door.y);
    expect(walk(...at(door.u, door.w))).toBeCloseTo(door.y);
  }
  expect(walk(...at(-364.12, 12.12))).toBeCloseTo(0.62);
  expect(walk(...at(-363.11, 12.12))).toBeCloseTo(0.08);
});

it("matches the eight garden inscriptions to both chapter lists", () => {
  const inscriptions = massing.signs!.filter(
    (s) => s.bg === "transparent" && s.text !== "200E",
  );
  const garden = inscriptions.filter((s) => s.y0 < 2).map((s) => s.text);
  expect(new Set(garden).size).toBe(8);
  for (const axis of ["u", "w"]) {
    expect(
      inscriptions
        .filter((s) => s.y0 > 4 && s.axis === axis)
        .map((s) => s.text),
    ).toEqual(garden);
  }
});
