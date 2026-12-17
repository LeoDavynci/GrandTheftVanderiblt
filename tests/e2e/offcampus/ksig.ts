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
    name: "fit-ksig-" + id,
    pos: [x, eye, z],
    target: [tx, h, tz],
    hour: 12,
    hfov,
  };
}
export const KSIG_VIEWS = [
  photo(6022, -303, 85, -309.9, 96, 2.88, 76),
  photo(6024, -302.5, 99, -306.6, 103, 3.95, 96),
  photo(6025, -296.7, 113.6, -306, 120.15, 3.4, 75),
  photo(6026, -295.8, 116.4, -306, 114.6, 3.22, 81),
  photo(6027, -297.4, 114.8, -306, 123.9, 3.24, 72),
  photo(6028, -298.9, 125.8, -308, 123.53, 3.63, 75),
  photo(6030, -326.6, 126, -324.4, 115, 2.53, 77),
  photo(1, -314, 111, -313.5, 110.13, 1, 51, 95),
  photo(2, -264, 76, -314, 111, 2, 68, 40),
  photo(7001, -327, 91, -314, 107, 3, 80, 13),
  photo(7002, -312, 140, -312, 125, 3, 73),
  photo(7003, -327.6, 106, -327.6, 97, 0.4, 82, 6.8),
  photo(7004, -326, 108, -326, 96.5, 1.3, 77),
];
