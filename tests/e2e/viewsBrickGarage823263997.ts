import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// Unnamed brick garage way/823263997 (slug garage-823263997).
// Photo 1 matches sv-se (alley, close by the east face, looking north along it past the tall grille bays to the canopy).
// Photo 2 matches sv-e (alley, looking west-north-west at the two tall grille bays and the balcony bay).
// Camera spots are estimates worked back from the angles the bays, the pier and the canopy subtend in each photo
// (Street View fov 90, pitched about 10 degrees up). Photo 2 stands about 7 m out from the face, in the alley.
export const BRICK_GARAGE_823263997_VIEWS: View[] = [
  ...fitViews("garage-823263997", { grid: 7.8, u: -831.5, w: 739.5, reach: 43, height: 13.8 }),
  { ...photoView("garage-823263997", 1, 36.139924, -86.795765, 0, 9), hfov: 90 },
  { ...photoView("garage-823263997", 2, 36.139918, -86.795708, 290, 11), hfov: 95 },
];
