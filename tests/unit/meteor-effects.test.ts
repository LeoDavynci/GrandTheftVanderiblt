import { buildingFragments } from "../../src/world/buildingFragments";
import { describe, expect, it } from "vitest";
import { approachShake, debrisHeight, scatter } from "../../src/systems/meteorEffects";

describe("meteor effects", () => {
  it("moves debris upward then stops it at the terrain", () => {
    expect(debrisHeight(2, 0, 10, 10, 1)).toBe(7);
    expect(debrisHeight(2, 1, 10, 10, 4)).toBe(1);
  });
});

it("cuts a tower-sized face into bounded pieces without losing surface area or texture mapping", () => {
  const pieces = buildingFragments({
    positions: [0, 0, 0, 32, 0, 0, 32, 64, 0, 0, 64, 0],
    normals: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    uvs: [0, 0, 1, 0, 1, 1, 0, 1],
    colors: [0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1],
    indices: [0, 1, 2, 0, 2, 3],
  }, 8);
  expect(pieces).toHaveLength(32);
  let area = 0;
  for (const piece of pieces) {
    const xs = [], ys = [];
    for (let i = 0; i < piece.positions.length / 3; i++) {
      const x = piece.positions[i * 3]!, y = piece.positions[i * 3 + 1]!;
      xs.push(x); ys.push(y);
      expect(piece.uvs.slice(i * 2, i * 2 + 2)).toEqual([x / 32, y / 64]);
      expect(piece.colors.slice(i * 4, i * 4 + 4)).toEqual([x / 32, y / 64, 0, 1]);
    }
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(8);
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThanOrEqual(8);
    for (let i = 0; i < piece.indices.length; i += 3) {
      const [a, b, c] = piece.indices.slice(i, i + 3) as [number, number, number];
      area += ((xs[b]! - xs[a]!) * (ys[c]! - ys[a]!) - (ys[b]! - ys[a]!) * (xs[c]! - xs[a]!)) / 2;
    }
  }
  expect(area).toBe(32 * 64);
});

it("keeps scatter outward while varying the elevation and all tumble axes", () => {
  const low = scatter(0, 10, 10, () => 0);
  const high = scatter(0, 10, 10, () => 1);
  expect(low.x).toBeGreaterThan(0);
  expect(high.x).toBeGreaterThan(0);
  expect(low.z).toBeLessThan(0);
  expect(high.z).toBeGreaterThan(0);
  expect(high.y).toBeGreaterThan(low.y);
  expect(low.spin).toEqual([-1, -1, -1]);
  expect(high.spin).toEqual([1, 1, 1]);
});

it("starts with a small tremor and builds toward impact, scaled by distance", () => {
  const high = approachShake(0, 1, 0.08, 0.74);
  const midway = approachShake(0.5, 1, 0.08, 0.74);
  expect(high).toBeGreaterThan(0);
  expect(midway).toBeGreaterThan(high);
  expect(approachShake(1, 1, 0.08, 0.74)).toBeGreaterThan(midway);
  expect(approachShake(1, 0, 0.08, 0.74)).toBe(0);
});
