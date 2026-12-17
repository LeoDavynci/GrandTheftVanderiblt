import { Ray, Vector3 } from "@babylonjs/core";
import { expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { villageMain } from "../../shared/villageMain";
import { appendBuildingGeometry } from "../../src/world/buildings";
import { emptyMesh } from "../../src/world/buildingGeometry";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";

const massing = villageMain.massing!;
const at = (north: number, east: number) => gridPoint(massing.grid, north - 938, east + 358);
const building = { id: "way/234871502", height: 15.7, footprint: [at(-47, -16), at(-47, 19), at(56, 19), at(56, -16)] };
const spec = { id: building.id, massing, wall: villageMain.wall!, floorHeight: 4.12, roof: "flat", trim: "stone" };

it("leaves both Village drive lanes open through both arches but retains the central piers", () => {
  const walls = emptyMesh(),
    roofs = emptyMesh();
  appendBuildingGeometry(walls, roofs, building, spec, () => 0);
  const [dx, dz] = gridPoint(massing.grid, 0, 1);
  const clear = (u: number) => {
    const [x, z] = at(u, -23);
    const ray = new Ray(new Vector3(x, 5, z), new Vector3(dx, 0, dz), 46);
    for (const mesh of [walls, roofs]) {
      const vertices = Array.from({ length: mesh.positions.length / 3 }, (_, i) => Vector3.FromArray(mesh.positions, i * 3));
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const hit = ray.intersectsTriangle(vertices[mesh.indices[i]!]!, vertices[mesh.indices[i + 1]!]!, vertices[mesh.indices[i + 2]!]!);
        if (hit && hit.distance >= 0 && hit.distance < ray.length) return false;
      }
    }
    return true;
  };
  for (const lane of [15, 17, 23, 25]) expect(clear(lane)).toBe(true);
  expect(clear(20)).toBe(false);
});

it("keeps the bridge turn separate from the north windows and aligns the drive ramps", () => {
  const walk = buildingWalkSurfaces([building], new Map([[building.id, spec]]), () => 0);
  expect(massing.doors!.some((d) => d.u >= 56 - 938 && d.w > 16 + 358)).toBe(false);
  expect(walk(...at(56.1, 17.39))).toBe(-Infinity);
  expect(massing.featureWindows!.some((p) => p.w === 14.3 + 358 && p.y === 8.58 && p.width === 7.35)).toBe(true);
  expect(walk(...at(70.99, 17.39))).toBeCloseTo(5.18, 2);
  for (const u of [16, 24])
    for (const w of [-14, 18.9]) {
      expect(Math.abs(walk(...at(u, w - 0.01)) - walk(...at(u, w + 0.01)))).toBeLessThan(0.05);
    }
});

it("provides a continuous walking surface from the north link across 21st to the garage", () => {
  const walk = buildingWalkSurfaces([building], new Map([[building.id, spec]]), () => 0);
  const route = [
    [70.2, 17.4],
    [59.4, 17.4],
    [59.4, -14.6],
    [70.2, -14.6],
    [70.2, -51.6],
  ] as const;
  let previous = 5.18;
  for (let i = 1; i < route.length; i++) {
    const [u, w] = route[i - 1]!,
      [v, x] = route[i]!;
    for (let k = 0; k <= 400; k++) {
      const y = walk(...at(u + ((v - u) * k) / 400, w + ((x - w) * k) / 400));
      expect(Math.abs(y - previous)).toBeLessThan(0.025);
      previous = y;
    }
  }
  expect(previous).toBeCloseTo(8.21, 2);
});

it("keeps the storefront sidelights and neighboring glass panels separate", () => {
  for (const door of massing.doors!) {
    for (const pane of massing.featureWindows!) {
      if (pane.axis !== door.axis || pane.y >= door.y + door.height || pane.y + pane.height <= door.y) continue;
      const du = Math.abs(door.u - pane.u),
        dw = Math.abs(door.w - pane.w);
      const [depth, distance] = door.axis === "u" ? [du, dw] : [dw, du];
      if (depth < 0.1) expect(distance).toBeGreaterThan((door.width + pane.width) / 2 + 0.9);
    }
  }
});

it("keeps the mapped sand court level and free of bridge decks and supports", () => {
  const walk = buildingWalkSurfaces([building], new Map([[building.id, spec]]), () => 0);
  const theta = (19.65 * Math.PI) / 180;
  for (const a of [-11.7, -6, 0, 6, 11.7])
    for (const b of [-6.65, 0, 6.65]) {
      const u = 76.2 + a * Math.cos(theta) - b * Math.sin(theta);
      const w = 2.45 + a * Math.sin(theta) + b * Math.cos(theta);
      expect(walk(...at(u, w))).toBeCloseTo(5.34, 3);
    }
});
