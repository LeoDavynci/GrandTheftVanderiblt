import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// Photo 1 matches sv-e (21st Ave S north of the pedestrian bridge, looking west-southwest at the east face, 2025).
// Photo 2 matches sv-w (service drive west of the garage, looking east at the louvred lower level, 2021: three decks lower
// than the current garage).
export const CENTRAL_PARKING_GARAGE_VIEWS: View[] = [
  ...fitViews("central-garage", { grid: 6.5, u: -859.5, w: 258.5, reach: 105, height: 30.4 }),
  { ...photoView("central-garage", 1, 36.140296, -86.800406, 238, 13), hfov: 90 },
  { ...photoView("central-garage", 2, 36.140462, -86.801781, 97, 8), hfov: 100 },
];
