import { gridPoint } from "../../shared/grid";
import type { View } from "./views";

// December walk, estimated from the stair ends, glazing bays and changes in grade.
// The phone fixes drift through the building. Keep the sightlines in the fit grid.
function view(id: string, u: number, w: number, height: number, toU: number, toW: number, aim: number, hfov = 100): View {
  const [x, z] = gridPoint(58.8, u, w), [tx, tz] = gridPoint(58.8, toU, toW);
  return { name: "fit-rand-photo-" + id, pos: [x, height, z], target: [tx, aim, tz], hour: 11, hfov };
}

export const RAND_PATIO_VIEWS: View[] = [
  { name: "fit-rand-photo-oblique", pos: [-70, 14, -120], target: [-40, 2, -150], hour: 12, hfov: 70 },
  { name: "fit-rand-photo-plan", pos: [-44, 50, -156], target: [-44, 0, -156.2], hour: 12 },
  // Street View panorama positions converted to the campus grid.
  view("sv-plaza", -98.14, 80.23, 1.95, -109.65, 93.25, 1.5, 90),
  view("sv-east", -97.4, 110.43, 1.85, -110, 111.7, 1.2, 90),
  view("sv-path", -98.24, 95.89, 1.85, -98, 116, 1.1, 90),
  view("0610", -107.7, 85.8, 2.45, -113.4, 97, 1.85, 69),
  view("0611", -108, 85.5, 2.45, -105.6, 96, 1.9, 69),
  view("0612", -107.6, 85.4, 2.45, -98, 78, 2, 69),
  view("0613", -107.5, 86, 2.45, -119, 81, 1.3),
  view("0614", -109, 97.9, 1.95, -119, 94, 0.8),
  view("0615", -109, 98.8, 1.95, -98, 102, 1.9),
  view("0616", -104, 99.8, 2, -111.5, 114.7, 4.1),
  view("0617", -113.6, 102.6, 1.95, -132, 107.5, 1.6),
  view("0618", -113, 99, 1.95, -118, 87, 0.8),
  view("0619", -102.6, 115.6, 1.95, -101.6, 140, 1.5, 80),
  view("0620", -93.2, 112.3, 2, -103.5, 116.6, 3.3),
  view("0662", -130, 104, 1.95, -117, 94, 1.4, 69),
  view("0663", -129, 94, 1.8, -122, 88, 1.6, 69),
  view("0664", -124, 94, 2.2, -111, 102, 1.15),
  view("0665", -119, 90.7, 2.45, -112, 84.5, 1.1),
  view("sv-march", -97.3, 128.2, 2.15, -101.6, 115.1, 1.5, 90),
  view("0623", -101.5, 139, 1.75, -108.7, 139.05, 1.7, 69),
  view("0625", -97.6, 178, 1.8, -101.5, 169, 1.9, 80),
  view("0626", -96.8, 177.6, 1.8, -102.6, 183, 2.8, 80),
  view("0627", -99.6, 187, 1.8, -96.6, 176, 1.2, 80),
  { ...view("side-plan", -101, 155, 62, -101, 155.2, 0, 70), hour: 12 },
  // These follow the buildings onto their surveyed position (shared/footprintShift.ts).
  view("0622", -92.6, 129.5, 1.9, -104.5, 140, 3.2, 80),
  view("0628", -98, 191.5, 1.9, -108.5, 188.6, 1.6, 80),
  view("0632", -136.6, 200.1, 2.5, -136.6, 194.8, 0.9),
  view("0624", -97, 155.5, 1.9, -102.5, 165, 2.1, 90),
  view("0630", -121.4, 209, 2, -124.4, 194.8, 4.4),
  view("0635", -155.4, 185, 2.4, -139.4, 171, 4),
  view("0636", -158.4, 176, 2, -157.4, 149, 5),
  view("0646", -193.4, 128, 2.2, -184.4, 131, 3.8),
  view("0647", -190.4, 115, 1.9, -175.4, 115, 4.5),
  view("0653", -191.4, 92, 2.3, -175.4, 94, 5),
  view("0654", -166.4, 68, 2.2, -171.4, 85, 4.6),
  view("0658", -140.4, 86, 2, -152.4, 108, 6),
  view("0661", -144.4, 100, 2, -146.4, 109, 3.1),
];
