import { toGrid } from "../../shared/grid";

// Exclude ambient scatter only. Fitted shrubs and individually planted trees bypass this filter.
export function inGreekRow(x: number, z: number): boolean {
  const [u, w] = toGrid(58.6, x, z);
  return u >= -490 && u <= -237 && w >= -57 && w <= 122;
}
