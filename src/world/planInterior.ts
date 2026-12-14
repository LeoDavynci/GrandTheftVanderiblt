// Draws any interior written as a plan (shared/interiorPlan.ts). A building needs data only, no code here.
import { gridPoint, toGrid } from "../../shared/grid";
import { layoutInterior, type InteriorDims, type InteriorPlan, type LayoutStair, type Uw, type UwRect } from "../../shared/interiorPlan";
import { CONFIG } from "../core/config";
import { rectMinus, ramp } from "./alumniFloors";
import { emptyMesh, type MeshData } from "./buildingGeometry";
import type { BuildingEntrance } from "./buildingEntrances";
import { addElevator } from "./elevatorPart";
import { addPolygon, uwBox, type GridPoint3, type InteriorBuild, type InteriorElevator, type InteriorStorey } from "./interiorParts";

const P = CONFIG.planInterior;
const E = CONFIG.elevator;

export const PLAN_DIMS: InteriorDims = { ...P, elevatorHeight: E.doorHeight, elevatorDepth: E.depth, elevatorMargin: E.carMargin };

type Box = (m: MeshData, r: UwRect, y: number, h: number, c: readonly number[]) => void;

/** Invisible walls under the lowest flights, so nobody walks into the underside of a stair. */
function underStair(walk: MeshData, grid: number, s: LayoutStair, floorY: number): void {
  const axis = s.flights[0]!.axis;
  const point = (a: number, c: number, y: number): GridPoint3 => (axis === "u" ? [a, c, y] : [c, a, y]);
  const across = s.well[axis === "u" ? "w" : "u"];
  const wall = (c: number, a0: number, y0: number, a1: number, y1: number): void =>
    addPolygon(walk, grid, [point(a0, c, floorY), point(a1, c, floorY), point(a1, c, y1), point(a0, c, y0)], [1, 1, 1, 1]);
  const first = s.flights[0]!;
  const end = s.landing ? (first.a1 > first.a0 ? s.well[axis][1] : s.well[axis][0]) : first.a1;
  if (s.landing) {
    for (const f of s.flights) {
      const c = Math.abs(f.across[0] - across[0]) < 0.01 ? across[0] : across[1];
      wall(c, f.a0, f.y0, f.a1, f.y1);
      wall(c, first.a1, first.y1, end, first.y1);
    }
  } else for (const c of across) wall(c, first.a0, first.y0, first.a1, first.y1);
  addPolygon(walk, grid, [point(end, across[0], floorY), point(end, across[1], floorY), point(end, across[1], first.y1), point(end, across[0], first.y1)], [1, 1, 1, 1]);
}

