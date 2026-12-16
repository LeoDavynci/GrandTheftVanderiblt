import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// Photo 1 matches sv-s (far sidewalk of Children's Way, looking north at the south face and the Children's Way portal).
// Photo 2 matches sv-w (25th Ave S, looking east at the 25th Avenue Entrance and the south-west tower).
// Camera spots are estimates worked back from where the portals and towers sit in each photo.
export const WEST_GARAGE_VIEWS: View[] = [
  ...fitViews("west-garage", { grid: 6.6, u: -1006.5, w: -184.5, reach: 123, height: 19.8 }),
  { ...photoView("west-garage", 1, 36.139037, -86.805999, 9, 7), hfov: 100 },
  { ...photoView("west-garage", 2, 36.139510, -86.807050, 93, 7), hfov: 100 },
];
