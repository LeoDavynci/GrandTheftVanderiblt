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
  const [x, z] = gridPoint(59, u, w),
    [tx, tz] = gridPoint(59, a, b);
  return {
    name: "fit-sig-" + id,
    pos: [x, eye, z],
    target: [tx, h, tz],
    hour: 12,
    hfov,
  };
}
export const SIG_VIEWS = [
  photo(6155, -486, 78.5, -477, 82, 2.12, 75),
  photo(6156, -490, 82, -477, 84, 1.93, 71),
  photo(6157, -490, 100, -482, 109, 2.48, 83),
  photo(6158, -489, 126, -473, 114, 2.68, 76),
  photo(6159, -492, 121, -479, 110, 2.52, 75),
  photo(6160, -484, 128, -470, 113, 2.35, 80),
  photo(6161, -470, 127, -455, 114, 1.96, 79),
  photo(6162, -458, 127, -459, 113, 2.32, 75),
  photo(6163, -451, 126, -463, 113, 2.21, 75),
  photo(1, -470.2, 101.4, -470.1, 101.23, 1, 64, 69),
  photo(2, -428, 46, -470, 101, 2, 64, 45),
  photo(7, -470, 71, -470, 87, 1.8, 84, 6),
  photo(8, -470, 124, -470, 111, 2.25, 89, 2),
];
