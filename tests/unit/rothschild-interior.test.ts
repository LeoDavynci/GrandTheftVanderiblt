import { describe, expect, it } from "vitest";
import { ROTHSCHILD_FITS } from "../../shared/rothschildFit";
import { CONFIG } from "../../src/core/config";
import { planBuildingEntrances, walkingDoor } from "../../src/world/buildingEntrances";
import { buildRothschildInterior } from "../../src/world/rothschildInterior";
import { Mesh, NullEngine, Scene, Vector3, VertexData } from "@babylonjs/core";
import "@babylonjs/core/Collisions/collisionCoordinator";

const { buildingId: id, elevation } = CONFIG.rothschildInterior;
const doors = planBuildingEntrances({ id, massing: ROTHSCHILD_FITS[id] }, 0, [], () => 0);

describe("Rothschild public rooms", () => {
  it("returns to the corresponding court or passage door from every wing", () => {
    expect(doors).toHaveLength(7);
    const seen = new Set();
    for (const [index, door] of doors.entries()) {
      const room = buildRothschildInterior(door);
      expect(room.exits.length).toBe([1, 4, 4, 2, 4, 2, 4][index]);
      const exit = room.exits.find((e) => room.outsideFor!(e, doors) === door)!;
      seen.add(room.outsideFor!(exit, doors));
      const spawn = room.spawn(door);
      expect(spawn.y).toBe(elevation);
      expect(Math.sin(spawn.yaw)).toBeCloseTo(exit.nx);
      expect(Math.cos(spawn.yaw)).toBeCloseTo(exit.nz);
      expect(walkingDoor(room.exits, { x: exit.x + exit.nx, y: elevation, z: exit.z + exit.nz })).toBe(exit);
      expect(room.seats!.every((p) => Math.hypot(p.x - spawn.x, p.z - spawn.z) > 0.6)).toBe(true);
    }
    expect(seen.size).toBe(7);
  });
  it("keeps geometry, lighting and seats within room budgets", () => {
    for (const i of [0, 1, 5]) {
      const room = buildRothschildInterior(doors[i]!);
      let triangles = 0;
      for (const m of [room.solid, room.glass, room.glow, room.detail]) {
        const n = m.positions.length / 3;
        expect(m.colors.length).toBe(4 * n);
        expect(m.normals.length).toBe(3 * n);
        expect(m.positions.every(Number.isFinite)).toBe(true);
        expect(m.indices.every((j) => j >= 0 && j < n)).toBe(true);
        triangles += m.indices.length / 3;
      }
      expect(triangles).toBeLessThan(150000);
      expect(room.lights.length).toBeLessThanOrEqual(9);
      expect(room.seats!.length).toBeGreaterThanOrEqual(10);
    }
  });
});


it("walks from the seven arrivals into the public rooms with player collisions", () => {
  const routes = [
    [
      [7, -1.2],
      [-8, -1.2],
    ],
    [
      [-8.55, -4.16],
      [-5.7, -4.16],
      [-5.7, 0],
    ],
    [
      [8.55, -4.16],
      [5.7, -4.16],
      [5.7, 0],
    ],
    [
      [-4.9, 0],
      [-4.9, 1],
      [0, 1],
    ],
    [
      [-18, 0],
      [-10, 0],
    ],
    [
      [0, 1],
      [5, 1],
      [5, 0],
      [11, 0],
    ],
    [
      [18, 0],
      [0, 0],
      [-19, 0],
    ],
  ] as const;
  const engine = new NullEngine();
  const { height, radius, gravity } = CONFIG.student;
  try {
    for (const [i, route] of routes.entries()) {
      const scene = new Scene(engine);
      const d = doors[i]!,
        room = buildRothschildInterior(d);
      for (const data of [room.solid, room.glass]) {
        if (!data.indices.length) continue;
        const collider = new Mesh("room", scene);
        const v = new VertexData();
        v.positions = data.positions;
        v.indices = data.indices;
        v.applyToMesh(collider);
        collider.checkCollisions = true;
        collider.computeWorldMatrix(true);
      }
      const body = new Mesh("walker", scene);
      body.ellipsoid = new Vector3(radius, height / 2, radius);
      const spawn = room.spawn(d);
      body.position.set(spawn.x, height / 2 + 0.02, spawn.z);
      body.computeWorldMatrix(true);
      for (const [x, w] of route) {
        let steps = 0;
        while (steps++ < 500) {
          const delta = new Vector3(x - body.position.x, 0, -w - body.position.z);
          if (delta.length() < 0.13) break;
          delta.normalize().scaleInPlace(0.09);
          delta.y = -gravity / 900;
          body.moveWithCollisions(delta);
          body.computeWorldMatrix(true);
        }
        expect(steps, `door ${i} to ${x},${w} at ${body.position}`).toBeLessThan(500);
        expect(body.position.y).toBeCloseTo(height / 2, 1);
      }
      scene.dispose();
    }
  } finally {
    engine.dispose();
  }
});
