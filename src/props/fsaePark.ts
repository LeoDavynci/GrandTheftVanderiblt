import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";

/** Pure: where the FSAE car waits outside Featheringill, in world x, z, and its yaw (0 north, clockwise), from CONFIG.fsae.park. */
export function fsaeParkSpot(): { x: number; z: number; yaw: number } {
  const P = CONFIG.fsae.park, [x, z] = gridPoint(P.grid, P.u, P.w), [ex, ez] = gridPoint(P.grid, 0, 1);
  return { x, z, yaw: Math.atan2(ex, ez) + (P.yawDeg * Math.PI) / 180 }; // +w runs along the south front
}
