import { gridPoint } from "../../shared/grid";
import { WEST_END_TOWER } from "../../shared/westEndTower";
import { ZEPPOS } from "../../shared/zepposFit";
import { CONFIG } from "../core/config";
import { buildingBase } from "../world/buildingBase";

type RoofPad = { grid: number; u: number; w: number; top: number; yawDeg: number };

export interface HeliPad { x: number; y: number; z: number; yaw: number; cx: number; cz: number }

/** Pure: where the helicopter parks, on the flat octagonal deck of the Zeppos tower (the roof balcony the hatch climbs to). cx, cz is the deck center, where a pilot steps out. */
export function zepposHeliPad(footprint: readonly [number, number][], heightAt: (x: number, z: number) => number): HeliPad {
  const H = CONFIG.helicopter, [u, w] = WEST_END_TOWER.center;
  const [x, z] = gridPoint(ZEPPOS.grid, u + H.padDu, w + H.padDw), [cx, cz] = gridPoint(ZEPPOS.grid, u, w);
  return { x, z, cx, cz, y: buildingBase(footprint, heightAt).baseY + WEST_END_TOWER.deck, yaw: Math.atan2(cx - x, cz - z) + Math.PI }; // nose out, tail to the deck center
}

/** Pure: a pad in the middle of a flat roof block (CONFIG.helicopter.pads): grid u, w in the building's fit grid, top meters above its base. */
export function roofHeliPad(footprint: readonly [number, number][], heightAt: (x: number, z: number) => number, p: RoofPad): HeliPad {
  const [x, z] = gridPoint(p.grid, p.u, p.w), [ux, uz] = gridPoint(p.grid, 1, 0);
  return { x, z, cx: x, cz: z, y: buildingBase(footprint, heightAt).baseY + p.top, yaw: Math.atan2(ux, uz) + (p.yawDeg * Math.PI) / 180 };
}
