import { gridPoint } from "../../../shared/grid";
import type { View } from "../views";

function camera(photo: number | string, u: number, w: number, targetU: number, targetW: number, aim: number): View {
  const [x, z] = gridPoint(58.9, u, w);
  const [tx, tz] = gridPoint(58.9, targetU, targetW);
  return { name: "fit-kappa-delta-" + photo, pos: [x, 1.65, z], target: [tx, aim, tz] };
}

export const KAPPA_DELTA_VIEWS = [
  camera(5904, -351, 31, -343, 37, 3.1),
  camera(5905, -351, 34, -344, 39, 3.2),
  camera(5906, -353, 32, -343, 38, 3.1),
  camera(5907, -351, 49.6, -340, 50, 3.2),
  camera(5908, -354, 44, -343, 43.7, 3.15),
  camera(5909, -354, 62, -340, 54, 3.1),
  camera(5910, -346, 66, -339, 57, 3),
  camera(5911, -316, 60, -326, 50, 2.7),
  camera(5912, -311.5, 48, -326, 48, 2.7),
  camera(5913, -311, 36, -326, 44, 2.7),
  camera("north-return", -321, 36.2, -324.6, 41, 1.45),
  camera("south-return", -321, 59.5, -324.6, 54, 1.5),
  camera("ramp", -315.2, 45, -324.8, 45, 0.9),
  camera(5915, -315, 30, -327, 40, 2.7),
];
