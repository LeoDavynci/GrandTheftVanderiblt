import { toLocal } from "../../../shared/coords";
import { gridPoint } from "../../../shared/grid";
import type { View } from "../views";

// 21st Ave S strip (shared/offcampus/midtown-strip.ts). Each view stands where a reference shot in data/reference/midtown-strip was
// taken and looks along the same heading (degrees clockwise from north). range is how far ahead the aim point sits.
const view = (name: string, lat: number, lon: number, heading: number, eye: number, range: number, aim: number): View => {
  const { x, z } = toLocal({ lat, lon }), r = heading * Math.PI / 180;
  return { name: `fit-midtown-strip-${name}`, pos: [x, eye, z], target: [x + range * Math.sin(r), aim, z + range * Math.cos(r)] };
};
// Google Earth camera: orbit center, range, heading and tilt from the capture URL.
const earth = (name: string, lat: number, lon: number, range: number, heading: number, tilt: number): View => {
  const { x, z } = toLocal({ lat, lon }), r = heading * Math.PI / 180, back = range * Math.sin(tilt * Math.PI / 180);
  return { name: `fit-midtown-strip-${name}`, pos: [x - back * Math.sin(r), range * Math.cos(tilt * Math.PI / 180), z - back * Math.cos(r)], target: [x, 0, z] };
};
// Taco Co door close-up: 7 m west of the door on the deck stair line, 1.8 m eye height (door grid 6.6, u -183.4, w 345).
const [doorX, doorZ] = gridPoint(6.6, -183.4, 345), [eyeX, eyeZ] = gridPoint(6.6, -183.4, 338);
const top = toLocal({ lat: 36.14665, lon: -86.79915 });

export const MIDTOWN_STRIP_VIEWS: View[] = [
  view("panera-front", 36.1466141, -86.7995055, 90, 2.5, 40, 4), // sv-01
  view("subway-lot", 36.1471577, -86.7994275, 90, 2.5, 40, 4), // sv-02
  view("bj-front", 36.1461603, -86.799574, 95, 2.5, 30, 4), // sv-03
  view("taco-deck", 36.1463422, -86.7995456, 120, 2.5, 30, 4), // sv-04
  view("starbucks", 36.1467952, -86.7994798, 60, 2.5, 30, 4), // sv-05
  view("panera-oblique", 36.1464331, -86.7995332, 40, 2.5, 40, 4), // sv-06
  view("rear", 36.14660, -86.79880, 270, 2.5, 30, 4),
  view("north", 36.14740, -86.79925, 190, 2.5, 60, 4),
  view("south", 36.14600, -86.79955, 35, 2.5, 50, 4), // open sidewalk south of the corner
  earth("bird-west", 36.14665, -86.79925, 250, 80, 55), // ge-01
  earth("bird-panera", 36.1465, -86.79918, 120, 60, 50), // ge-02
  { name: "fit-midtown-strip-door-taco", pos: [eyeX, 1.8, eyeZ], target: [doorX, 2, doorZ] },
  { name: "fit-midtown-strip-bird-top", pos: [top.x, 160, top.z + 0.5], target: [top.x, 0, top.z] },
];
