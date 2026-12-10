import { gridPoint } from "../../shared/grid";
import { WEST_END_TOWER } from "../../shared/westEndTower";
import { ZEPPOS } from "../../shared/zepposFit";
import { CONFIG } from "../core/config";
import { buildingBase } from "../world/buildingBase";

export interface HeliPad { x: number; y: number; z: number; yaw: number; cx: number; cz: number }

/** Pure: where the helicopter parks, on the flat octagonal deck of the Zeppos tower (the roof balcony the hatch climbs to). cx, cz is the deck center, where a pilot steps out. */
export function zepposHeliPad(footprint: readonly [number, number][], heightAt: (x: number, z: number) => number): HeliPad {
  const H = CONFIG.helicopter, [u, w] = WEST_END_TOWER.center;
  const [x, z] = gridPoint(ZEPPOS.grid, u + H.padDu, w + H.padDw), [cx, cz] = gridPoint(ZEPPOS.grid, u, w);
  return { x, z, cx, cz, y: buildingBase(footprint, heightAt).baseY + WEST_END_TOWER.deck, yaw: Math.atan2(cx - x, cz - z) + Math.PI }; // nose out, tail to the deck center
}
