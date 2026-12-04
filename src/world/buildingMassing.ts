// Photo-fit massing: turns a spec's volumes into walls, roofs and a tower. Pure math plus mesh writes, no Babylon.
import { CONFIG } from "../core/config";
import type { Massing, Volume } from "../../shared/buildingSpecs";
import { addFlatRoof, addGableRoof, addWalls, type Earcut, type GablePlan, type MeshData, type Pt } from "./buildingGeometry";
import { addArcWall, addEntranceStair, addPortal } from "./buildingParts2";
import { addClockTower, addParapet, addPlinthAndBands } from "./buildingParts";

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

export function addMassing(walls: MeshData, roofs: MeshData, mass: Massing, baseY: number, floorHeight: number, earcut: Earcut, groundAt: (x: number, z: number) => number = () => baseY): void {
  for (const v of mass.volumes) {
    const ring = volumeRing(mass.grid, v);
    const eaveY = baseY + v.eave;
    const floors = Math.max(1, Math.round(v.eave / floorHeight));
    const floorH = v.eave / floors;
    addWalls(walls, ring, baseY - CONFIG.terrain.buildingSkirt, eaveY, F.bayWidth, floorH);
    addPlinthAndBands(roofs, ring, baseY, eaveY, floorH, K.stone, true, true);
    if (v.roof === "gable") addGableRoof(roofs, volumePlan(mass.grid, v), eaveY, v.ridge ?? 4, M.slate);
    else addFlatRoof(roofs, ring, [], eaveY, F.roofFlat, earcut);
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
    addClockTower(roofs, { cx, cz, ax: s, az: c, half: 0, halfAcross: 0, rectangularity: 1 }, baseY, t.top, M.towerBrick, K.stone, K.white, K.slate);
  }
}
