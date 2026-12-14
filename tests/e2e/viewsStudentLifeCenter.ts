import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// The seven Student Life Center fit views: the scaffold corners and top, plus the whole west front with the entrance canopy
// (Street View SW, looking north-east) and the south-west entrance stair and canopy (Street View S, looking north-north-east).
export const STUDENT_LIFE_CENTER_VIEWS: View[] = [
  ...fitViews("student-life-center", { grid: 60.4, u: -446.5, w: 226.5, reach: 59, height: 15.2 }),
  photoView("student-life-center", 1, 36.144056, -86.806359, 50, 8),
  photoView("student-life-center", 2, 36.143973, -86.806064, 20, 8),
];
