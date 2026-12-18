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
  const [x, z] = gridPoint(60.4, u, w),
    [tx, tz] = gridPoint(60.4, a, b);
  return {
    name: "fit-kkg-" + id,
    pos: [x, eye, z],
    target: [tx, h, tz],
    hour: 12,
    hfov,
  };
}
export const KKG_VIEWS = [
  photo(6113, -453, 18, -446, -12, 2.65, 78),
  photo(6122, -411.2, 12.9, -441, -15, 2.6, 72),
  photo(6130, -425.7, -52.4, -446, -29, 3.13, 70),
  photo(6131, -429, -49.2, -447, -29, 3, 67),
  photo(6135, -457, -47, -449.5, -29, 3.25, 68),
  photo(6060, -401.42, -52.12, -430, -50, 2.5, 80),
  photo(1, -448, 3.7, -446.9, -13, 2.42, 76),
  photo(2, -446, -20, -445.51, -20.87, 1, 55, 88),
  photo(3, -485, -60, -446, -20, 2, 71, 47),
  photo(7001, -430, -20, -437, -21, 3, 104),
  photo(7002, -464, -19, -457, -20, 3, 105),
  photo(7003, -437.8, -5, -439.1, -14, 1.64, 68),
  photo(7005, -457.3, -28.46, -450, -28.46, 2.95, 68, 1.72),
  photo(7004, -449, -37, -451.5, -28, 3, 70, 2.8),
];
