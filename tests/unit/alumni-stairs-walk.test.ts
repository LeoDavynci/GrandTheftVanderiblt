import { Mesh, NullEngine, Scene, Vector3, VertexData } from "@babylonjs/core";
import "@babylonjs/core/Collisions/collisionCoordinator";
import { describe, expect, it } from "vitest";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../../src/core/config";
import { buildAlumniInterior } from "../../src/world/alumniInterior";
import type { MeshData } from "../../src/world/buildingGeometry";

const A = CONFIG.alumniInterior;
const S = { ...CONFIG.student, walk: CONFIG.avatar.gait.walkRef }; // walk the routes at a typical pace

const scene = new Scene(new NullEngine());
function collider(name: string, data: MeshData): void {
  const mesh = new Mesh(name, scene);
  const v = new VertexData();
  v.positions = data.positions;
  v.indices = data.indices;
  v.applyToMesh(mesh);
  mesh.checkCollisions = true;
  mesh.computeWorldMatrix(true);
}
const built = buildAlumniInterior();
collider("solid", built.solid);
collider("walk", built.walk!);
for (const s of built.storeys!) collider(s.id, s.solid);

const body = new Mesh("body", scene);
body.ellipsoid = new Vector3(S.radius, S.height / 2, S.radius);

/** Walk toward each (u, w) point in turn, with the walker's gravity rule. Returns the feet height at the end. */
function walk(startY: number, route: ReadonlyArray<readonly [number, number]>): { y: number; stuck?: string } {
  const [sx, sz] = gridPoint(A.grid, route[0]![0], route[0]![1]);
  body.position.set(sx, startY + S.height / 2 + 0.05, sz);
  body.computeWorldMatrix(true);
  const dt = 1 / 60;
  let vy = 0;
  for (const [i, [u, w]] of route.entries()) {
    const [x, z] = gridPoint(A.grid, u, w);
    let left = 600;
    while (Math.hypot(x - body.position.x, z - body.position.z) > 0.15) {
      if (!left--) return { y: body.position.y - S.height / 2, stuck: `waypoint ${i}` };
      const dx = x - body.position.x, dz = z - body.position.z, d = Math.hypot(dx, dz);
      vy -= S.gravity * dt;
      const before = body.position.y;
      body.moveWithCollisions(new Vector3((dx / d) * S.walk * dt, vy * dt, (dz / d) * S.walk * dt));
      if (body.position.y - before > vy * dt + 1e-4) vy = 0;
      body.computeWorldMatrix(true);
    }
  }
  return { y: body.position.y - S.height / 2 };
}

describe("Alumni Hall stairs", () => {
  for (const s of A.stairs) {
    for (let i = 0; i + 1 < s.floors.length; i++) {
      const lo = A.levels[s.floors[i]!], hi = A.levels[s.floors[i + 1]!];
      it(`${s.id} climbs from floor ${s.floors[i]} to ${s.floors[i + 1]} and back down`, () => {
        const p = (along: number, across: number): [number, number] => (s.axis === "u" ? [along, across] : [across, along]);
        const out = s.entry + Math.sign(s.entry - s.end) * 0.3;
        const mid = (s.across[0] + s.across[1]) / 2;
        let route = [p(out, mid), p(s.entry, mid), p(s.end, mid)];
        if ("flight" in s) {
          const first = s.across[1] - s.flight / 2, last = s.across[0] + s.flight / 2, landing = (s.turn + s.end) / 2;
          route = [p(out, first), p(s.entry, first), p(landing, first), p(landing, last), p(s.entry, last), p(out, last)];
        }
        const up = walk(lo, route);
        expect(up.stuck, `up, feet at ${up.y.toFixed(2)}`).toBeUndefined();
        expect(up.y).toBeCloseTo(hi, 0);
        const down = walk(hi, [...route].reverse());
        expect(down.stuck, `down, feet at ${down.y.toFixed(2)}`).toBeUndefined();
        expect(down.y).toBeCloseTo(lo, 0);
      });
    }
  }
});

it("walks from E1 through both gym doors and past the seating to the cross corridor", () => {
  const trip = walk(A.levels.B, [
    [-53.52, -13.33], [-54.3, -13.33], [-54.3, -18.77],
    [-60.1, -18.77], [-60.1, -11.56], [-64.7, -11.56], [-64.7, -8],
  ]);
  expect(trip.stuck).toBeUndefined();
  expect(trip.y).toBeCloseTo(A.levels.B, 1);
}, 20000);

it("walks from the Kirkland entrance through 106 and behind the Local Java counter in both directions", () => {
  const route = [
    [-53.626, -0.733], [-53.626, 3.1], [-53.62, 4.6],
    [-55.55, 4.6], [-57.1, 4.17], [-58.84, 4.17],
  ] as const;
  const trip = walk(0, [...route, ...route.slice(0, -1).reverse()]);
  expect(trip.stuck).toBeUndefined();
  expect(trip.y).toBeCloseTo(0, 1);
}, 20000);
