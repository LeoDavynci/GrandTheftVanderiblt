import { gridPoint } from "../../../shared/grid";
import type { View } from "../views";

function photo(
  id: number,
  u: number,
  w: number,
  a: number,
  b: number,
  h: number,
  hfov: number,
  eye = 1.68,
): View {
  const [x, z] = gridPoint(60.2, u, w),
    [tx, tz] = gridPoint(60.2, a, b);
  return {
    name: "fit-lss-" + id,
    pos: [x, eye, z],
    target: [tx, h, tz],
    hour: 12,
    hfov,
  };
}
export const LSS_VIEWS = [
  photo(6029, -319.8, 129.4, -331, 121.5, 4.8, 78),
  photo(6031, -328.7, 131.3, -336, 124.3, 4.65, 73),
  photo(6032, -350.6, 131.3, -340.2, 122, 4.45, 73),
  photo(6036, -350.8, 118.1, -344, 111.35, 2.35, 76),
  photo(1, -337, 114, -336.5, 113.13, 1, 62, 94),
  photo(2, -282, 66, -337, 114, 2, 59, 49),
  photo(7, -338, 97, -337, 108, 3.5, 91, 5),
  photo(9, -341, 92, -337.45, 100.2, 0.5, 86, 9.5),
  photo(8, -340, 143, -337, 124, 4.4, 62),
];
