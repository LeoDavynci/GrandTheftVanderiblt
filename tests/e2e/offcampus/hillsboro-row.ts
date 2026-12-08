import { toLocal } from "../../../shared/coords";
import type { View } from "../views";

// Hillsboro Village shop row (21st Ave S, west side). Eye-level views stand at the Street View pano positions saved in
// data/reference/hillsboro-row and look along the same heading. The west side is the Belcourt Theatre, so no rear views.
const pano = (angle: string, lat: number, lon: number, heading: number, aim = 4, reach = 20): View => {
  const { x, z } = toLocal({ lat, lon });
  const h = heading * Math.PI / 180;
  return { name: `fit-hillsboro-row-${angle}`, pos: [x, 2.5, z], target: [x + reach * Math.sin(h), aim, z + reach * Math.cos(h)] };
};
const row = toLocal({ lat: 36.13692, lon: -86.80105 }); // middle of the row

export const HILLSBORO_ROW_VIEWS: View[] = [
  pano("front-greenery", 36.1371164, -86.8007923, 270),
  pano("front-rj", 36.13701, -86.8008, 270),
  pano("front-tavern", 36.1368174, -86.8008314, 270),
  pano("belcourt-corner", 36.1366044, -86.8008584, 320),
  pano("north", 36.1374214, -86.8007507, 215, 3),
  { name: "fit-hillsboro-row-bird-front", pos: [row.x + 55, 40, row.z - 25], target: [row.x, 3, row.z] },
  { name: "fit-hillsboro-row-bird-top", pos: [row.x, 90, row.z + 0.5], target: [row.x, 0, row.z] },
];
