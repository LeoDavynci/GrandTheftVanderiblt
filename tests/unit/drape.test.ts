import { describe, expect, it } from "vitest";
import { drapeOnTerrain } from "../../src/world/drape";
import { terrainSurfaceAt } from "../../src/world/buildingFacadeGrade";

// A twisted hill: bilinear heights here differ from the terrain mesh's two flat triangles per cell.
const heightAt = (x: number, z: number): number => 0.2 * x * z;
const at = (x: number, z: number) => [x, heightAt(x, z) + 0.03, z];

describe("drapeOnTerrain", () => {
  const positions = [...at(0.3, 0.3), ...at(5.1, 0.7), ...at(1.2, 4.9)];
  const out = drapeOnTerrain(positions, [0, 1, 2], [1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1], heightAt, 0.001);
  it("never lets the drawn ground poke through", () => {
    for (let t = 0; t < out.indices.length; t += 3) {
      const v = [0, 1, 2].map((k) => out.positions.slice(out.indices[t + k]! * 3, out.indices[t + k]! * 3 + 3));
      const [x, y, z] = [0, 1, 2].map((a) => (v[0]![a]! + v[1]![a]! + v[2]![a]!) / 3);
      expect(y! - terrainSurfaceAt(heightAt, x!, z!)).toBeGreaterThan(0);
    }
  });
  it("leaves a triangle that is already on the ground alone", () => {
    const flat = drapeOnTerrain([0, 0.03, 0, 4, 0.03, 0, 0, 0.03, 4], [0, 1, 2], [], () => 0, 0.004);
    expect(flat.indices).toEqual([0, 1, 2]);
  });
  it("covers the same area, faces the same way and keeps a color per vertex", () => {
    const area = (p: readonly number[], i: readonly number[]) => i.reduce((s, _, t) => (t % 3 ? s : s + ((p[i[t + 1]! * 3]! - p[i[t]! * 3]!) * (p[i[t + 2]! * 3 + 2]! - p[i[t]! * 3 + 2]!) - (p[i[t + 1]! * 3 + 2]! - p[i[t]! * 3 + 2]!) * (p[i[t + 2]! * 3]! - p[i[t]! * 3]!)) / 2), 0);
    expect(area(out.positions, out.indices)).toBeCloseTo(area(positions, [0, 1, 2]), 4);
    expect(out.colors.length).toBe((out.positions.length / 3) * 4);
  });
});
