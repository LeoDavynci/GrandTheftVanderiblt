import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

export const ZERFOSS_HEALTH_CENTER_VIEWS: View[] = [
  ...fitViews("zerfoss-health-center", { grid: 6.4, u: -467.5, w: 125.5, reach: 70, height: 11.5 }),
  // sv-north (entrance tower from the lane) and sv-west (front with the walk and sculpture).
  photoView("zerfoss-health-center", 1, 36.14411, -86.80202, 170, 8.5),
  photoView("zerfoss-health-center", 2, 36.14391, -86.80263, 95, 9),
];
