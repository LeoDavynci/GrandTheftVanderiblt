import { gridPoint } from "../../../shared/grid";
import type { View } from "../views";

function photo(id: number | string, u: number, w: number, tu: number, tw: number, aim: number, eye = 1.65): View {
  const [x, z] = gridPoint(59, u, w);
  const [tx, tz] = gridPoint(59, tu, tw);
  return { name: "fit-2304b-" + id, pos: [x, eye, z], target: [tx, aim, tz] };
}

export const EVENT_SPACE_VIEWS = [
  photo(5833, -264, 62, -258, 69, 3.3, 3.5),
  photo(5835, -237, 55.4, -243.5, 61.9, 2.3),
  photo(5836, -233, 61, -241, 67, 2.1),
  photo(5837, -230, 72, -240, 74, 2.5),
  photo(5840, -237, 92, -237, 83, 2.3),
  photo(5841, -241, 94, -241, 85, 2.1),
];
