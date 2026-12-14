import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// Ben Schulman Center for Jewish Life (shared/fitBenSchulmanCenterForJewishLife.ts): the five standard fit views plus two
// Street View matches, photo1 the north front from the Vanderbilt Pl corner (sv-n.png), photo2 the west front from 25th Ave
// (sv-w.png). Both cameras sit about 4.5 m west and 2.5 m north of the Street View pin, which lands too close to the walls.
export const BEN_SCHULMAN_CENTER_FOR_JEWISH_LIFE_VIEWS: View[] = [
  ...fitViews("ben-schulman-center", { grid: 55.4, u: -482.6, w: 133, reach: 38, height: 9.1 }),
  photoView("ben-schulman-center", 1, 36.144949, -86.806778, 145, 4),
  photoView("ben-schulman-center", 2, 36.144784, -86.806694, 80, 4),
];
