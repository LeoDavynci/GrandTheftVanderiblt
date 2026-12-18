import { fitViews, photoView } from "./fitViews";

const slug = "mctyeire";
export const MCTYEIRE_VIEWS = [
  ...fitViews(slug, { grid: 6.2, u: -493, w: 18, reach: 55, height: 10 }),
  // Garland crossing (IMG_5718, 2 s), then the stepped tower inside the court.
  { ...photoView(slug, 1, 36.1435017, -86.8027031, 307, 3.8, 42), hfov: 73 },
  { ...photoView(slug, 2, 36.1437735, -86.8029008, 288, 5.6, 25), hfov: 72 },
];
