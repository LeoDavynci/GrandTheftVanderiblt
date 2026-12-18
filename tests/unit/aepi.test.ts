import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { GREEK_EAST } from "../../shared/offcampus/greek-east";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

const id = "way/544597235";
const fit = GREEK_EAST[id]!;
const massing = fit.massing!;
const at = (u: number, w: number) => gridPoint(massing.grid, u, w);
const building = {
  id,
  height: 8.15,
  footprint: [at(-346, 64), at(-319, 63), at(-320, 74)],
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

it("joins the sloped drive to the three front thresholds", () => {
  const doors = massing.doors!.filter((d) => d.u === -319.4);
  expect(doors).toHaveLength(3);
  for (const d of doors) expect(walk(...at(d.u + 0.1, d.w))).toBeCloseTo(d.y);
  expect(walk(...at(-316.12, 69))).toBeCloseTo(walk(...at(-316.14, 69)));
  expect(walk(...at(-310.01, 69))).toBeCloseTo(1.06);
});
it("connects the west steps to the landing and keeps the court level", () => {
  expect(walk(...at(-347.17, 67.7))).toBeCloseTo(1.24);
  expect(walk(...at(-347.17, 68.8))).toBeCloseTo(1.24);
  expect(walk(...at(-347.17, 66.1))).toBeCloseTo(0.39);
  for (const u of [-345.8, -336, -328])
    expect(walk(...at(u, 82.3))).toBeCloseTo(1.15);
});

it("keeps the end panels on the court and the long panel on the coping", () => {
  const court = massing.fences!.filter((f) =>
    f.points.every(([u, w]) => w > 77 && u >= -345.9),
  );
  expect(court).toHaveLength(4);
  const cap = massing.slabs!.find(
    (s) => s.tone === "limestone" && s.w[0] > 84,
  )!;
  for (const { points, y } of court) {
    const [[u, w], [endU, endW]] = points as [
      [number, number],
      [number, number],
    ];
    if (u === endU) {
      expect(y).toBeCloseTo(walk(...at(u, (w + endW) / 2)));
      if (u < -345)
        expect(Math.max(w, endW) <= 81.6 || Math.min(w, endW) >= 83.08).toBe(
          true,
        );
    } else {
      expect(w).toBe(endW);
      expect(w).toBeGreaterThan(cap.w[0]);
      expect(w).toBeLessThan(cap.w[1]);
      expect(y).toBeCloseTo(cap.y0! + cap.h);
    }
  }
});

it("keeps the open gate beside the approach to the court", () => {
  const leaf = massing.fences!.find((f) =>
    f.points.some(([u, w]) => u < -346 && w > 77),
  )!;
  expect(leaf.points[0]).toEqual([-345.9, 81.6]);
  expect(leaf.points[1]![1]).toBeLessThan(81.6);
  for (let u = -347.7; u < -345.8; u += 0.05)
    expect(walk(...at(u, 82.33))).toBeGreaterThan(0.98);
});
it("connects the service landing to the path", () => {
  for (const u of [-325.85, -324.51])
    expect(walk(...at(u, 75.59))).toBeCloseTo(1.2);
  expect(walk(...at(-322.77, 75.57))).toBeCloseTo(1.02);
});
