import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// The five standard fit views plus two Street View matches (positions estimated from the photos, cameras in the house grid):
// photo1 the NE entrance front with the addition and glass link (sv-northeast.png), photo2 the NW side with the iron stair and balcony (sv-northwest.png).
export const MARGARET_CUNINGGIM_WOMENS_CENTER_VIEWS: View[] = [
  ...fitViews("cuninggim-center", { grid: 60.2, u: -214.7, w: 29.7, reach: 30, height: 8.9 }),
  photoView("cuninggim-center", 1, 36.147049, -86.804550, 276, 4.5),
  photoView("cuninggim-center", 2, 36.147237, -86.804682, 215, 4.5),
];
