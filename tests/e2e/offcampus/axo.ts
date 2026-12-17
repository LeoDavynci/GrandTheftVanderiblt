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
  const [x, z] = gridPoint(58.9, u, w),
    [tx, tz] = gridPoint(58.9, a, b);
  return {
    name: "fit-axo-" + id,
    pos: [x, eye, z],
    target: [tx, h, tz],
    hour: 12,
    hfov,
  };
}
export const AXO_VIEWS = [
  photo(6169, -419.01, 126.46, -418.35, 108.8, 3.25, 63),
  photo(6171, -411.76, 124.46, -415.62, 107, 3.65, 67),
  photo(6173, -402.15, 126.52, -414.64, 107, 3.04, 65),
  photo(6167, -428.89, 125.92, -422.71, 108, 3.34, 72),
  photo(6172, -402.31, 126.79, -405.91, 106, 3.38, 67),
  photo(6180, -405.7, 110.84, -410.11, 104.1, 3.07, 75),
  photo(6181, -408.12, 109.54, -416.2, 107.86, 2.46, 75),
  photo(6185, -407.75, 88.03, -415, 89.43, 2.41, 83),
  photo(6090, -432.85, 57.77, -417, 91, 2.16, 61),
  photo(1, -417, 102, -416.48, 101.14, 0, 65, 80),
  photo(2, -346, 101, -417, 101, 1, 69, 52),
  photo(7, -434, 103, -424, 103, 3.2, 98, 4),
  photo(8, -417, 77, -417, 90, 3.3, 76, 3),
  photo(9, -411.85, 112.04, -415, 106.5, 2.2, 88, 3.55),
];
