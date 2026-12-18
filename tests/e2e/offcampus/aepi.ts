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
  const [x, z] = gridPoint(58.1, u, w),
    [tx, tz] = gridPoint(58.1, a, b);
  return {
    name: "fit-aepi-" + id,
    pos: [x, eye, z],
    target: [tx, h, tz],
    hour: 12,
    hfov,
  };
}
export const AEPI_VIEWS = [
  photo(6021, -306, 63.4, -319, 67.8, 2.48, 70),
  photo(6023, -306, 84, -319, 72.7, 2.61, 68),
  photo(6036, -354.89, 105.17, -347.86, 98.67, 2.35, 76),
  photo(6038, -354.8, 84, -344, 76, 3.36, 70),
  photo(6039, -349.5, 81.3, -340, 84.9, 2.91, 81),
  photo(6040, -354.1, 80, -345, 74, 2.83, 70),
  photo(6043, -354, 58, -346, 65.4, 2.88, 78),
  photo(1, -315.45, 72.15, -319, 69.5, 4.32, 71),
  photo(2, -333, 69, -332.47, 68.15, 1, 54, 88),
  photo(3, -374, 70, -332, 70, 2, 72, 31),
  photo(7003, -340.1, 81.9, -345.9, 81.1, 1.44, 86, 2.25),
  photo(7004, -333.35, 80.1, -327.3, 81.05, 1.53, 83, 2.35),
  photo(7001, -341, 54, -336, 65, 3, 94),
  photo(7002, -348, 90, -334, 71, 3, 77, 18),
];
