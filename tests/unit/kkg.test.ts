import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { GREEK_WEST } from "../../shared/offcampus/greek-west";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";
const id = "way/544597217";
const fit = GREEK_WEST[id]!;
const massing = fit.massing!;
const at = (u: number, w: number) => gridPoint(massing.grid, u, w);
const spec = {
  id,
  massing,
  wall: fit.wall!,
  floorHeight: 3.1,
  roof: "gable",
  trim: "white_column",
};
const building = {
  id,
  height: 8.66,
  footprint: [at(-457, -29), at(-436, -29), at(-436, -13)],
};
const walk = buildingWalkSurfaces([building], new Map([[id, spec]]), () => 0);
it("connects the front approach to the recessed threshold", () => {
  const entry = massing.doors!.find((d) => !d.flip)!;
  expect(walk(...at(entry.u, entry.w + 0.25))).toBeCloseTo(entry.y);
  expect(walk(...at(-437.94, -9.97))).toBeCloseTo(entry.y);
  expect(walk(...at(-437.94, -9.95))).toBeCloseTo(entry.y);
  expect(walk(...at(-437.94, -3.23))).toBeCloseTo(1.52);
});
it("keeps a level foot landing and seventeen equal rises to the garden stair door", () => {
  const upper = massing.doors!.find((d) => d.y > 3)!;
  for (let w = -31; w < -28; w += 0.1)
    expect(walk(...at(-455.5, w))).toBeCloseTo(0.15);
  for (let i = 0; i < 17; i++)
    expect(walk(...at(-454.73 + i * 0.27, -28.46))).toBeCloseTo(
      0.15 + 0.18 * (i + 1),
    );
  for (let w = -28.46; w < upper.w; w += 0.05)
    expect(walk(...at(upper.u, w))).toBeCloseTo(upper.y);
});
