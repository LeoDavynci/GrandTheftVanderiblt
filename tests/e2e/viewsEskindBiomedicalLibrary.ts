import { fitViews, photoView } from "./fitViews";

export const ESKIND_VIEWS = [
  ...fitViews("eskind", { grid: 6.4, u: -552, w: 94.75, reach: 75, height: 23.1 }),
  // Garland Avenue, looking over the reading bays. Plaza, looking at the portico.
  { ...photoView("eskind", 1, 36.14346668, -86.80254359, 173, 12), hfov: 99 },
  photoView("eskind", 2, 36.14303547, -86.80190508, 291, 12),
];
