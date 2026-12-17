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
    name: "fit-nphc-" + id,
    pos: [x, eye, z],
    target: [tx, h, tz],
    hour: 12,
    hfov,
  };
}
export const NPHC_VIEWS = [
  photo(6044, -353.35, 62.74, -365, 46, 5, 78),
  photo(6045, -351, 45, -360.5, 41, 6.3, 84),
  photo(6046, -349, 46, -360, 37.8, 6.2, 91),
  photo(6047, -352.7, 41, -357.5, 29, 3.78, 89),
  photo(6048, -354, 50.3, -368, 50.15, 3.55, 86),
  photo(6049, -356, 11, -361, 19, 5.1, 96),
  photo(6050, -361.65, 3.6, -368, 15, 5.5, 79),
  photo(6052, -367, -6, -368, 15, 5.4, 77),
  photo(6071, -379.85, 1.8, -376.8, 16, 2.8, 70),
  photo(6083, -384, 58, -371, 42, 5.1, 65, 3.25),
  photo(7001, -386, 59, -368, 31, 4, 65, 40),
  photo(7002, -348, 31, -359.75, 31.5, 5.6, 96),
];
