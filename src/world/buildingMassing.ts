// Photo-fit massing: turns a spec's volumes into walls, roofs and a tower. Pure math plus mesh writes, no Babylon.
import { CONFIG } from "../core/config";
import type { Massing, Volume } from "../../shared/buildingSpecs";
import { addFlatRoof, addGableRoof, addWalls, tri, vert, type Earcut, type GablePlan, type MeshData, type Pt, type V } from "./buildingGeometry";
import { addArcWall, addEntranceStair, addPortal } from "./buildingParts2";
import { addBand, addClockTower, addParapet, addPlinthAndBands } from "./buildingParts";

const F = CONFIG.facade;
const K = CONFIG.landmarkParts;
const M = CONFIG.massing;
const RAD = Math.PI / 180;

/** Grid point to local x,z. u runs along the grid bearing, w runs 90 degrees clockwise from it. */
export function gridPoint(grid: number, u: number, w: number): Pt {
  const s = Math.sin(grid * RAD), c = Math.cos(grid * RAD);
  return [u * s + w * c, u * c - w * s];
}

export function volumeRing(grid: number, v: Volume): Pt[] {
  return [gridPoint(grid, v.u[0], v.w[0]), gridPoint(grid, v.u[1], v.w[0]), gridPoint(grid, v.u[1], v.w[1]), gridPoint(grid, v.u[0], v.w[1])];
}

export function volumePlan(grid: number, v: Volume): GablePlan {
  const alongU = v.ridgeAlong === "u";
  const [cx, cz] = gridPoint(grid, (v.u[0] + v.u[1]) / 2, (v.w[0] + v.w[1]) / 2);
  const [ax, az] = alongU ? gridPoint(grid, 1, 0) : gridPoint(grid, 0, 1);
  const du = (v.u[1] - v.u[0]) / 2, dw = (v.w[1] - v.w[0]) / 2;
  return { cx, cz, ax, az, half: alongU ? du : dw, halfAcross: alongU ? dw : du, rectangularity: 1 };
}

/** Hipped roof over a gable plan: four slopes, ridge shortened by the half width at both ends (45 degree hips). */
export function addHipRoof(m: MeshData, p: GablePlan, eaveY: number, ridgeH: number, rgba: readonly number[], overhang = 0.3): void {
  const px = -p.az, pz = p.ax;
  const L = p.half + overhang, W = p.halfAcross + overhang, R = Math.max(0, L - W);
  const pt = (s: number, t: number, y: number, len = L): V => [p.cx + p.ax * len * s + px * W * t, y, p.cz + p.az * len * s + pz * W * t];
  const ry = eaveY + ridgeH;
  const face = (pts: V[]): void => {
    const [a, b, c] = pts as [V, V, V];
    const u: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v: V = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n: V = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1;
    n = [n[0] / l, n[1] / l, n[2] / l];
    if (n[1] < 0) n = [-n[0], -n[1], -n[2]];
    const ids = pts.map((q) => vert(m, q, n, [0, 0], rgba));
    for (let i = 1; i + 1 < ids.length; i++) tri(m, ids[0]!, ids[i]!, ids[i + 1]!, n);
  };
  for (const t of [-1, 1]) face([pt(-1, t, eaveY), pt(1, t, eaveY), pt(1, 0, ry, R), pt(-1, 0, ry, R)]);
  for (const s of [-1, 1]) face([pt(s, -1, eaveY), pt(s, 1, eaveY), pt(s, 0, ry, R)]);
}

export function addMassing(walls: MeshData, roofs: MeshData, mass: Massing, baseY: number, floorHeight: number, earcut: Earcut, groundAt: (x: number, z: number) => number = () => baseY): void {
  for (const v of mass.volumes) {
    const ring = volumeRing(mass.grid, v);
    const eaveY = baseY + v.eave;
    const floors = Math.max(1, Math.round(v.eave / floorHeight));
    const floorH = v.eave / floors;
    addWalls(walls, ring, baseY - CONFIG.terrain.buildingSkirt, eaveY, F.bayWidth, floorH);
    addBand(roofs, ring, baseY - 0.3, baseY + M.baseH, K.bandOut * 1.6, M.baseStone); // gray stone base course
    addPlinthAndBands(roofs, ring, baseY, eaveY, floorH, K.stone, false, true);
    if (v.roof === "gable") addGableRoof(roofs, volumePlan(mass.grid, v), eaveY, v.ridge ?? 4, M.slate);
    else if (v.roof === "hip") addHipRoof(roofs, volumePlan(mass.grid, v), eaveY, v.ridge ?? 4, M.slate);
    else addFlatRoof(roofs, ring, [], eaveY, M.flatRoof, earcut);
    if (v.parapet) addParapet(roofs, ring, eaveY, K.stone);
  }
  const st = mass.stair;
  if (st) { // front wall faces +u, so the front normal is the u axis and the wall runs along w
    const [cx, cz] = gridPoint(mass.grid, st.u, st.w), [nx, nz] = gridPoint(mass.grid, 1, 0), [ax, az] = gridPoint(mass.grid, 0, 1);
    const plan: GablePlan = { cx, cz, ax, az, half: st.width * 2 /* stair width is a quarter of the wall width */, halfAcross: 0, rectangularity: 1, front: [nx, nz] };
    const steps = addEntranceStair(roofs, plan, baseY, K.plinthH, K.stone);
    if (mass.portal) addPortal(roofs, plan, baseY, steps * CONFIG.landmarkParts2.stair.rise, K.stone);
  }
  if (mass.arc) {
    const [cx, cz] = gridPoint(mass.grid, mass.arc.u, mass.arc.w), [nx, nz] = gridPoint(mass.grid, 1, 0);
    addArcWall(roofs, cx, cz, nx, nz, mass.arc.radius, groundAt, K.stone);
  }
  const t = mass.tower;
  if (t) {
    const [cx, cz] = gridPoint(mass.grid, t.u, t.w);
    const s = Math.sin(mass.grid * RAD), c = Math.cos(mass.grid * RAD);
    addClockTower(roofs, { cx, cz, ax: s, az: c, half: 0, halfAcross: 0, rectangularity: 1 }, baseY, t.top, M.towerBrick, K.stone, K.white, K.slate, true);
  }
}
