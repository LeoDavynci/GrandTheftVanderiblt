// Ribbon windows whose glass leans out at the top (opt-in Massing.canted, the Medical Center North Round Wing).
import type { CantedWindow, SlabTone } from "../../shared/buildingSpecs";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";
import { tri, vert, type MeshData, type V } from "./buildingGeometry";

const M = CONFIG.massing;
const C = M.canted;

export interface CantedQuad { corners: V[]; tone: SlabTone }

/**
 * Pure: the glass, frame bars and side cheeks of one canted window, in grid space [u, height, w].
 * The sill sits on the wall face and the head stands `lean` further out.
 */
export function cantedQuads(win: CantedWindow): CantedQuad[] {
  const a = win.facing * Math.PI / 180, out = [Math.cos(a), Math.sin(a)] as const, along = [-Math.sin(a), Math.cos(a)] as const;
  /** t runs along the face from the window centre, f up it from sill (0) to head (1), proud lifts off the glass. */
  const at = (t: number, f: number, proud = 0): V => {
    const r = win.lean * f + proud;
    return [win.u + out[0] * r + along[0] * t, win.y + win.height * f, win.w + out[1] * r + along[1] * t];
  };
  const quad = (t0: number, t1: number, f0: number, f1: number, proud: number, tone: SlabTone): CantedQuad =>
    ({ corners: [at(t0, f0, proud), at(t1, f0, proud), at(t1, f1, proud), at(t0, f1, proud)], tone });
  const half = win.width / 2, bar = C.bar / 2, rail = C.bar / win.height;
  const uprights = Array.from({ length: win.panes + 1 }, (_, i) => {
    const t = Math.max(-half + bar, Math.min(half - bar, -half + (win.width * i) / win.panes));
    return quad(t - bar, t + bar, 0, 1, C.proud, "white");
  });
  // The wedge each side between the upright wall and the leaning glass.
  const cheeks = [-half, half].map((t): CantedQuad => {
    const wallHead: V = [win.u + along[0] * t, win.y + win.height, win.w + along[1] * t];
    return { corners: [at(t, 0), at(t, 1), wallHead], tone: "mcnCream" };
  });
  return [
    quad(-half, half, 0, 1, 0, "olinGlass"),
    quad(-half, half, 0, rail, C.proud * 2, "white"),
    quad(-half, half, 1 - rail, 1, C.proud * 2, "white"),
    ...uprights,
    ...cheeks,
  ];
}

export function addCantedWindow(mesh: MeshData, grid: number, win: CantedWindow, baseY: number): void {
  const world = ([u, y, w]: V): V => {
    const [x, z] = gridPoint(grid, u, w);
    return [x, baseY + y, z];
  };
  const a = win.facing * Math.PI / 180;
  const [cx, cz] = gridPoint(grid, win.u - Math.cos(a), win.w - Math.sin(a)); // a point behind the wall, to point normals away from
  const inside: V = [cx, baseY + win.y + win.height / 2, cz];
  for (const q of cantedQuads(win)) {
    const p = q.corners.map(world);
    const e = [0, 1, 2].map((i) => p[1]![i]! - p[0]![i]!), f = [0, 1, 2].map((i) => p[p.length - 1]![i]! - p[0]![i]!);
    const n: V = [e[1]! * f[2]! - e[2]! * f[1]!, e[2]! * f[0]! - e[0]! * f[2]!, e[0]! * f[1]! - e[1]! * f[0]!];
    const mid = [0, 1, 2].map((i) => p.reduce((sum, c) => sum + c[i]!, 0) / p.length - inside[i]!);
    const flip = n[0] * mid[0]! + n[1] * mid[1]! + n[2] * mid[2]! < 0 ? -1 : 1, size = (Math.hypot(...n) || 1) * flip;
    const normal: V = [n[0] / size, n[1] / size, n[2] / size];
    const ids = p.map((v) => vert(mesh, v, normal, [0, 0], M.tones[q.tone]));
    for (let i = 2; i < ids.length; i++) tri(mesh, ids[0]!, ids[i - 1]!, ids[i]!, normal);
  }
}
