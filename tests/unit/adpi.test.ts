import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { GREEK_NORTH } from "../../shared/offcampus/greek-north";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

const id = "way/544597241";
const fit = GREEK_NORTH[id]!;
const massing = fit.massing!;
const at = (u: number, w: number) => gridPoint(massing.grid, u, w);
const building = {
  id,
  height: 9.6,
  footprint: [at(-403, 91), at(-386, 89), at(-386, 110)],
};
const spec = {
  id,
  massing,
  wall: fit.wall!,
  floorHeight: 3.2,
  roof: "hip",
  trim: "white_column",
};
const walk = buildingWalkSurfaces([building], new Map([[id, spec]]), () => 0);

it("keeps the street entrance recessed and all four thresholds level with their landings", () => {
  expect(massing.doors).toHaveLength(4);
  for (const d of massing.doors!) {
    const delta = d.flip ? -0.15 : 0.15;
    expect(
      walk(
        ...at(
          d.u + (d.axis === "u" ? delta : 0),
          d.w + (d.axis === "w" ? delta : 0),
        ),
      ),
    ).toBeCloseTo(d.y);
  }
  const front = massing.doors!.find((d) => d.axis === "w" && !d.flip)!;
  expect(front.w).toBeLessThan(
    Math.max(...massing.volumes.map((v) => v.w[1])) - 5,
  );
  expect(walk(...at(front.u, 105.38))).toBeCloseTo(front.y);
});
it("connects the west walk to both rear doors without a step", () => {
  const patio = massing.doors!.filter((d) => d.flip);
  expect(patio).toHaveLength(2);
  for (let u = -407.68; u < -403.05; u += 0.1)
    expect(walk(...at(u, 89.61))).toBeCloseTo(
      0.16 + (0.86 * (u + 407.68)) / 4.63,
    );
  for (let u = -403.05; u < -391; u += 0.1)
    expect(walk(...at(u, 87.81))).toBeCloseTo(patio[0]!.y);
  expect(walk(...at(-403.04, 89.61))).toBeCloseTo(patio[0]!.y);
});
