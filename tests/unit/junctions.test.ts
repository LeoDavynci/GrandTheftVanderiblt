import { describe, expect, it } from "vitest";
import { findJunctions, lightFor, stopLine } from "../../src/props/junctions";
import { offRoad, roadTest } from "../../src/props/roadSurface";

const roads = [
  { width: 16, points: [[0, -50], [0, 50]] as [number, number][] },
  { width: 16, points: [[-50, 0], [50, 0]] as [number, number][] },
];

describe("junctions", () => {
  const list = findJunctions(roads), j = list[0]!;
  it("finds a four way signal", () => {
    expect(list).toHaveLength(1);
    expect(j).toMatchObject({ x: 0, z: 0, signal: true });
    expect(j.arms).toHaveLength(4);
  });
  it("never shows green to both directions", () => {
    for (let t = 0; t < 60; t += 0.5) expect([lightFor(j, 0, t), lightFor(j, Math.PI / 2, t)]).toContain("red");
  });
  it("sees the stop line only when approaching", () => {
    expect(stopLine(list, { x: 4, z: -j.radius - 4, yaw: 0 }, 5)).toBe(j);
    expect(stopLine(list, { x: 4, z: j.radius + 4, yaw: 0 }, 5)).toBeNull();
  });
});

it("cuts a footpath where it crosses the road", () => {
  const on = roadTest(roads.slice(0, 1));
  const runs = offRoad([[-20, 10], [20, 10]], on);
  expect(runs).toHaveLength(2);
  expect(runs[0]!.at(-1)![0]).toBeCloseTo(-8, 0);
  expect(runs[1]![0]![0]).toBeCloseTo(8, 0);
});
