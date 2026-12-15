import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// The five standard fit views plus two Street View matches (positions estimated from the photos, cameras in the house grid):
// photo1 the NE front with the deck and steps (sv-northeast.png), photo2 the SW rear and NW side with the balcony stair (sv-west.png).
export const B_2304G_VANDERBILT_PLACE_VIEWS: View[] = [
  ...fitViews("vanderbilt-place-2304g", { grid: 59.1, u: -216, w: -26.5, reach: 30, height: 10.7 }),
  photoView("vanderbilt-place-2304g", 1, 36.147393, -86.804795, 284, 4.5),
  photoView("vanderbilt-place-2304g", 2, 36.147459, -86.805245, 104, 4.5),
];
