// The shared checks, run on every interior in shared/interiors and on the made-up test building.
// INTERIOR=<slug> npx vitest run tests/unit/interior-plans.test.ts checks one building.
import { Mesh, NullEngine, Scene, Vector3, VertexData } from "@babylonjs/core";
import "@babylonjs/core/Collisions/collisionCoordinator";
import { describe, expect, it } from "vitest";
import { gridPoint, toGrid } from "../../shared/grid";
import { checkInterior, type CheckOptions } from "../../shared/interiorChecks";
import { layoutInterior, toPlanPx, toUw, type InteriorPlan, type PlanFrame, type Uw } from "../../shared/interiorPlan";
import { INTERIOR_PLANS } from "../../shared/interiors";
import { LANDMARKS } from "../../shared/buildingSpecs";
import { CONFIG } from "../../src/core/config";
import type { MeshData } from "../../src/world/buildingGeometry";
import { buildPlanInterior, PLAN_DIMS } from "../../src/world/planInterior";
import { TEST_OUTSIDE, TEST_PLAN } from "../fixtures/testInterior";

const C = CONFIG.planInterior.check;
const S = { ...CONFIG.student, walk: CONFIG.avatar.gait.walkRef };
const OPTIONS: CheckOptions = { radius: S.radius, height: S.height, step: C.stepHeight, cell: C.cell, maxSlopeDeg: C.maxSlopeDeg, minStorey: C.minStorey, maxDoorGap: C.maxDoorGap };

/** The building's fitted outside doors, on the plan's grid. */
function outsideDoors(plan: InteriorPlan): Uw[] | undefined {
  const massing = plan.landmark ? LANDMARKS[plan.landmark]?.massing : undefined;
  if (!massing) return undefined;
  return [...(massing.doors ?? []), ...(massing.archDoors ?? [])].map((d) => toGrid(plan.grid, ...gridPoint(massing.grid, d.u, d.w)));
}

function world(plan: InteriorPlan): { walk: (startY: number, route: readonly Uw[]) => { y: number; stuck?: string }; dispose: () => void } {
  const engine = new NullEngine(), scene = new Scene(engine);
  const collider = (name: string, data: MeshData | undefined): void => {
    if (!data?.positions.length) return;
    const mesh = new Mesh(name, scene);
    const v = new VertexData();
    v.positions = data.positions;
    v.indices = data.indices;
    v.applyToMesh(mesh);
    mesh.checkCollisions = true;
    mesh.computeWorldMatrix(true);
  };
  const built = buildPlanInterior(plan);
  collider("walk", built.walk);
  collider("clear", built.clear);
  [built, ...(built.storeys ?? [])].forEach((part, n) => {
    collider(`solid${n}`, part.solid);
    collider(`glass${n}`, part.glass);
  });
  const body = new Mesh("body", scene);
  body.ellipsoid = new Vector3(S.radius, S.height / 2, S.radius);

  /** Walk toward each (u, w) point in turn with the walker's gravity rule; returns the feet height at the end. */
  const walk = (startY: number, route: readonly Uw[]): { y: number; stuck?: string } => {
    const [sx, sz] = gridPoint(plan.grid, ...route[0]!);
    body.position.set(sx, startY + S.height / 2 + 0.05, sz);
    body.computeWorldMatrix(true);
    const dt = 1 / 60;
    let vy = 0;
    const step = (dx: number, dz: number): void => {
      vy -= S.gravity * dt;
      const before = body.position.y;
      body.moveWithCollisions(new Vector3(dx, vy * dt, dz));
      if (body.position.y - before > vy * dt + 1e-4) vy = 0;
      body.computeWorldMatrix(true);
    };
    for (const [i, point] of route.entries()) {
      const [x, z] = gridPoint(plan.grid, ...point);
      let left = 900;
      while (Math.hypot(x - body.position.x, z - body.position.z) > 0.15) {
        if (!left--) return { y: body.position.y - S.height / 2, stuck: `waypoint ${i}` };
        const dx = x - body.position.x, dz = z - body.position.z, d = Math.hypot(dx, dz);
        step((dx / d) * S.walk * dt, (dz / d) * S.walk * dt);
      }
    }
    for (let i = 0; i < 30; i++) step(0, 0); // settle
    return { y: body.position.y - S.height / 2 };
  };
  return { walk, dispose: () => engine.dispose() };
}

