import { waveSection } from "../../shared/waveRoof";
import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { GREEK_EAST } from "../../shared/offcampus/greek-east";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

const id = "way/544597238";
const fit = GREEK_EAST[id]!;
const mass = fit.massing!;
const at = (u: number, w: number) => gridPoint(mass.grid, u, w);
const walk = buildingWalkSurfaces(
  [
    {
      id,
      height: 6.3,
      footprint: [at(-382, 80), at(-360, 80), at(-360, 101)],
    },
  ],
  new Map([
    [
      id,
      {
        id,
        massing: mass,
        wall: fit.wall!,
        floorHeight: 3.44,
        roof: "flat",
        trim: "limestone",
      },
    ],
  ]),
  () => 0,
);
const roof = mass.waveRoof!;
it("curves up and recedes at the centre of each canopy", () => {
  const centre = waveSection(roof, 0);
  const edge = waveSection(roof, roof.canopyHalfWidth);
  expect(centre.y).toBeCloseTo(roof.shoulder + roof.rise);
  expect(centre.depth).toBeLessThan(edge.depth);
  expect(edge.y).toBeCloseTo(roof.shoulder);
  expect(waveSection(roof, -roof.halfWidth)).toEqual(edge);
});
it("joins both patios to the door sills and slopes up from the lawn", () => {
  expect(mass.doors).toHaveLength(3);
  const lawn = mass.doors!.filter(d => d.flip);
  expect(lawn.map(d => d.u)).toEqual([roof.u - 6.5, roof.u + 6.5]);
  const sign = mass.signs!.find(s => s.flip)!;
  for (const door of lawn)
    expect(Math.abs(door.u - sign.u)).toBeGreaterThan((door.width! + sign.width) / 2);
  for (const d of mass.doors!) {
    const side = Math.sign(d.w - roof.w);
    for (let i = 0.2; i <= 3.9; i += 0.1)
      expect(walk(...at(d.u, d.w + side * i))).toBeCloseTo(d.y);
  }
  for (let w = 68; w < 76.63; w += 0.25)
    expect(walk(...at(roof.u - 2, w))).toBeCloseTo(
      -0.55 + (2.01 * (w - 64)) / 12.63,
    );
});
