import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { GREEK_EAST } from "../../shared/offcampus/greek-east";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

const id = "way/1052134888";
const fit = GREEK_EAST[id]!;
const mass = fit.massing!;
const at = (u: number, w: number) => gridPoint(mass.grid, u, w);
const walk = buildingWalkSurfaces(
  [
    {
      id,
      height: 11,
      footprint: [at(-347, 104), at(-329, 124), at(-344, 124)],
    },
  ],
  new Map([
    [
      id,
      {
        id,
        massing: mass,
        wall: fit.wall!,
        floorHeight: 3.8,
        roof: "hip",
        trim: "limestone",
      },
    ],
  ]),
  () => 0,
);
it("connects the street approach, porch and west gallery at the door sills", () => {
  const entry = mass.doors!.find((d) => d.axis === "w" && d.w === 124)!;
  for (let w = 124.05; w < 126.56; w += 0.1)
    expect(walk(...at(entry.u, w))).toBeCloseTo(entry.y);
  expect(walk(...at(entry.u, 126.57))).toBeCloseTo(entry.y);
  expect(walk(...at(entry.u, 129.39))).toBeCloseTo(0.84);
  for (let w = 111.6; w < 126.5; w += 0.1)
    expect(walk(...at(-343.15, w))).toBeCloseTo(entry.y);
});
it("keeps an open gallery below the west upper windows", () => {
  const gallery = mass.volumes.find(
    (v) => v.u[0] === -344.5 && v.w[1] === 121.6,
  )!;
  expect(gallery.y0! - walk(...at(-343, 116))).toBeGreaterThan(3);
  expect(mass.featureWindows!.filter((w) => w.round)).toHaveLength(3);
});
it("connects the rear door across the court to the west gate", () => {
  const rear = mass.doors!.find((d) => d.w === 103.4)!;
  for (let u = -345.2; u < -330; u += 0.2)
    expect(walk(...at(u, 102.44))).toBeCloseTo(rear.y);
  expect(walk(...at(-346.51, 102.44))).toBeLessThan(rear.y);
  expect(mass.doors!.find((d) => d.w === 111.4)?.axis).toBe("w");
});
