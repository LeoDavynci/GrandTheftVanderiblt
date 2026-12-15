import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// The five standard fit views plus two Street View matches (positions estimated from the photos, cameras in the house grid):
// photo1 the NE front with the deck (sv-northeast.png), photo2 the SE side with the iron stair and the ramp (sv-southeast.png).
export const K_C_POTTER_CENTER_VIEWS: View[] = [
  ...fitViews("kc-potter-center", { grid: 59.3, u: -216, w: -1, reach: 30, height: 10.6 }),
  photoView("kc-potter-center", 1, 36.147275, -86.804741, 242, 4.5),
  photoView("kc-potter-center", 2, 36.147122, -86.804668, 301, 4),
];
