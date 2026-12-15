import { Mesh, NullEngine, Scene, Vector3, VertexData } from "@babylonjs/core";
import "@babylonjs/core/Collisions/collisionCoordinator";
import { emptyMesh, type MeshData } from "../../src/world/buildingGeometry";
import { appendBuildingGeometry, type BuildingJson, type SpecJson } from "../../src/world/buildings";
import { expect, it } from "vitest";
import { massingSeats } from "../../src/world/outdoorSeats";
import { readFileSync } from "node:fs";
import { CAMPUS_FITS_CORE } from "../../shared/campusFitsCore";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../../src/core/config";
import { buildingBase } from "../../src/world/buildingBase";
import { planBuildingEntrances } from "../../src/world/buildingEntrances";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";
import { gradeToPaths, type GradePath } from "../../src/world/pathGrading";
import { applyTerrainCuts } from "../../src/world/terrainCuts";
import { decodeChunk, TerrainHeights } from "../../src/world/terrainMath";

function randSite() {
  const heights = new TerrainHeights();
  const manifest = JSON.parse(readFileSync(`public${CONFIG.terrain.manifest}`, "utf8")) as {
    chunks: { cx: number; cz: number; terrain: string }[];
  };
  for (const c of manifest.chunks) {
    if (Math.abs(c.cx) > 2 || Math.abs(c.cz) > 2) continue;
    const b = readFileSync(`public/world/${c.terrain}`);
    heights.set(c.cx, c.cz, decodeChunk(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
  }
  const paths = JSON.parse(readFileSync("public/world/paths.json", "utf8")) as GradePath[];
  gradeToPaths(heights, paths, { ...CONFIG.terrain.pathGrade, skip: () => false });
  applyTerrainCuts(heights);

  const buildings = JSON.parse(readFileSync("public/world/buildings.json", "utf8")) as BuildingJson[];

  const id = "way/1465205768";
  const building = buildings.find(b => b.id === id)!;
  const massing = CAMPUS_FITS_CORE[id]!;
  const ground = (x: number, z: number) => heights.heightAt(x, z);
  const base = buildingBase(building.footprint, ground).baseY;
  const specs = JSON.parse(readFileSync("public/world/building-specs.json", "utf8")) as SpecJson[];
  const spec = specs.find(s => s.id === id)!;
  const floor = buildingWalkSurfaces([building], new Map([[id, spec]]), ground);
  const doors = planBuildingEntrances({ ...building, massing }, base, [], ground);
  return { base, massing, ground, floor, doors, building, spec };
}

function addCollider(scene: Scene, name: string, data: MeshData): void {
  if (!data.indices.length) return;
  const mesh = new Mesh(name, scene);
  const v = new VertexData();
  v.positions = data.positions;
  v.indices = data.indices;
  v.applyToMesh(mesh);
  mesh.checkCollisions = true;
  mesh.computeWorldMatrix(true);
}

const { base, massing, ground, floor, doors, building, spec } = randSite();

it("keeps the lower Rand doors clear of the surrounding slope", () => {
  expect(spec.massing).toEqual(massing);
  expect(doors).toHaveLength(5);
  for (const door of doors) {
    const x = door.x + door.nx * 0.9, z = door.z + door.nz * 0.9;
    expect(Math.max(floor(x, z), ground(x, z))).toBeCloseTo(door.y, 2);
  }
});

it("provides a continuous walk from the brick plaza up the stairs and down the yard ramp", () => {
  let previous = base + 3.14;
  for (let i = 0; i <= 330; i++) {
    const u = -95 - i / 10, w = 111.5;
    const point = gridPoint(massing.grid, u, w);
    const y = floor(...point);
    expect(y, `grade at ${u}`).toBeGreaterThanOrEqual(ground(...point));
    expect(Math.abs(y - previous), `step at ${u}`).toBeLessThan(0.18);
    previous = y;
  }
  expect(previous - base).toBeCloseTo(3.58);
});

it("supports all café chairs at their own deck or plaza elevation", () => {
  const seats = massingSeats(massing, base, ground);
  expect(seats.length).toBeGreaterThan(40);
  for (const seat of seats) expect(floor(seat.x, seat.z)).toBeCloseTo(seat.y);
});

it("traverses the boardwalk, patio ramp and both lower stairways with building collisions enabled", () => {
  const S = { ...CONFIG.student, walk: CONFIG.avatar.gait.walkRef };
  const walls = emptyMesh(), roofs = emptyMesh();
  appendBuildingGeometry(walls, roofs, building, spec, ground);
  const engine = new NullEngine();
  const scene = new Scene(engine);
  try {
    addCollider(scene, "walls", walls);
    addCollider(scene, "roofs", roofs);
    const body = new Mesh("player", scene);
    body.ellipsoid = new Vector3(S.radius, S.height / 2, S.radius);

    const walkRoute = (route: readonly [number, number][]) => {
      const [sx, sz] = gridPoint(massing.grid, route[0]![0], route[0]![1]);
      body.position.set(sx, Math.max(ground(sx, sz), floor(sx, sz)) + S.height / 2 + 0.05, sz);
      body.computeWorldMatrix(true);
      const dt = 1 / 60;
      let vy = 0;
      for (const [i, [u, w]] of route.entries()) {
        const [x, z] = gridPoint(massing.grid, u, w);
        let ticks = 1000;
        while (Math.hypot(x - body.position.x, z - body.position.z) > 0.25) {
          if (!ticks--) throw new Error(`Stuck walking to waypoint ${i} (${u}, ${w})`);
          const dx = x - body.position.x, dz = z - body.position.z, d = Math.hypot(dx, dz);
          vy -= S.gravity * dt;
          const before = body.position.y;
          body.moveWithCollisions(new Vector3((dx / d) * S.walk * dt, vy * dt, (dz / d) * S.walk * dt));
          if (body.position.y - before > vy * dt + 1e-4) vy = 0;
          body.computeWorldMatrix(true);
        }
      }
      return { x: body.position.x, y: body.position.y - S.height / 2, z: body.position.z };
    };
    const routes: [number, number][][] = [
      [[-95, 111.5], [-104, 111.5], [-129, 111.5]],
      [[-133.2, 203.7], [-133.2, 197.65]],
      [[-102, 192], [-107, 192]],
      [[-98, 99.4], [-105, 99.4], [-111, 100.4], [-120, 99.1], [-121, 102]],
    ];
    for (const route of routes) {
      const end = walkRoute(route);
      expect(end.y).toBeCloseTo(floor(end.x, end.z), 1);
    }
  } finally {
    scene.dispose();
    engine.dispose();
  }
}, 30_000);
