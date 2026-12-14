import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

export const MEDICAL_CENTER_NORTH_VIEWS: View[] = [
  ...fitViews("medical-center-north", { grid: 6.3, u: -464.7, w: 182.6, reach: 204, height: 58.6 }),
  // sv-southwest (main entrance, lettering and the link wing) and sv-west (the Round Wing).
  photoView("medical-center-north", 1, 36.14334, -86.80215, 55, 9.5),
  photoView("medical-center-north", 2, 36.14363, -86.80266, 80, 9.5),
];
