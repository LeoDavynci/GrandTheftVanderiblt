import { fitViews, photoView } from "./fitViews";
import type { View } from "./views";

// Photo 1 matches sv-ne (25th Ave S, about 18 m out from the east face, looking west-south-west at the south end of the
// east face and the brick portal). Photo 2 matches sv-se (25th Ave S by the Memorial Gym entry, about 65 m south-east of
// the garage's south-east corner, looking north-west). Street View frames are wide, so both use a wide field of view.
// Camera spots are estimates worked back from where the portal and the south-east corner sit in each photo.
export const KENSINGTON_GARAGE_VIEWS: View[] = [
  ...fitViews("kensington-garage", { grid: 58.7, u: -556.5, w: 33, reach: 91, height: 28.7 }),
  { ...photoView("kensington-garage", 1, 36.145422, -86.807130, 238.7, 9.6), hfov: 110 },
  { ...photoView("kensington-garage", 2, 36.144930, -86.806784, 299, 11), hfov: 100 },
];
