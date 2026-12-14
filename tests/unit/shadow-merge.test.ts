import { describe, expect, it } from "vitest";
import { emptyMesh } from "../../src/world/buildingGeometry";
import { appendBuildingGeometry, appendBuildingShadow, mergeShadowData, type BuildingJson, type SpecJson } from "../../src/world/buildings";

describe("building shadow proxy", () => {
  it("offsets each part's indices past the earlier vertices", () => {
    const tri = { positions: [0, 0, 0, 1, 0, 0, 0, 1, 0], normals: [0, 0, 1, 0, 0, 1, 0, 0, 1], indices: [0, 1, 2] };
    const out = mergeShadowData([tri, tri]);
    expect(out.indices).toEqual([0, 1, 2, 3, 4, 5]);
    expect(out.positions).toHaveLength(18);
    expect(out.normals).toHaveLength(18);
  });
  it("builds a simpler shadow hull than the full visible building mesh", () => {
    const b: BuildingJson = { id: "s", footprint: [[0, 0], [30, 0], [30, 20], [0, 20]], height: 12 };
    const spec: SpecJson = {
      id: "s", wall: "brick_red", trim: "stone", roof: "hip", floorHeight: 3, parts: ["P11"],
      massing: { grid: 90, volumes: [{ u: [0, 30], w: [-20, 0], eave: 12, roof: "hip", seamedHip: true }] },
    };
    const walls = emptyMesh(), roofs = emptyMesh(), shadow = emptyMesh();
    appendBuildingGeometry(walls, roofs, b, spec, () => 0);
    appendBuildingShadow(shadow, b, spec, () => 0);
    expect(shadow.indices.length).toBeGreaterThan(0);
    expect(shadow.indices.length).toBeLessThan(walls.indices.length + roofs.indices.length);
  });
});
