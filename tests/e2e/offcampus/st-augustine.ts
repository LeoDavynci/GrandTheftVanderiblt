import { gridPoint } from "../../../shared/grid";
import type { View } from "../views";

function camera(photo: number, u: number, w: number, targetU: number, targetW: number, aim: number): View {
  const [x, z] = gridPoint(59.2, u, w);
  const [tx, tz] = gridPoint(59.2, targetU, targetW);
  return { name: "fit-st-augustine-" + photo, pos: [x, 1.65, z], target: [tx, aim, tz] };
}

export const ST_AUGUSTINE_VIEWS = [
  camera(5858, -298, 15, -279, 15, 3.1),
  camera(5856, -295, 30, -280, 20, 3.3),
  camera(5860, -293, 3, -277, 12, 3),
  camera(5861, -286, 4, -276, 11, 2.5),
  camera(5862, -281, 0, -266, 5, 2.6),
  camera(5863, -246, -1, -265, 5, 2.7),
  camera(5865, -233, -1, -240, 6, 2.7),
  camera(5867, -230, 14, -243, 13, 2.9),
  camera(5869, -234, 26, -246, 21, 3),
];
