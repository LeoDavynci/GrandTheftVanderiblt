// Tensile shade sails (opt-in Massing.sails): a thin curved membrane between high corner points, on masts.
import type { Sail } from "../../shared/buildingSpecs";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";
import { tri, vert, type MeshData, type V } from "./buildingGeometry";
import { addCylinder } from "./buildingParts";

const M = CONFIG.massing;
const S = M.sail;

/** Pure: the membrane edge between the corners, each side pulled toward the middle like a tensioned hem. */
export function sailOutline(corners: readonly V[], sag: number, segments: number): { centre: V; rim: V[] } {
  const centre = [0, 1, 2].map((i) => corners.reduce((sum, c) => sum + c[i]!, 0) / corners.length) as V;
  const rim = corners.flatMap((a, k) => {
    const b = corners[(k + 1) % corners.length]!;
    return Array.from({ length: segments }, (_, j): V => {
      const t = j / segments, pull = sag * 4 * t * (1 - t);
      return [0, 1, 2].map((i) => {
        const p = a[i]! + (b[i]! - a[i]!) * t;
        return p + (centre[i]! - p) * pull;
      }) as V;
    });
  });
  return { centre, rim };
}

export function addSail(mesh: MeshData, grid: number, sail: Sail, baseY: number): void {
  const corners = sail.points.map(([u, w, y]): V => {
    const [x, z] = gridPoint(grid, u, w);
    return [x, baseY + y, z];
  });
  const { centre, rim } = sailOutline(corners, S.sag, S.segments);
  const color = M.tones[sail.tone ?? "zerfossSail"];
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i]!, b = rim[(i + 1) % rim.length]!;
    const e = [a[0] - centre[0], a[1] - centre[1], a[2] - centre[2]], f = [b[0] - centre[0], b[1] - centre[1], b[2] - centre[2]];
    let n: V = [e[1]! * f[2]! - e[2]! * f[1]!, e[2]! * f[0]! - e[0]! * f[2]!, e[0]! * f[1]! - e[1]! * f[0]!];
    const size = (Math.hypot(...n) || 1) * (n[1] < 0 ? -1 : 1);
    n = [n[0] / size, n[1] / size, n[2] / size];
    for (const side of [1, -1]) { // both faces: it is seen from the deck below and from above
      const normal: V = [n[0] * side, n[1] * side, n[2] * side];
      const [p, q, r] = [centre, a, b].map((v) => vert(mesh, v, normal, [0, 0], color));
      tri(mesh, p!, q!, r!, normal);
    }
  }
  for (const [x, y, z] of corners) {
    const foot = baseY + sail.foot;
    addCylinder(mesh, x, foot, z, S.mast, y - foot + S.mastOver, S.mastSegments, M.tones.iron);
  }
}
