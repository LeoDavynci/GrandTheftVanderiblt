import { gridPoint } from "../../../shared/grid";
import type { View } from "../views";

function camera(photo: number, u: number, w: number, targetU: number, targetW: number, aim: number): View {
  const [x, z] = gridPoint(59, u, w);
  const [tx, tz] = gridPoint(59, targetU, targetW);
  return { name: "fit-tri-delta-" + photo, pos: [x, 1.65, z], target: [tx, aim, tz] };
}

export const TRI_DELTA_VIEWS = [
  camera(5878, -298, -15.7, -280, -15.8, 2.85),
  camera(5879, -298, -24, -280, -19, 2.9),
  camera(5876, -294, 0, -279, -14, 2.8),
  camera(5881, -290, -34, -276, -22, 2.9),
  camera(5871, -253, -23.3, -265, -23.3, 2.6),
  camera(5872, -250, -32, -264, -20, 2.75),
  camera(5873, -248, -5, -264, -14, 2.9),
  camera(5874, -258, 2, -270, -5, 3.2),
];
