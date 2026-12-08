// Round concrete spiral stair: wedge treads wound around a central drum, with a curved parapet that climbs with them.
import { gridPoint } from "../../shared/grid";
import type { SpiralStair } from "../../shared/buildingSpecs";
import { CONFIG } from "../core/config";
import type { MeshData, V } from "./buildingGeometry";
import { face } from "./buildingMasonry";
import { addBox, addCylinder } from "./buildingParts";

const S = CONFIG.spiralStair;
const RAD = Math.PI / 180;

/** Treads from the top down: grid angle (degrees, 0 is +u, 90 is +w) and top height relative to the building base. */
export function spiralSteps(top: number, foot: number, from: number, sweep: number): { theta: number; y: number }[] {
  const n = Math.max(1, Math.round((top - foot) / S.riser));
  return Array.from({ length: n }, (_, i) => ({ theta: from + (sweep * i) / n, y: top - ((top - foot) * i) / n }));
}

export function addSpiralStair(m: MeshData, grid: number, st: SpiralStair, baseY: number, groundAt: (x: number, z: number) => number, color: readonly number[], treadColor: readonly number[]): void {
  const at = (theta: number, r: number): [number, number] =>
    gridPoint(grid, st.u + r * Math.cos(theta * RAD), st.w + r * Math.sin(theta * RAD));
  const foot = groundAt(...at(st.from + st.sweep, (st.inner + st.outer) / 2)) - baseY;
  const steps = spiralSteps(st.top, foot, st.from, st.sweep);
  const depth = st.outer - st.inner, mid = (st.inner + st.outer) / 2;
  const arc = Math.abs(st.sweep / steps.length) * RAD * st.outer * S.overlap; // wide enough to close at the outer edge
  for (const [i, { theta, y }] of steps.entries()) {
    const [x, z] = at(theta, mid), yaw = (grid + theta) * RAD;
    const y0 = Math.max(foot, y - S.tread * 2); // thin flight so the turn below keeps its headroom
    addBox(m, x, baseY + y0, z, arc, y - y0, depth, yaw, color);
    addBox(m, x, baseY + y, z, arc * 0.6, 0.03, depth, yaw, treadColor); // light tread face so the steps read in flat shading
    if (i < S.openTop || st.smoothCheek) continue; // no parapet at the top treads, they open onto the landing
    const [wx, wz] = at(theta, st.outer + S.wall / 2), wallLow = Math.max(foot - 0.3, y - S.tread * 2 - 0.3);
    addBox(m, wx, baseY + wallLow, wz, arc * (st.outer + S.wall) / st.outer, y + S.parapet - wallLow, S.wall, yaw, color);
  }
  if (st.smoothCheek) { // one continuous wall on the outer edge whose top slopes with the flight, from the top tread down to the foot
    const k = Math.max(2, steps.length * 2);
    const yAt = (f: number): number => st.top + S.parapet - (st.top - foot) * f;
    for (let i = 0; i < k; i++) {
      const f0 = i / k, f1 = (i + 1) / k, t0 = st.from + st.sweep * f0, t1 = st.from + st.sweep * f1;
      const p = (t: number, r: number, y: number): V => { const [x, z] = at(t, r); return [x, baseY + y, z]; };
      const lo = foot - 0.3, tm = (t0 + t1) / 2, [ox, oz] = gridPoint(grid + tm, 1, 0), out: V = [ox, 0, oz], inn: V = [-ox, 0, -oz];
      for (const a of st.innerCheek ? [st.outer, st.inner - S.wall] : [st.outer]) {
      for (const [r, n] of [[a + S.wall, out], [a, inn]] as const) {
        const q = [p(t0, r, lo), p(t1, r, lo), p(t1, r, yAt(f1)), p(t0, r, yAt(f0))];
        face(m, n === out ? q : [q[1]!, q[0]!, q[3]!, q[2]!], n, color);
      }
      face(m, [p(t0, a, yAt(f0)), p(t1, a, yAt(f1)), p(t1, a + S.wall, yAt(f1)), p(t0, a + S.wall, yAt(f0))], [0, 1, 0], color);
      }
    }
  }
  if (st.drum === false) return;
  const [cx, cz] = gridPoint(grid, st.u, st.w);
  addCylinder(m, cx, baseY + foot - 0.3, cz, st.inner + 0.02, st.top - foot + S.drumCap + 0.3, 16, color);
  addCylinder(m, cx, baseY + st.top + S.drumCap, cz, st.inner + 0.3, 0.25, 16, treadColor);
}
