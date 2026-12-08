import { toLocal } from "../../../shared/coords";
import type { View } from "../views";

// Greek row south-west end (Sigma Chi, Chi Omega, Alpha Chi Omega, Alpha Delta Pi) on Vanderbilt Pl. Eye-level views stand at
// the Street View pano positions saved in data/reference/greek-north and look along the same heading.
const pano = (angle: string, lat: number, lon: number, heading: number, aim = 4, reach = 25): View => {
  const { x, z } = toLocal({ lat, lon });
  const h = heading * Math.PI / 180;
  return { name: `fit-greek-north-${angle}`, pos: [x, 2.5, z], target: [x + reach * Math.sin(h), aim, z + reach * Math.cos(h)] };
};
const row = toLocal({ lat: 36.14541, lon: -86.80635 }); // middle of the block

export const GREEK_NORTH_VIEWS: View[] = [
  pano("sigmachi-corner", 36.1449351, -86.8067817, 20),
  pano("sigmachi-west", 36.145183, -86.8069664, 60, 3, 15),
  pano("sigmachi-front", 36.1450385, -86.806474, 315),
  pano("chiomega-front", 36.1451291, -86.8062946, 330),
  pano("chiomega-sigmachi", 36.1451291, -86.8062946, 310),
  pano("axo-front", 36.1452708, -86.8060095, 335),
  pano("adpi-front", 36.145365, -86.8058193, 330),
  pano("adpi-east", 36.1455067, -86.8055313, 285, 4, 40),
  { name: "fit-greek-north-bird-front", pos: [row.x + 20, 45, row.z - 60], target: [row.x, 3, row.z] },
  { name: "fit-greek-north-bird-top", pos: [row.x, 110, row.z + 0.5], target: [row.x, 0, row.z] },
];
