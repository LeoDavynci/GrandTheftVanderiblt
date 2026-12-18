import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// Parthenon fit views: four corners and the top, plus sv-east.png (from the east plaza looking WSW at the east portico and twin stairs).
export const PARTHENON_VIEWS: View[] = [
  ...fitViews("parthenon", { grid: 56.3, u: -700.01, w: -666.68, reach: 110, height: 19.5 }),
  { ...photoView("parthenon", 1, 36.15014, -86.81260, 236, 9.6), eye: 2.2, hfov: 90 },
];
