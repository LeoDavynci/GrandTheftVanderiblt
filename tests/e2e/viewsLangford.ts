import { gridPoint } from "../../shared/grid";
import { fitViews } from "./fitViews";
import type { View } from "./views";

// Match IMG_5716 at the auditorium and IMG_5715 looking north across the lawn.
function at(u: number, w: number, y: number): View["pos"] {
  const [x, z] = gridPoint(6, u, w);
  return [x, y, z];
}

export const LANGFORD_VIEWS: View[] = [
  ...fitViews("langford", { grid: 6, u: -605, w: 94, reach: 78, height: 74 }),
  { name: "fit-langford-photo1", pos: at(-571.5, 134.3, 1.8), target: at(-583, 126.5, 3.8), hour: 9, hfov: 90 },
  { name: "fit-langford-photo2", pos: at(-566.4, 144, 1.65), target: at(-559.8, 143.9, 1.17), hour: 13, hfov: 62 },
];
