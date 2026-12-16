import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// Photo 1 matches sv-nw (Pierce Ave at the west end, looking east-southeast along the north face).
// Photo 2 matches sv-s (driveway south of Children's Way, looking north at the south face and brick portal).
export const SOUTH_GARAGE_VIEWS: View[] = [
  ...fitViews("south-garage", { grid: 6.9, u: -970.5, w: 2.5, reach: 171, height: 31.4 }),
  { ...photoView("south-garage", 1, 36.140091, -86.805016, 109, 6), hfov: 90 },
  { ...photoView("south-garage", 2, 36.138703, -86.804756, 7, 9), hfov: 110 },
];
