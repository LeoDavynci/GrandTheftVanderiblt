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
  photo(6021, -304, 64, -319, 67.7, 2.49, 77),
  photo(6023, -306, 84, -322, 71.5, 3.08, 73),
  photo(6036, -355.79, 108.29, -344, 96, 3.2, 78),
  photo(6038, -355.5, 86, -344, 76, 3.25, 75),
  photo(6039, -351.2, 82.35, -340, 83.65, 3.05, 80),
  photo(6040, -354.1, 82.2, -345, 74, 2.15, 70),
  photo(6043, -354, 58, -346, 64.6, 2.35, 81),
  photo(1, -315.8, 71.1, -319, 69.25, 3.63, 79),
  photo(2, -333, 69, -332.47, 68.15, 1, 54, 88),
  photo(3, -374, 70, -332, 70, 2, 72, 31),
  photo(7003, -340.1, 81.9, -345.9, 81.1, 1.44, 86, 2.25),
  photo(7004, -333.35, 80.1, -327.3, 81.05, 1.53, 83, 2.35),
  photo(7001, -341, 54, -336, 65, 3, 94),
  photo(7002, -348, 90, -334, 71, 3, 77, 18),
];
