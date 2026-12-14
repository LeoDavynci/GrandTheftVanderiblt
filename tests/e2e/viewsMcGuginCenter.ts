import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// The seven McGugin Center fit views: the scaffold corners and top, plus the main entrance (Street View NE, looking
// south-west at the glass wall and steps) and the north facade middle (Street View N, the dark tower and the hall).
export const MCGUGIN_CENTER_VIEWS: View[] = [
  ...fitViews("mcgugin-center", { grid: 6.1, u: -689.2, w: -489.3, reach: 130, height: 11.6 }),
  photoView("mcgugin-center", 1, 36.142897, -86.808387, 225, 4),
  photoView("mcgugin-center", 2, 36.142970, -86.808940, 180, 5),
];
