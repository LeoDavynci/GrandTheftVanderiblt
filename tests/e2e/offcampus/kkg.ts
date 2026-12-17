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
  photo(6113, -454.9, 13, -446, -12, 2.6, 72),
  photo(6122, -411.2, 12.9, -441, -15, 2.6, 72),
  photo(6130, -425.7, -52.4, -446, -29, 3.13, 70),
  photo(6131, -429, -49.2, -447, -29, 3, 67),
  photo(6135, -463, -48, -450.6, -29, 3.41, 69),
  photo(6060, -401.42, -52.12, -430, -50, 2.5, 80),
  photo(1, -448, 3.7, -446.9, -13, 2.42, 76),
  photo(2, -446, -20, -445.51, -20.87, 1, 55, 88),
  photo(3, -485, -60, -446, -20, 2, 71, 47),
  photo(7001, -430, -20, -437, -21, 3, 104),
  photo(7002, -464, -19, -457, -20, 3, 105),
  photo(7003, -437.8, -5, -439.1, -14, 1.64, 68),
  photo(7004, -453, -39, -452, -27, 3, 74, 2.8),
];
