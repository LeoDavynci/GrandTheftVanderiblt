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
  view("0610", -91, 104, 2.45, -108, 105, 1.15, 69),
  view("0611", -92, 110, 2.25, -101, 116, 1.45, 69),
  view("0612", -96, 105, 2.12, -87, 107, 2, 69),
  view("0613", -94, 109, 2, -97, 93, 1.4),
  view("0614", -101.5, 110.6, 2.25, -110, 103, 0.5),
  view("0615", -108, 112.6, 1.8, -99, 111.8, 1.3),
  view("0616", -99, 111, 2.9, -111, 117, 3.5),
  view("0617", -105, 110.6, 1.75, -128, 110.6, 1.1),
  view("0618", -104, 108, 2.15, -119, 99, 1.1),
  view("0619", -99, 119, 2.55, -99, 140, 1.9, 69),
  view("0620", -99.5, 110, 2.25, -100, 122, 3.1),
  view("0662", -130, 107, 1.95, -111, 104, 1, 69),
  view("0663", -127, 97, 1.8, -114, 101, 1.6, 69),
  view("0664", -124, 102, 2.55, -107, 106, 1),
  view("0665", -112, 99, 2.15, -98, 99, 0.8),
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
