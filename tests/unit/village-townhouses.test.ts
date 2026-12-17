import { immersion, waterY } from "../../shared/villagePool";
import { avatarPose } from "../../src/player/avatarAnim";
import { CONFIG } from "../../src/core/config";
import { gridPoint } from "../../shared/grid";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";
import { expect, it } from "vitest";
import { townhouses } from "../../shared/villageTownhouses";

it("keeps a front walk, door and supported balcony for every townhouse", () => {
  for (const [id, count] of [
    [184, 8],
    [185, 4],
    [186, 5],
    [188, 10],
    [189, 4],
    [190, 3],
    [191, 3],
  ] as const) {
    const m = townhouses["way/544597" + id]!.massing!;
    expect(m.doors).toHaveLength(count);
    expect(m.walks).toHaveLength(count);
    const balconies = m.fences!.filter((f) => f.points.length === 4);
    expect(balconies).toHaveLength(count);
    m.doors!.forEach((door, i) => {
      const axis = door.axis === "u" ? 0 : 1;
      const face = axis === 0 ? door.u : door.w;
      const balcony = balconies[i]!;
      expect(balcony.points[0]![axis]).toBeCloseTo(face);
      expect(balcony.points[1]![axis] - face).toBeCloseTo(door.flip ? -1.35 : 1.35);
      expect(balcony.y).toBeCloseTo(door.y + 3.12);
    });
  }
});

it("connects both clubhouse approaches to the same floor above the pool", () => {
  const m = townhouses["way/544597192"]!.massing!;
  const water = m.slabs!.find((s) => s.tone === "villagePool")!;
  expect(m.doors).toHaveLength(2);
  m.doors!.forEach((door, i) => {
    const stair = m.stairs![i]!;
    expect(stair.y0! + stair.rise!).toBeCloseTo(door.y);
    expect(door.y).toBeGreaterThan(water.y0! + water.h);
  });
});

it("descends from the clubhouse landing after one tread without crossing the footpath", () => {
  const fit = townhouses["way/544597192"]!;
  const massing = fit.massing!;
  const at = (w: number) => gridPoint(massing.grid, 23.55 - 950, w + 560);
  const b = { id: "way/544597192", height: 8, footprint: [at(-21), at(-27), gridPoint(6.5, -933, 533)] };
  const spec = { id: b.id, massing, wall: fit.wall!, floorHeight: 3, roof: "gable", trim: "stone" };
  const walk = buildingWalkSurfaces([b], new Map([[b.id, spec]]), () => 0);
  for (const side of [-1, 1]) {
    const height = (d: number) => walk(...gridPoint(6.5, 23.55 + side * d - 950, 560 - 28.8));
    expect(height(2.5)).toBeCloseTo(2.56);
    expect(height(4.5)).toBeLessThan(height(3.5));
    expect(height(6.5)).toBeLessThan(height(4.5));
    expect(height(7.5)).toBeCloseTo(.15);
  }
  // From the parking lot each flight climbs to a flat turn outside the fence.
  for (const side of [-1, 1]) {
    const corner = side < 0 ? 13 : 34;
    const grade = (d: number, w: number) => walk(...gridPoint(6.5, corner + side * d - 950, 560 + w));
    let previous = grade(-6.4, -45.21);
    expect(previous).toBeLessThan(-2.7);
    for (let i = 1; i <= 74; i++) {
      const h = grade(i / 10 - 6.4, -45.21);
      expect(h - previous).toBeGreaterThanOrEqual(-1e-6);
      expect(h - previous).toBeLessThan(.19);
      previous = h;
    }
    expect(previous).toBeCloseTo(.15);
    for (let w = -45; w <= -28; w++) {
      expect(grade(1, w)).toBeGreaterThanOrEqual(.119);
      expect(grade(1, w)).toBeLessThanOrEqual(.151);
    }
  }
  expect(walk(...at(-19.3))).toBeCloseTo(2.56);
  expect(walk(...at(-19.1))).toBeLessThan(2.56);
  // Beyond the final riser the terrain takes over from the fitted walk.
  expect(walk(...at(-17.37))).toBe(-Infinity);
});

it("immerses only at the pool surface and eases upright at the coping", () => {
  const depth = (u: number, w: number, y = waterY) => {
    const [x, z] = gridPoint(6.5, u - 950, w + 560);
    return immersion(x, y, z);
  };
  expect(depth(23, -36)).toBe(1);
  expect(depth(23, -36, waterY + 1)).toBe(0);
  expect(depth(23, -31)).toBe(0);
  expect(depth(23, -31.72)).toBeCloseTo(.5);
  expect(depth(16, -36)).toBe(0);
});

it("alternates dog paddle strokes and flutter kicks while keeping the head level", () => {
  const stroke = (cycle: number) => avatarPose({ mode: "walk", swim: 1, speed: 1, grounded: true,
    vy: 0, slide: false, ride: null, phase: 0, time: cycle / CONFIG.swim.strokeHz, climbT: 0 });
  expect(stroke(.25).armL).toBeGreaterThan(stroke(.25).armR);
  expect(stroke(.75).armL).toBeCloseTo(stroke(.25).armR);
  expect(stroke(.125).kneeL).toBeLessThan(stroke(.125).kneeR);
  expect(stroke(.25).nod).toBeCloseTo(-stroke(.25).pitch);
});
