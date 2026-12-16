import { toLocal } from "../../../shared/coords";
import type { View } from "../views";

// Greek row on 24th Ave S (Tri Delt, Theta, KA, KD). Eye-level views stand at the snapped Street View pano positions saved in
// data/reference/greek-vandy and look along the same heading.
const pano = (angle: string, lat: number, lon: number, heading: number, aim = 4, reach = 20): View => {
  const { x, z } = toLocal({ lat, lon });
  const h = heading * Math.PI / 180;
  return { name: `fit-greek-vandy-${angle}`, pos: [x, 2.5, z], target: [x + reach * Math.sin(h), aim, z + reach * Math.cos(h)] };
};
const mid = toLocal({ lat: 36.14668, lon: -86.80555 }); // middle of the four houses

export const GREEK_VANDY_VIEWS: View[] = [
  // Ground-level camera matches for the Phi Psi exterior survey.
  { name: "fit-greek-vandy-pkp-5888", pos: [-277.9, 1.75, -167.7], target: [-291.9, 3.6, -155.8] },
  { name: "fit-greek-vandy-pkp-5889", pos: [-300.2, 1.7, -177.1], target: [-295.7, 3.55, -156] },
  { name: "fit-greek-vandy-pkp-5894", pos: [-320.1, 1.65, -162.9], target: [-305.7, 2.75, -155.1] },
  { name: "fit-greek-vandy-pkp-5883", pos: [-266.77, 1.63, -136.63], target: [-283.14, 2.22, -146.28] },
  { name: "fit-greek-vandy-pkp-5884", pos: [-263.92, 1.7, -139.17], target: [-282.64, 2.72, -141.3] },
  { name: "fit-greek-vandy-pkp-5897", pos: [-328.92, 1.7, -151.7], target: [-304.57, 2.95, -147.53] },
  { name: "fit-greek-vandy-pkp-rear", pos: [-305.98, 2.4, -135.53], target: [-300.47, 2.6, -142.72] },
  { name: "fit-greek-vandy-pkp-court", pos: [-310.35, 10, -170.87], target: [-311.15, 0.7, -157.92] },
  { name: "fit-greek-vandy-pkp-patio", pos: [-271.14, 8.65, -144.9], target: [-280.41, 1.5, -141.12] },
  { name: "fit-greek-vandy-pkp-pong", pos: [-280.01, 2.56, -144.09], target: [-281.65, 1.24, -140.24] },
  { name: "fit-greek-vandy-pkp-chairs", pos: [-285.5, 2.35, -141.39], target: [-282.07, 1.34, -136.82] },
  { name: "fit-greek-vandy-pkp-5891", pos: [-312.9, 1.65, -178.25], target: [-302.58, 3.1, -158.58] },
  { name: "fit-greek-vandy-pkp-5895", pos: [-325.8, 1.65, -162.67], target: [-306.27, 2.55, -154.39] },
  { name: "fit-greek-vandy-pkp-gate", pos: [-322.7, 1.65, -163.95], target: [-307.28, 1.9, -154.65] },
  { name: "fit-greek-vandy-pkp-benches", pos: [-317.94, 3.5, -154.42], target: [-307.13, 1.65, -154.91] },
  { name: "fit-greek-vandy-pkp-join", pos: [-287.24, 2.5, -151.09], target: [-281.41, 1.15, -151.07] },
  { name: "fit-greek-vandy-pkp-5893", pos: [-321.22, 1.65, -174.15], target: [-303.17, 2.3, -159.53] },
  pano("trid-front", 36.1469666, -86.8057624, 59),
  pano("trid-northwest", 36.1471221, -86.8058747, 110),
  pano("trid-rear", 36.1473073, -86.8051639, 239),
  pano("theta-front", 36.1465298, -86.8054363, 59),
  pano("theta-south", 36.146306, -86.8052589, 20),
  pano("kd-ka-southeast", 36.146306, -86.8052589, 262),
  pano("kd-front", 36.1464566, -86.805374, 239),
  pano("ka-front", 36.1467478, -86.8056225, 239),
  pano("ka-north", 36.1466901, -86.805943, 160),
  pano("kd-south", 36.146146, -86.805636, 25),
  { name: "fit-greek-vandy-bird-top", pos: [mid.x, 120, mid.z - 0.5], target: [mid.x, 0, mid.z] },
  { name: "fit-greek-vandy-bird-oblique", pos: [mid.x + 70, 55, mid.z + 40], target: [mid.x, 4, mid.z] },
];
