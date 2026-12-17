import { onKsigSteps } from "../../shared/offcampus/kappa-sigma";
import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { GREEK_EAST } from "../../shared/offcampus/greek-east";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

const id = "way/1052134889";
const fit = GREEK_EAST[id]!;
const massing = fit.massing!;
const at = (u: number, w: number) => gridPoint(massing.grid, u, w);
const building = {
  id,
  height: 10.38,
  footprint: [at(-323, 104), at(-307, 96), at(-312, 126)],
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
it("joins each of the seven steps to the recessed entrance without a lip", () => {
  const entry = massing.doors!.find((d) => d.axis === "u" && !d.flip)!;
  for (let i = 0; i < 7; i++)
    expect(walk(...at(-302.48 - i * 0.31, entry.w))).toBeCloseTo(
      0.55 + (i + 1) * 0.18,
    );
  for (let u = -304.65; u > entry.u; u -= 0.1)
    expect(walk(...at(u, entry.w))).toBeCloseTo(entry.y);
});
it("leaves the arcade open below the white gable", () => {
  const upper = massing.volumes.find((v) => v.solidWall === "white")!;
  expect(upper.y0! - walk(...at(-307, 118.4))).toBeGreaterThan(2.5);
  expect(
    massing.volumes.some(
      (v) => v.u[1] > -307 && v.w[0] < 118.4 && v.w[1] > 118.4 && !v.y0,
    ),
  ).toBe(false);
});
it("leads up the west walk onto the balcony without crossing a rail", () => {
  for (const u of [-326.55, -326, -325.45]) {
    let previous = 1.49;
    for (let i = 0; i <= 115; i++) {
      const w = 104.75 - i * 0.05;
      const height = walk(...at(u, w));
      expect(height).toBeGreaterThanOrEqual(previous - 1e-6);
      expect(height - previous).toBeLessThan(0.005);
      previous = height;
    }
    expect(previous).toBeCloseTo(1.8);
    for (const { points } of massing.fences!) {
      for (let i = 1; i < points.length; i++) {
        const [x, z] = points[i - 1]!, [endX, endZ] = points[i]!;
        if (Math.max(z, endZ) >= 99)
          expect((x - u) * (endX - u)).toBeGreaterThan(0);
      }
    }
  }
  for (let u = -326; u < -319.4; u += 0.05)
    expect(walk(...at(u, 99.9))).toBeCloseTo(1.8);
  expect(walk(...at(-327, 99))).toBeCloseTo(1.41);
  expect(walk(...at(-326, 95))).toBeLessThan(1);
});
it("aligns the round window with the angled bay above the entry", () => {
  const porch = massing.volumes.find((v) => v.solidWall === "white" && v.outline)!;
  const [a, b] = porch.outline!.slice(1, 3);
  const light = massing.featureWindows!.find((w) => w.round && w.clearGlass)!;
  const angle = Math.atan2(a![0] - b![0], b![1] - a![1]);
  expect(light.turn).toBeCloseTo((angle * 180) / Math.PI);
  expect(light.u).toBeCloseTo((a![0] + b![0]) / 2, 1);
  expect(light.w).toBeCloseTo((a![1] + b![1]) / 2, 1);
});
it("joins the rear door and both railing runs to the raised balcony", () => {
  const door = massing.doors!.find((d) => d.flip && d.axis === "w")!;

  expect(door.y).toBeCloseTo(1.8);
  for (const rail of massing.fences!) expect(rail.y).toBe(door.y);
  for (const u of [-323.35, door.u, -315.2])
    for (const w of [95.89, 98, door.w - 0.05])
      expect(walk(...at(u, w))).toBeCloseTo(door.y);
});
it("places the fire door on the short return facing the west walk", () => {
  const sign = massing.signs!.find((s) => s.text === "FIRE\nSPRINKLER\nROOM")!;
  const door = massing.doors!.find((d) => d.u === sign.u)!;
  const wing = massing.volumes.find((v) => v.u[0] === -323.45)!;
  expect(door.axis).toBe("w");
  expect(door.flip).toBe(false);
  expect(door.w).toBe(wing.w[1]);
  expect(sign.w).toBeGreaterThan(door.w);
  for (let u = -325.2; u < door.u; u += 0.1)
    expect(walk(...at(u, 120.4))).toBeCloseTo(door.y);
  for (let w = door.w + 0.02; w <= 120.4; w += 0.1)
    expect(walk(...at(door.u, w))).toBeCloseTo(door.y);
});
it("sets the porch gable diagonally against the glazed tower", () => {
  const gable = massing.volumes.find(v => v.solidWall === "white" && v.roof === "gable")!;
  const tower = massing.volumes.find(v => v.roof === "flat" && v.eave > 8)!;
  const glass = massing.slabs!.find(s => s.tone === "towerGlassPale" && s.y0! > 8)!;
  expect(gable.turn).toBe(45);
  expect(glass.y0).toBeCloseTo(tower.eave + 0.06);
  for (const axis of ["u", "w"] as const) {
    expect(glass[axis][0]).toBeCloseTo(tower[axis][0], 1);
    expect(glass[axis][1]).toBeCloseTo(tower[axis][1], 1);
  }
  const porch = massing.volumes.find(v => v.solidWall === "white" && v.outline)!;
  expect(porch.outline!.at(-1)![0]).toBeCloseTo(tower.u[1]);
  expect(tower.w[1]).toBeGreaterThan(porch.w[1]);
});
it("keeps the enlarged deck level and the route to the door clear of party furniture", () => {
  const door = massing.doors!.find((d) => d.flip && d.axis === "w")!;
  for (const u of [-323.2, door.u, -315.4])
    for (const w of [93.55, 94.6, 95.65])
      expect(walk(...at(u, w))).toBeCloseTo(door.y);

  for (const slab of massing.slabs!) {
    if (slab.y0! >= door.y + 2 || slab.y0! + slab.h <= door.y) continue;
    const across = slab.u[1] > -326.5 && slab.u[0] < door.u + 0.5;
    const approach = slab.w[1] > 99.35 && slab.w[0] < 100.45;
    expect(across && approach).toBe(false);
  }
});

it("steps up from Vanderbilt Place through the parapet without a sidewalk bench", () => {
  for (const u of [-314.85, -313.95, -313.05]) {
    expect(onKsigSteps(...at(u, 128.85))).toBe(true);
    for (const [i, w] of [129.03, 128.68, 128.28].entries())
      expect(walk(...at(u, w))).toBeCloseTo(1.28 + (i + 1) * 0.53 / 3);
    expect(walk(...at(u, 127.93))).toBeCloseTo(1.81);
  }
  expect(onKsigSteps(...at(-317, 129))).toBe(false);
});

it("keeps the raised lawn outside the basketball court behind 2402", () => {
  for (const u of [-342, -337, -330])
    expect(walk(...at(u, 100))).toBeLessThan(0.81);
});