export function buildPlanInterior(plan: InteriorPlan): InteriorBuild {
  const layout = layoutInterior(plan, PLAN_DIMS);
  if (layout.problems.length) console.warn(`${plan.slug} interior: ${layout.problems.join("; ")}`);
  const colors = { ...P.colors, ...plan.finish };
  const { grid, elevation } = plan;
  const walk = emptyMesh(), clear = emptyMesh();
  const box: Box = (m, r, y, h, c) => uwBox(m, grid, r.u[0], r.u[1], r.w[0], r.w[1], y, h, c);
  const world = (at: Uw): { x: number; z: number } => {
    const [x, z] = gridPoint(grid, at[0], at[1]);
    return { x, z };
  };

  const floors = layout.floors.map((floor, n) => {
    const m = { solid: emptyMesh(), detail: emptyMesh(), glow: emptyMesh(), glass: emptyMesh() };
    const holes = layout.stairs.filter((s) => s.to === n).map((s) => s.well);
    for (const slab of floor.slabs) {
      // Two layers: the underside is the ceiling of the floor below.
      for (const p of rectMinus(slab, holes)) {
        const r: UwRect = { u: [...p.u], w: [...p.w] };
        box(m.solid, r, floor.y - P.slab, P.slab / 2, n ? colors.ceiling : colors.floor);
        box(m.solid, r, floor.y - P.slab / 2, P.slab / 2, colors.floor);
      }
    }
    // The floor above is this floor's ceiling; only what it does not cover needs its own.
    const above = layout.floors[n + 1]?.slabs ?? [];
    for (const slab of floor.slabs) {
      for (const p of rectMinus(slab, above)) box(m.solid, { u: [...p.u], w: [...p.w] }, floor.y + floor.height - P.slab, P.slab, colors.ceiling);
    }
    for (const p of floor.pieces) {
      const target = p.kind === "glass" ? (p.h > P.windowHead ? clear : m.glass) : m.solid;
      const color = p.kind === "door" ? colors.door : p.kind === "rail" ? colors.rail : p.kind === "glass" ? colors.glass : colors.wall;
      box(target, p, floor.y + p.y, p.h, color);
    }
    const lights = floor.lights.map((at) => {
      const half = P.lampSize / 2;
      box(m.glow, { u: [at[0] - half, at[0] + half], w: [at[1] - half, at[1] + half] }, floor.y + floor.height - P.slab - 0.04, 0.03, colors.lamp);
      return { ...world(at), y: elevation + floor.y + floor.height - P.lightDrop, range: P.lightRange, intensity: P.lightIntensity };
    });
    return { ...m, lights, id: floor.id, y: floor.y };
  });

  for (const s of layout.stairs) {
    const low = floors[s.from]!;
    for (const f of s.flights) {
      ramp(walk, { axis: f.axis }, f.a0, f.y0, f.a1, f.y1, f.across, [...colors.stair], grid);
      // Visible steps under the invisible ramp. The lowest flight is filled to the floor, the rest are open.
      const count = Math.max(1, Math.ceil(Math.abs(f.y1 - f.y0) / P.riser));
      const solid = s.closed && f === s.flights[0];
      for (let t = 0; t < count; t++) {
        const a = f.a0 + ((f.a1 - f.a0) * t) / count, b = f.a0 + ((f.a1 - f.a0) * (t + 1)) / count;
        const along: [number, number] = [Math.min(a, b), Math.max(a, b)];
        const rise = (f.y1 - f.y0) / count, top = f.y0 + rise * (t + 0.5);
        const base = solid ? f.y0 : top - rise;
        box(low.detail, f.axis === "u" ? { u: along, w: f.across } : { u: f.across, w: along }, base, top - base, colors.stair);
      }
    }
    if (s.landing) {
      const { rect, y } = s.landing;
      box(low.solid, rect, y - P.slab, P.slab, colors.stair);
    }
    if (s.closed) underStair(walk, grid, s, layout.floors[s.from]!.y);
  }

  const elevators: InteriorElevator[] = [];
  for (const e of layout.elevators) {
    // The elevator part faces -u on its own grid, so turn that grid until -u points out of the doors.
    const [ox, oz] = gridPoint(grid, e.out[0], e.out[1]);
    const liftGrid = (Math.atan2(-ox, -oz) * 180) / Math.PI;
    const { x, z } = world(e.at);
    const [u, w] = toGrid(liftGrid, x, z);
    for (const n of e.floors) {
      const floor = floors[n]!;
      const leaves = addElevator({ ...floor, walk }, liftGrid, u, w, floor.y, e.width);
      const y = elevation + floor.y;
      const door = { x: x + ox * 0.1, y, z: z + oz * 0.1 };
      elevators.push({
        building: plan.buildingId, name: `Elevator (floor ${floor.id})`, car: e.car, floor: floor.id, leaves, yaw: (liftGrid * Math.PI) / 180,
        ...door, nx: ox, nz: oz, width: e.width, height: E.doorHeight,
        arrive: { x: door.x + ox, y, z: door.z + oz, yaw: Math.atan2(ox, oz) },
      });
    }
  }

  const exits: BuildingEntrance[] = layout.exits.map((e) => {
    const { x, z } = world(e.at);
    const [nx, nz] = gridPoint(grid, e.inward[0], e.inward[1]);
    return { building: plan.buildingId, name: `Exit: ${e.name}`, x: x + nx * e.face, y: elevation + layout.floors[e.floor]!.y, z: z + nz * e.face, nx, nz, width: e.width, height: P.doorHeight };
  });

  const slabs = layout.floors.flatMap((f) => f.slabs);
  const us = slabs.flatMap((r) => r.u), ws = slabs.flatMap((r) => r.w);
  const bottom = layout.floors[0]!.y - P.groundDrop;
  ramp(walk, { axis: "u" }, Math.min(...us) - P.groundMargin, bottom, Math.max(...us) + P.groundMargin, bottom,
    [Math.min(...ws) - P.groundMargin, Math.max(...ws) + P.groundMargin], [1, 1, 1, 1], grid);

  const nearest = (to: Pick<BuildingEntrance, "x" | "z">, from: readonly BuildingEntrance[]): BuildingEntrance | undefined => {
    const far = (d: BuildingEntrance): number => Math.hypot(d.x - to.x, d.z - to.z);
    return [...from].sort((a, b) => far(a) - far(b))[0];
  };
  // The floor at height 0 is the base part; the others are storeys.
  const ground = floors.find((f) => f.y === 0) ?? floors[0]!;
  const storeys: InteriorStorey[] = floors.filter((f) => f !== ground);
  return {
    ...ground,
    walk,
    clear: clear.positions.length ? clear : undefined,
    exits,
    elevators,
    storeys,
    outsideFor: (exit, doors) => nearest(exit, doors),
    spawn: (outside) => {
      const exit = nearest(outside, exits)!;
      return { x: exit.x + exit.nx * P.spawnStep, y: exit.y, z: exit.z + exit.nz * P.spawnStep, yaw: Math.atan2(exit.nx, exit.nz) };
    },
  };
}
