import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { GREEK_NORTH } from "../../shared/offcampus/greek-north";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

const id = "way/544597244";
const fit = GREEK_NORTH[id]!;
const massing = fit.massing!;
const at = (u: number, w: number) => gridPoint(massing.grid, u, w);
const building = {
  id,
  height: 9.6,
  footprint: [at(-449.2, 96.3), at(-430.3, 96.3), at(-430.3, 112.7)],
};
const spec = {
  id,
  massing,
  wall: fit.wall!,
  floorHeight: 3.2,
  roof: "flat",
  trim: "white_column",
};
const walk = buildingWalkSurfaces([building], new Map([[id, spec]]), () => 0);

it("meets both Chi Omega thresholds on the hillside", () => {
  expect(massing.doors).toHaveLength(2);
  for (const d of massing.doors!)
    expect(walk(...at(d.u, d.w + (d.flip ? -0.12 : 0.12)))).toBeCloseTo(d.y);
});
it("connects the porch to the sidewalk across both flights without a gap", () => {
  let prev = walk(...at(-439.6, 114));
  for (let w = 114.01; w < 126.04; w += 0.025) {
    const y = walk(...at(-439.6, w));
    expect(y).toBeLessThanOrEqual(prev + 0.001);
    expect(prev - y).toBeLessThan(0.18);
    prev = y;
  }
  expect(prev).toBeCloseTo(1.7);
});
