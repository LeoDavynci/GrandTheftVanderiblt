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
  const [x, z] = gridPoint(58, u, w),
    [tx, tz] = gridPoint(58, a, b);
  return {
    name: "fit-bcm-" + id,
    pos: [x, eye, z],
    target: [tx, h, tz],
    hour: 12,
    hfov,
  };
}
export const BCM_VIEWS = [
  photo(6033, -356, 119, -367, 101, 2.27, 79),
  photo(6034, -357, 110.7, -367, 101, 2.01, 72),
  photo(6035, -357, 106, -360, 96, 2.53, 81),
  photo(6041, -355.7, 75.5, -361, 81.2, 2.28, 79, 2.18),
  photo(6042, -357, 73.8, -367, 78.2, 2.38, 75, 2.1),
  photo(6077, -359.6, 54, -370, 80, 2.36, 74),
  photo(6081, -380, 59, -371, 78, 2.44, 73),
  photo(6175, -390, 115, -372, 101, 2.2, 74),
  photo(6177, -376, 116, -371, 102, 2.03, 81),
  photo(6190, -387.2, 72, -378, 81, 2.48, 71),
  photo(6191, -389, 66, -368, 76, 2.55, 87),
  photo(1, -371, 91, -370.47, 90.15, 1, 63, 95),
  photo(2, -296, 109, -371, 91, 2, 61, 52),
  { ...photo(9, -375.4, 106.5, -375.6, 101, 1.42, 65, 1.75), hour: 0.2 },
  { ...photo(10, -367.7, 74.7, -365.4, 81, 2.55, 65, 2.8), hour: 0.57 },
  photo(11, -374.9, 75.3, -376.85, 81, 2.55, 63, 3.1),
  photo(7, -397, 98, -381, 91, 2.4, 86, 4),
  photo(8, -362, 72, -365, 78, 2.02, 84, 3.65),
];
