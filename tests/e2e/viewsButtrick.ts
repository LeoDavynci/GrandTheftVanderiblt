import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// Buttrick Hall fit views: four corners and the top, plus sv-west.png (west face and stair tower, Mar 2026)
// and sv-east.png (east face, entrance and the north east gable, Mar 2026). Viewpoints and headings from the README.
// Window sizes in sv-east put its camera further out than the panorama GPS, so photo2 is pulled back 10 m along its
// heading (est). sv-west reads even further out (about 30 m from the face), but a pulled-back camera lands behind
// roadside clutter, so photo1 keeps the GPS point.
export const BUTTRICK_VIEWS: View[] = [
  ...fitViews("buttrick-hall", { grid: 5.7, u: -260.3, w: 46.7, reach: 85, height: 21.65 }),
  { ...photoView("buttrick-hall", 1, 36.1460079, -86.8028667, 120, 9.6), hfov: 90 },
  { ...photoView("buttrick-hall", 2, 36.1462975, -86.8021014, 218, 9.6), hfov: 70 },
];
