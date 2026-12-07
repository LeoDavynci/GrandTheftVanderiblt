import { gridPoint } from "../../shared/grid";
import type { BuildingEntrance } from "./buildingEntrances";
import { type MeshData } from "./buildingGeometry";
import { addBox } from "./buildingParts";
import type { ElevatorLeaf } from "./elevatorPart";

const RAD = Math.PI / 180;

/** Meshes, lights and doors of one generated interior, in world x/z at floor height 0. */
export interface InteriorBuild {
  solid: MeshData;
  detail: MeshData;
  glass: MeshData;
  glow: MeshData;
  exits: BuildingEntrance[];
  lights: Array<{ x: number; y: number; z: number; range: number; intensity: number }>;
  /** Which of the building's outside doors an inside exit comes out of. Without it you return the way you came. */
  outsideFor?: (exit: BuildingEntrance, doors: readonly BuildingEntrance[]) => BuildingEntrance | undefined;
  spawn: (outside: BuildingEntrance) => { x: number; y: number; z: number; yaw: number };
  /** Extra floors, invisible walking ramps and elevator doors for multi-storey interiors. */
  storeys?: InteriorStorey[];
  walk?: MeshData;
  clear?: MeshData; // see-through glass
  elevators?: InteriorElevator[];
}

export interface InteriorStorey { id: string; /** Height above level 1; defaults to the Alumni level of this id. */ y?: number; solid: MeshData; detail: MeshData; glow: MeshData; glass: MeshData; lights: InteriorBuild["lights"] }

export interface InteriorElevator extends BuildingEntrance {
  leaves: ElevatorLeaf[];
  yaw: number;
  car: string;
  floor: string;
  arrive: { x: number; y: number; z: number; yaw: number };
}

/** Axis-aligned box on a building grid, given by its u and w spans. */
export function uwBox(
  m: MeshData,
  grid: number,
  u0: number,
  u1: number,
  w0: number,
  w1: number,
  y0: number,
  sy: number,
  color: readonly number[],
): void {
  const du = Math.max(0.02, Math.abs(u1 - u0));
  const dw = Math.max(0.02, Math.abs(w1 - w0));
  const [cx, cz] = gridPoint(grid, (u0 + u1) * 0.5, (w0 + w1) * 0.5);
  addBox(m, cx, y0, cz, dw, sy, du, grid * RAD, color);
}

/** Thin vertical slab from grid point a to grid point b. */
export function uwAngledSpan(
  m: MeshData,
  grid: number,
  a: readonly [number, number],
  b: readonly [number, number],
  thickness: number,
  y0: number,
  sy: number,
  color: readonly number[],
): void {
  const [x0, z0] = gridPoint(grid, a[0], a[1]);
  const [x1, z1] = gridPoint(grid, b[0], b[1]);
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 0.05) return;
  // Run half a thickness past both ends so angled walls meet without a notch.
  addBox(m, (x0 + x1) * 0.5, y0, (z0 + z1) * 0.5, thickness, sy, len + thickness, Math.atan2(dx, dz), color);
}

/** Box centered on a grid point and turned by extra degrees relative to the grid. */
export function uwTurnedBox(
  m: MeshData,
  grid: number,
  u: number,
  w: number,
  du: number,
  dw: number,
  turn: number,
  y0: number,
  sy: number,
  color: readonly number[],
): void {
  const [cx, cz] = gridPoint(grid, u, w);
  addBox(m, cx, y0, cz, dw, sy, du, (grid + turn) * RAD, color);
}
