import { gridPoint } from "../../../shared/grid";
import type { View } from "../views";

function camera(photo: number, u: number, w: number, targetU: number, targetW: number, aim: number): View {
  const [x, z] = gridPoint(59.2, u, w);
  const [tx, tz] = gridPoint(59.2, targetU, targetW);
  return { name: "fit-st-augustine-" + photo, pos: [x, 1.65, z], target: [tx, aim, tz] };
}

export const ST_AUGUSTINE_VIEWS = [
  camera(5858, -293, 17.4, -280, 16, 3.75),
  camera(5856, -290, 31, -280, 22, 3.45),
  camera(5860, -293, 2, -280, 10, 3.2),
  camera(5861, -291.6, 4.4, -279, 10.9, 3.25),
  camera(5862, -277, 1.4, -269, 5, 3.1),
  camera(5863, -251, 0.15, -259, 4, 2.6),
  camera(5865, -235, 0.6, -239, 4.7, 2.28),
  camera(5867, -235, 12.7, -243, 11.7, 2.1),
  camera(5869, -234, 27.2, -243, 24, 2.45),
  camera(58690, -233.6, 27.35, -243, 24.4, 1.96),
];
