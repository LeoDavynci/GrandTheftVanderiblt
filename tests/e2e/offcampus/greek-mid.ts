import { toLocal } from "../../../shared/coords";
import type { View } from "../views";

// Greek row middle block. Views stand on the bearing of each Google Earth 3D reference in data/reference/greek-mid
// (heading h looks from the opposite side), at eye height, aimed at the house centre.
const HOUSES = {
  pibetaphi: { lat: 36.146669, lon: -86.806676 },
  sigmanu: { lat: 36.146515, lon: -86.806911 },
  zta: { lat: 36.146149, lon: -86.806376 },
  nphc: { lat: 36.146283, lon: -86.806167 },
};

const look = (house: keyof typeof HOUSES, angle: string, heading: number, dist: number, y = 2.5, aim = 4): View => {
  const c = toLocal(HOUSES[house]);
  const h = heading * Math.PI / 180;
  return { name: `fit-greek-mid-${house}-${angle}`, pos: [c.x - dist * Math.sin(h), y, c.z - dist * Math.cos(h)], target: [c.x, aim, c.z] };
};
// Street View 2017 pano on the old street, same spot and heading as the sv2017 references.
const pano = (angle: string, heading: number, aim = 4, reach = 20): View => {
  const { x, z } = toLocal({ lat: 36.1464074, lon: -86.8065409 });
  const h = heading * Math.PI / 180;
  return { name: `fit-greek-mid-${angle}`, pos: [x, 2.5, z], target: [x + reach * Math.sin(h), aim, z + reach * Math.cos(h)] };
};
const mid = toLocal({ lat: 36.14638, lon: -86.80654 });

export const GREEK_MID_VIEWS: View[] = [
  pano("pibetaphi-front", 330),
  look("pibetaphi", "ne", 220, 30),
  look("sigmanu", "front", 330, 28),
  pano("sigmanu-east", 275, 3),
  look("zta", "nw", 130, 30),
  look("zta", "south", 330, 32),
  look("nphc", "west", 105, 32),
  look("nphc", "front", 150, 30),
  look("nphc", "ne", 240, 48, 24, 6), // raised: Kappa Alpha blocks the ground view
  { name: "fit-greek-mid-bird-ssw", pos: [mid.x - 70, 75, mid.z - 120], target: [mid.x, 0, mid.z] },
  { name: "fit-greek-mid-bird-zta-nw", pos: [mid.x - 30, 45, mid.z + 35], target: [mid.x + 15, 3, mid.z - 25] },
  { name: "fit-greek-mid-bird-top", pos: [mid.x, 140, mid.z + 0.5], target: [mid.x, 0, mid.z] },
];
