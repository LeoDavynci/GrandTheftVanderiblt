import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

const SPOT = { grid: 60.2, u: -218, w: -76, reach: 30, height: 9.1 };
// The SW/NW corner cameras at reach 30 sat inside the Rothschild (Carmichael) roof behind the row: pulled in to 16 m and raised 8 m.
const MOVED = ["fit-vanderbilt-place-2304i-sw", "fit-vanderbilt-place-2304i-nw"];
const near = fitViews("vanderbilt-place-2304i", { ...SPOT, reach: 16 }).filter((v) => MOVED.includes(v.name)).map((v): View => ({ ...v, pos: [v.pos[0], v.pos[1] + 8, v.pos[2]] }));

// The five standard fit views plus two Street View matches (positions estimated from the photos, cameras in the house grid):
// photo1 the NE front head-on with the stone steps (sv-northeast.png), photo2 the NW side and SW rear (sv-west.png).
export const B_2304I_VANDERBILT_PLACE_VIEWS: View[] = [
  ...fitViews("vanderbilt-place-2304i", SPOT).filter((v) => !MOVED.includes(v.name)),
  ...near,
  photoView("vanderbilt-place-2304i", 1, 36.147898, -86.805147, 242, 5.5),
  photoView("vanderbilt-place-2304i", 2, 36.147867, -86.805496, 108, 4.5),
];
