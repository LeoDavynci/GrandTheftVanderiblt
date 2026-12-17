import { gridPoint } from "../../../shared/grid";
import type { View } from "../views";

function photo(id: number | string, u: number, w: number, tu: number, tw: number, aim: number, eye = 1.65, grid = 59.4): View {
  const [x, z] = gridPoint(grid, u, w);
  const [tx, tz] = gridPoint(grid, tu, tw);
  return { name: "fit-ka-" + id, pos: [x, eye, z], target: [tx, aim, tz] };
}

export const KA_VIEWS = [
  photo(5916, -298.7, 24, -315, 21.8, 2.61),
  photo(5917, -302, 13.8, -315, 20, 2.5),
  photo(5920, -335, -1, -333, 13, 3.12),
  photo(5900, -356, 10, -347, 19.5, 3.24),
  photo(5902, -353, 33.1, -340, 33.1, 1.97),
  photo(5903, -352, 38.2, -337, 30, 2.48),
  photo("patio", -345, 33, -323, 33, 2.23),
  photo("event-walk", -238, 96, -240, 87.8, 0.95, 3.5, 59),
  photo("event-door", -241, 92.6, -241, 85, 1.25, 1.65, 59),
];
