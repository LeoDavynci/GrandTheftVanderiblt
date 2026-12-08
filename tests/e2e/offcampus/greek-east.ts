import { toLocal } from "../../../shared/coords";
import type { View } from "../views";

// Greek row east block (Beta, Lambda Chi, AEPi, Kappa Sigma). Eye-level views stand at the Street View pano positions saved in
// data/reference/greek-east and look along the same heading.
const pano = (angle: string, lat: number, lon: number, heading: number, aim = 4, reach = 30): View => {
  const { x, z } = toLocal({ lat, lon });
  const h = heading * Math.PI / 180;
  return { name: `fit-greek-east-${angle}`, pos: [x, 2.5, z], target: [x + reach * Math.sin(h), aim, z + reach * Math.cos(h)] };
};
const mid = toLocal({ lat: 36.14610, lon: -86.80510 }); // middle of the block

export const GREEK_EAST_VIEWS: View[] = [
  pano("beta-south", 36.1458921, -86.8046913, 340),
  pano("beta-east-far", 36.1460217, -86.8042017, 290, 3, 60),
  pano("beta-east-near", 36.1462, -86.80445, 250),
  pano("kappasig-southeast", 36.1457614, -86.8050381, 320),
  pano("lambdachi-south", 36.1457614, -86.8050381, 0, 5, 60),
  pano("kappasig-southwest", 36.145603, -86.8053376, 30),
  pano("aepi-southwest", 36.1454598, -86.8056268, 8, 4, 50),
  { name: "fit-greek-east-bird-south", pos: [mid.x + 30, 45, mid.z - 75], target: [mid.x, 3, mid.z] },
  { name: "fit-greek-east-bird-top", pos: [mid.x, 110, mid.z + 0.5], target: [mid.x, 0, mid.z] },
];
