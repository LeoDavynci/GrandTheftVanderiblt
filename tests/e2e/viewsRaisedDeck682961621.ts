import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// Unnamed raised parking deck way/682961621 (slug garage-682961621). Reach from the footprint (66 m long side).
// Both Street View photos (2014-05) were taken from one spot on the deck aisle; the spot is an estimate worked back from
// where the walk ramp and the parapet end fall in the frames (about 34 m from the south-west end, in the middle of
// the aisle, where the baked terrain is level with the deck so the default 2.5 m camera height lands about 2.3 m over it).
// Both walls recede to the right in the photos, so the headings turn off square to them.
// Aim heights tilt the view up about 10 degrees, like the Street View frames.
// Photo 1 matches sv-s (looking south-south-east at the raised walk and the brick block's rear wall).
// Photo 2 matches sv-n (looking north-north-west over the parapet).
export const RAISED_DECK_682961621_VIEWS: View[] = [
  ...fitViews("garage-682961621", { grid: 58.7, u: 302.8, w: -199.7, reach: 66, height: 3.3 }),
  { ...photoView("garage-682961621", 1, 36.151169, -86.801066, 175, 8), hfov: 90 },
  { ...photoView("garage-682961621", 2, 36.151169, -86.801066, 10, 8), hfov: 90 },
];
