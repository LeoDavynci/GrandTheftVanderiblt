import { describe, expect, it } from "vitest";
import { emptyMesh } from "../../src/world/buildingGeometry";
import { addGableDormers } from "../../src/world/buildingCollegiate";
import { addBelfryCrown, addBelfryShaft } from "../../src/world/buildingBelfry";
import earcut from "earcut";
import { addGroundPavement } from "../../src/world/buildingPaving";
import { appendBuildingGeometry, type BuildingJson, type SpecJson } from "../../src/world/buildings";
import { addBox } from "../../src/world/buildingParts";

describe("fitted building details", () => {
  it.each([-1, 1] as const)("keeps exactly the outward side %s of a rotated facade panel", (side) => {
    const box = emptyMesh(), panel = emptyMesh();
    const bounds = [1, 3, -2, 0.04, 2, 1.5, 0.14, [0.5, 0.5, 0.5, 1]] as const;
    addBox(box, ...bounds);
    addBox(panel, ...bounds, side);
    const face = side === 1 ? 4 : 5;
    expect(panel.positions).toEqual(box.positions.slice(face * 12, (face + 1) * 12));
    expect(panel.normals).toEqual(box.normals.slice(face * 12, (face + 1) * 12));
    expect(panel.indices).toEqual(box.indices.slice(face * 6, (face + 1) * 6).map((i) => i - face * 4));
  });

  it("leaves paired openings below the tower roof and in the parapet", () => {
    const mesh = emptyMesh();
    addBelfryCrown(mesh, [[-2, -2], [2, -2], [2, 2], [-2, 2]], 10, 15, earcut);
    const coversSouth = (x: number, y: number): boolean => {
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const triangle = mesh.indices.slice(i, i + 3).map((vertex) => mesh.positions.slice(vertex * 3, vertex * 3 + 3));
        if (!triangle.every((p) => p[2] === -2)) continue;
        const signs = triangle.map(([ax, ay], j) => {
          const [bx, by] = triangle[(j + 1) % 3]!;
          return (bx! - ax!) * (y - ay!) - (by! - ay!) * (x - ax!);
        });
        if (signs.every((s) => s > 0) || signs.every((s) => s < 0)) return true;
      }
      return false;
    };
    expect(coversSouth(-0.91, 12.2)).toBe(false);
    expect(coversSouth(1.13, 12.2)).toBe(false);
    expect(coversSouth(0.04, 12.2)).toBe(true);
    expect(coversSouth(-0.91, 14.42)).toBe(false);
    expect(coversSouth(1.13, 14.93)).toBe(true);
  });

  it("closes the sloping collar at the narrower crown footprint", () => {
    const mesh = emptyMesh();
    addBelfryShaft(mesh, [[-2, -2], [2, -2], [2, 2], [-2, 2]],
      [[-1.68, -1.68], [1.68, -1.68], [1.68, 1.68], [-1.68, 1.68]], 0, 0, 27.4, earcut);
    const topXs = mesh.positions.filter((_, i) => i % 3 === 0 && mesh.positions[i + 1] === 27.4);
    expect(topXs).toContain(-1.68);
    expect(topXs).toContain(1.68);
    expect(Math.max(...topXs.map(Math.abs))).toBeLessThan(1.85);
  });

  it("anchors dormer windows on both sides of the roof ridge", () => {
    const mesh = emptyMesh();
    addGableDormers(mesh, { cx: 0, cz: 0, ax: 1, az: 0, half: 9, halfAcross: 5, rectangularity: 1 }, 12, 5, 3, [0.4, 0.4, 0.4, 1]);
    const h = mesh.positions.filter((_, i) => i % 3 === 1);
    const z = mesh.positions.filter((_, i) => i % 3 === 2);
    expect(Math.min(...h)).toBeGreaterThan(12);
    expect(Math.max(...h)).toBeLessThan(17);
    expect(z.some((p) => p > 2)).toBe(true);
    expect(z.some((p) => p < -2)).toBe(true);
  });

  it("retains a configured portico on a LiDAR fit", () => {
    const building: BuildingJson = {
      id: "test",
      footprint: [[0, 0], [20, 0], [20, 12], [0, 12]],
      height: 10,
    };
    const spec: SpecJson = {
      id: building.id, wall: "brick_red", trim: "stone", roof: "flat", floorHeight: 4,
      lidarMassing: true,
      massing: { grid: 90, volumes: [{ u: [0, 20], w: [-12, 0], eave: 10, roof: "flat" }] },
    };
    const plain = emptyMesh(), withPortico = emptyMesh();
    appendBuildingGeometry(emptyMesh(), plain, building, spec, () => 0);
    appendBuildingGeometry(emptyMesh(), withPortico, building, { ...spec, parts: ["P11"] }, () => 0);
    expect(withPortico.indices.length).toBeGreaterThan(plain.indices.length);
  });

  it("keeps a courtyard open beneath a fitted upper wing", () => {
    const building: BuildingJson = {
      id: "test",
      footprint: [[0, 0], [20, 0], [20, 12], [0, 12]],
      holes: [[[6, 4], [6, 8], [14, 8], [14, 4]]],
      height: 10,
    };
    const spec: SpecJson = {
      id: building.id, wall: "brick_red", trim: "stone", roof: "flat", floorHeight: 4,
      massing: { grid: 90, shellHeight: 8, volumes: [{ u: [1, 5], w: [-10, -1], y0: 8, eave: 13, roof: "flat" }] },
    };
    const roofs = emptyMesh();
    appendBuildingGeometry(emptyMesh(), roofs, building, spec, () => 0);

    const heights = roofs.positions.filter((_, i) => i % 3 === 1);
    expect(Math.max(...heights)).toBe(13);
    let shellArea = 0, undersideArea = 0;
    for (let i = 0; i < roofs.indices.length; i += 3) {
      const a = roofs.indices[i]! * 3, b = roofs.indices[i + 1]! * 3, c = roofs.indices[i + 2]! * 3;
      const p = roofs.positions;
      if (p[a + 1] !== 8 || p[b + 1] !== 8 || p[c + 1] !== 8) continue;
      const area = Math.abs((p[b]! - p[a]!) * (p[c + 2]! - p[a + 2]!) - (p[c]! - p[a]!) * (p[b + 2]! - p[a + 2]!)) / 2;
      if (roofs.normals[a + 1] === 1) shellArea += area;
      if (roofs.normals[a + 1] === -1) undersideArea += area;
    }
    expect(shellArea).toBeCloseTo(20 * 12 - 8 * 4);
    expect(undersideArea).toBeCloseTo(4 * 9);
  });

  it.each([{ slopeU: 2 }, { slopeW: 2 }])("joins solid walls to a rising roof with %j", (slope) => {
    const building: BuildingJson = { id: "arena", footprint: [[0, 0], [10, 0], [10, 5], [0, 5]], height: 9 };
    const spec: SpecJson = {
      id: building.id, wall: "brick_red", trim: "stone", roof: "flat", floorHeight: 4,
      massing: {
        grid: 90,
        volumes: [{ u: [0, 10], w: [-5, 0], eave: 9, ...slope, roof: "flat", solidWall: "brick" }],
      },
    };
    const walls = emptyMesh(), roofs = emptyMesh();
    appendBuildingGeometry(walls, roofs, building, spec, () => 0);
    expect(walls.positions).toHaveLength(0);
    expect(roofs.colors.length).toBe(roofs.positions.length / 3 * 4);
    const arenaShell = roofs.positions.filter((height, i) => i % 3 === 1 && height >= 9);
    const wallTops = roofs.positions.filter((height, i) => i % 3 === 1 && roofs.normals[i] === 0 && height >= 9);
    const roofHeights = roofs.positions.filter((height, i) => i % 3 === 1 && roofs.normals[i]! > 0 && height >= 9);
    expect(arenaShell).toHaveLength(12);
    expect(wallTops).toHaveLength(8);
    expect(roofHeights).toHaveLength(4);
    expect(Math.min(...wallTops)).toBeCloseTo(9);
    expect(Math.max(...wallTops)).toBeCloseTo(11);
    expect(Math.min(...roofHeights)).toBeCloseTo(9);
    expect(Math.max(...roofHeights)).toBeCloseTo(11);
  });

  it("builds a walkable ramp that meets its two fitted landings", () => {
    const building: BuildingJson = { id: "ramp", footprint: [[0, 0], [10, 0], [10, 5], [0, 5]], height: 9 };
    const spec: SpecJson = {
      id: building.id, wall: "brick_red", trim: "stone", roof: "flat", floorHeight: 4,
      massing: { grid: 0, volumes: [], ramps: [{ u: [2, 4], w: [0, 8], axis: "w", y: [1.6, 0.8] }] },
    };
    const roofs = emptyMesh();
    appendBuildingGeometry(emptyMesh(), roofs, building, spec, () => 3);
    const top = [];
    for (let i = 0; i < roofs.positions.length; i += 3) {
      if (roofs.normals[i + 1]! <= 0) continue;
      top.push([roofs.positions[i]!, roofs.positions[i + 1]!]);
    }
    expect(top).toHaveLength(4);
    for (const [x, y] of top) expect(y).toBeCloseTo(x === 0 ? 4.6 : 3.8);
  });

  it("keeps paving above both triangles of an uneven terrain cell", () => {
    const mesh = emptyMesh();
    addGroundPavement(mesh, [[0.25, 0.25], [1.75, 0.25], [1.75, 1.75], [0.25, 1.75]], 0.18, [1, 1, 1, 1], (x, z) => x * z);
    expect(mesh.indices.length).toBeGreaterThan(6);
    for (let i = 0; i < mesh.positions.length; i += 3) {
      const [x, y, z] = mesh.positions.slice(i, i + 3);
      expect(y).toBeCloseTo(0.18 + Math.max(0, 2 * (x! + z! - 2)));
    }
  });
});
