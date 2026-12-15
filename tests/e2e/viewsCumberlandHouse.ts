import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

const SPOT = { grid: 59.2, u: -216.1, w: -50.7, reach: 30, height: 8.5 };
// The SW corner camera at reach 30 sat inside the Rothschild (Carmichael) roof behind the row: pulled in to 16 m and raised 8 m.
const MOVED = ["fit-cumberland-house-sw"];
const near = fitViews("cumberland-house", { ...SPOT, reach: 16 }).filter((v) => MOVED.includes(v.name)).map((v): View => ({ ...v, pos: [v.pos[0], v.pos[1] + 8, v.pos[2]] }));

// The five standard fit views plus two Street View matches (positions estimated from the photos, cameras in the house grid):
// photo1 the NE front on its terrace (sv-northeast.png), photo2 the NW side and SW rear with the stone basement (sv-west.png).
export const CUMBERLAND_HOUSE_VIEWS: View[] = [
  ...fitViews("cumberland-house", SPOT).filter((v) => !MOVED.includes(v.name)),
  ...near,
  photoView("cumberland-house", 1, 36.147635, -86.804933, 270, 4.5),
  photoView("cumberland-house", 2, 36.147638, -86.805362, 102, 5),
];
