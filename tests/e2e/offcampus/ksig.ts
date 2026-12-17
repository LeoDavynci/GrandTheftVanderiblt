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
  photo(6022, -304.5, 84.4, -311.46, 96, 2.96, 78, 1.48),
  photo(6024, -302.5, 99, -306.6, 103, 3.95, 96),
  photo(6025, -296.3, 120.5, -307, 118.12, 3.42, 74),
  photo(6026, -295.8, 116.4, -306, 114.6, 3.22, 81),
  photo(6027, -297.4, 123.9, -308.7, 121.25, 3.52, 75),
  photo(6028, -305.45, 133.85, -313.15, 124.94, 3.72, 61),
  photo(6030, -327.3, 128.5, -322.65, 116.7, 3.5, 71),
  photo(1, -314, 111, -313.5, 110.13, 1, 51, 95),
  photo(2, -264, 76, -314, 111, 2, 68, 40),
  photo(7006, -324, 99.8, -323.5, 98.93, 1.8, 66, 24),
  photo(7001, -325, 92, -319.3, 98.4, 1.7, 72, 8),
  photo(7002, -311, 142, -313, 125, 3.7, 73),
  photo(7003, -329.2, 107, -323.6, 96.6, 0.45, 80, 9),
  photo(7005, -322.45, 121.1, -321.86, 116.7, 1.24, 50),
  photo(7004, -326, 105.4, -324.3, 98.5, 0.45, 85),
];
