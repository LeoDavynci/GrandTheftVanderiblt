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
  const [x, z] = gridPoint(59.5, u, w),
    [tx, tz] = gridPoint(59.5, a, b);
  return {
    name: "fit-zta-" + id,
    pos: [x, eye, z],
    target: [tx, h, tz],
    hour: 12,
    hfov,
  };
}
export const ZTA_VIEWS = [
  photo(6053, -368, -5, -390, 22, 3.5, 72),
  photo(6066, -390, -10, -390, 22, 4.45, 69),
  photo(6067, -394, -5, -408, 22, 3.2, 76),
  photo(6072, -394, 7.5, -391, 22, 3.9, 78),
  photo(6073, -389, 9, -403, 23, 3.1, 79),
  photo(6076, -370, 43, -386, 48, 2, 76),
  photo(6078, -367, 60, -387, 43, 3.3, 79),
  photo(6079, -376.8, 64, -386, 55, 1.54, 82, 2.98),
  photo(6080, -377.9, 65.9, -386, 53, 4.34, 74, 2.3),
  photo(6084, -386.7, 64.5, -388.64, 53.9, 3.45, 79, 3.32),
  photo(6085, -392, 63, -402, 55, 2.3, 77, 2.3),
  photo(6086, -398, 62, -397, 51, 3.3, 81),
  photo(6087, -406, 62, -398, 48, 3.62, 77),
  photo(6116, -430, 6, -412, 22, 3, 77),
  photo(6119, -412, 10, -396, 21, 3.32, 79),
  photo(1, -390, 37.2, -389.9, 37.03, 1, 63, 73),
  photo(2, -353, 83, -390, 37, 2, 62, 38),
  photo(7, -388, 14, -387, 22, 2.5, 85),
  photo(8, -378, 38, -391, 38, 3.3, 114, 4),
];
