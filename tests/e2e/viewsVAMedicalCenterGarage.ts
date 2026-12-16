import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// Photo 1 matches sv-s (Pierce Ave sidewalk south of the surface lot, looking north-west at the south face and the glass
// stair tower, 2025-01). Photo 2 matches sv-n (north lawn close to the painted brick north face, looking south and up, 2021-01).
// Camera spots are estimates from the frame geometry.
export const VA_MEDICAL_CENTER_GARAGE_VIEWS: View[] = [
  ...fitViews("va-garage", { grid: 6.3, u: -852, w: -7.5, reach: 113, height: 27.9 }),
  { ...photoView("va-garage", 1, 36.140083, -86.803925, 319, 9), hfov: 105 },
  { ...photoView("va-garage", 2, 36.140958, -86.803972, 186, 5.5, 14), hfov: 95 },
];
