import { expect, it } from "vitest";
import { pavementMesh } from "../../src/world/pavementMesh";
import { TerrainHeights, VERTS } from "../../src/world/terrainMath";
import type { Pt } from "../../src/world/pathsGeometry";

it("keeps every pavement triangle above steep terrain, including across its grid diagonals", () => {
  const heights = new TerrainHeights();
  const grid = new Float32Array(VERTS * VERTS);
  grid[1] = 4;
  grid[VERTS] = 3;
  grid[VERTS + 1] = -2;
  grid[2 * VERTS + 2] = 5;
  heights.set(0, 0, grid);
  const outline: Pt[] = [[0.2, 0.3], [4.8, 1.1], [4.2, 3.8], [0.3, 4.2]];
  const lift = 0.02;
  const { positions, indices } = pavementMesh([outline], lift, (x, z) => heights.meshHeightAt(x, z));
  expect(indices.length).toBeGreaterThan(6);
  let area = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map(id => positions.slice(id * 3, id * 3 + 3));
    const [ax, ay, az] = a!, [bx, by, bz] = b!, [cx, cy, cz] = c!;
    area += Math.abs((bx! - ax!) * (cz! - az!) - (bz! - az!) * (cx! - ax!)) / 2;
    expect((ay! + by! + cy!) / 3).toBeCloseTo(
      heights.meshHeightAt((ax! + bx! + cx!) / 3, (az! + bz! + cz!) / 3) + lift, 8,
    );
  }
  expect(area).toBeCloseTo(14.075);
});