for (const plan of [TEST_PLAN, ...INTERIOR_PLANS].filter((p) => !process.env.INTERIOR || p.slug === process.env.INTERIOR)) {
  describe(`${plan.slug} interior`, () => {
    const layout = layoutInterior(plan, PLAN_DIMS);

    it("has no plan mistakes, and every room and floor can be reached", () => {
      const outside = plan === TEST_PLAN ? TEST_OUTSIDE : outsideDoors(plan);
      expect(checkInterior(layout, { ...OPTIONS, outside })).toEqual([]);
    });

    it("walks up and down every stair", () => {
      const scene = world(plan);
      for (const s of layout.stairs) {
        const lo = layout.floors[s.from]!.y, hi = layout.floors[s.to]!.y;
        const name = `stair ${layout.floors[s.from]!.id} to ${layout.floors[s.to]!.id}`;
        const up = scene.walk(lo, s.path);
        expect(up.stuck, `${name} up, feet at ${up.y.toFixed(2)}`).toBeUndefined();
        expect(Math.abs(up.y - hi), `${name} up, feet at ${up.y.toFixed(2)}`).toBeLessThan(0.2);
        const down = scene.walk(hi, [...s.path].reverse());
        expect(down.stuck, `${name} down, feet at ${down.y.toFixed(2)}`).toBeUndefined();
        expect(Math.abs(down.y - lo), `${name} down, feet at ${down.y.toFixed(2)}`).toBeLessThan(0.2);
      }
      scene.dispose();
    });

    it("stands the player on the floor inside every exit and elevator", () => {
      const built = buildPlanInterior(plan), scene = world(plan);
      for (const door of [...built.exits, ...(built.elevators ?? []).map((e) => ({ ...e, ...e.arrive, nx: 0, nz: 0, name: e.name }))]) {
        const at = toGrid(plan.grid, door.x + door.nx, door.z + door.nz);
        const feet = scene.walk(door.y - plan.elevation, [at]);
        expect(Math.abs(feet.y - (door.y - plan.elevation)), `${door.name}, feet at ${feet.y.toFixed(2)}`).toBeLessThan(0.2);
      }
      scene.dispose();
    });
  });
}

describe("plan frames and checks", () => {
  it("maps pixels to the grid and back for every heading", () => {
    for (const top of ["+u", "+w", "-u", "-w"] as const) {
      const frame: PlanFrame = { px: [30, 40], uw: [5, -2], pxPerM: 8, top };
      const [x, y] = toPlanPx(frame, toUw(frame, [110, 8]));
      expect(x).toBeCloseTo(110);
      expect(y).toBeCloseTo(8);
    }
    // Top facing south: a pixel to the right is then to the west.
    expect(toUw({ px: [0, 0], uw: [0, 0], pxPerM: 10, top: "-u" }, [10, 0])[1]).toBeCloseTo(-1);
  });

  const problems = (change: (plan: InteriorPlan) => InteriorPlan): string[] => checkInterior(layoutInterior(change(TEST_PLAN), PLAN_DIMS), OPTIONS);

  it("builds tall headers and dividers that stop short of the ceiling", () => {
    const [basement] = layoutInterior(TEST_PLAN, PLAN_DIMS).floors;
    expect(basement!.pieces.some((p) => p.y === 3)).toBe(true);
    expect(basement!.pieces.some((p) => p.y === 0 && p.h === 2.2)).toBe(true);
  });

  it("reports a room with no way in", () => {
    const sealed = (plan: InteriorPlan): InteriorPlan => ({
      ...plan,
      floors: plan.floors.map((f) => (f.id !== "2" ? f : { ...f, walls: f.walls.map((w) => (w.at === 90 && w.dir === "x" ? { ...w, openings: w.openings!.slice(1) } : w)) })),
    });
    expect(problems(sealed)).toContainEqual(expect.stringContaining("room \"bedroom\" on floor 2 cannot be reached"));
  });

  it("reports a floor left without stairs or elevator, and a stair that is too steep", () => {
    expect(problems((p) => ({ ...p, stairs: p.stairs!.slice(0, 1), elevators: [] }))).toContain("floor 2 cannot be reached");
    expect(problems((p) => ({ ...p, stairs: [{ ...p.stairs![0]!, rect: [160, 190, 104, 126] }] }))).toContainEqual(expect.stringContaining("too steep"));
  });
});
