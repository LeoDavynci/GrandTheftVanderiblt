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
  { name: "fit-rand-photo-plan", pos: [-42, 50, -148], target: [-42, 0, -148.2], hour: 12 },
  // Street View panorama positions converted to the campus grid.
  view("sv-plaza", -98.14, 80.23, 1.95, -109.65, 93.25, 1.5, 90),
  view("sv-east", -98.08, 110.43, 1.85, -110, 111.7, 1.2, 90),
  view("sv-path", -98.24, 95.89, 1.85, -98, 116, 1.1, 90),
  view("0610", -107.7, 85.8, 2.45, -113.4, 97, 1.85, 69),
  view("0611", -108, 85.5, 2.45, -105.6, 96, 1.9, 69),
  view("0612", -107.6, 85.4, 2.45, -98, 78, 2, 69),
  view("0613", -107.5, 86, 2.45, -119, 81, 1.3),
  view("0614", -109, 97.9, 1.95, -119, 94, 0.8),
  view("0615", -109, 98.8, 1.95, -98, 102, 1.9),
  view("0616", -104, 101, 2, -110, 117, 4.1),
  view("0617", -109.6, 102.6, 1.95, -132, 103, 1.45),
  view("0618", -113, 99, 1.95, -118, 87, 0.8),
  view("0619", -99, 119, 2.55, -99, 140, 1.9, 69),
  view("0620", -95.6, 109.8, 2, -101, 122, 3.1),
  view("0662", -130, 104, 1.95, -117, 94, 1.4, 69),
  view("0663", -129, 94, 1.8, -122, 88, 1.6, 69),
  view("0664", -124, 94, 2.2, -111, 102, 1.15),
  view("0665", -119, 90.7, 2.45, -112, 84.5, 1.1),
  view("sv-march", -95.85, 129.64, 2.15, -101.1, 117.1, 1, 90),
  view("0622", -87, 140, 2, -101, 135, 3),
  view("0628", -101.9, 192, 2, -108, 192, 1),
  view("0632", -133.2, 202.1, 2.5, -133.2, 196.8, 0.9),
  view("0624", -93, 154, 1.9, -102, 156, 2.7),
  view("0630", -118, 211, 2, -121, 196.8, 4.4),
  view("0635", -152, 187, 2.4, -136, 173, 4),
  view("0636", -155, 178, 2, -154, 151, 5),
  view("0646", -190, 130, 2.2, -181, 133, 3.8),
  view("0647", -187, 117, 1.9, -172, 117, 4.5),
  view("0653", -188, 94, 2.3, -172, 96, 5),
  view("0654", -163, 70, 2.2, -168, 87, 4.6),
  view("0658", -137, 88, 2, -149, 110, 6),
  view("0661", -141, 102, 2, -143, 111, 3.1),
];
