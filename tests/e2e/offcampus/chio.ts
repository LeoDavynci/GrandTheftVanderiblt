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
  const [x, z] = gridPoint(59.3, u, w),
    [tx, tz] = gridPoint(59.3, a, b);
  return {
    name: "fit-chio-" + id,
    pos: [x, eye, z],
    target: [tx, h, tz],
    hour: 12,
    hfov,
  };
}
export const CHI_OMEGA_VIEWS = [
  photo(10, -435, 90, -441, 95, 1.8, 79, 2),
  photo(6164, -442.61, 125.31, -440.61, 112.7, 3.74, 76),
  photo(6165, -441.18, 128.94, -438.28, 113, 3.59, 91),
  photo(6166, -438.1, 120.8, -432.8, 112.7, 3.31, 76),
  photo(6167, -428, 128.91, -423.5, 110, 3.4, 71),
  photo(6168, -418.71, 129.39, -432.64, 110, 3.5, 62),
  photo(6091, -431.72, 61.47, -441.9, 96.3, 3.1, 67),
  photo(6188, -403.44, 82.94, -435, 95.1, 3.1, 52),
  photo(1, -444.9, 126.1, -440.96, 112.7, 3.48, 72),
  photo(2, -439, 105, -438.49, 104.14, 0, 68, 92),
  photo(3, -363, 105, -439, 105, 1, 65, 59),
  photo(7, -460, 105, -449, 105, 3, 83, 3),
  photo(8, -440, 82, -440, 96, 3.15, 78, 3),
  photo(9, -439.6, 120, -439.6, 113, 3.47, 67),
];
