import type { View } from "../views";
import { toLocal } from "../../../shared/coords";

// Eye-level views from the Street View spots in data/reference/westend-strip (same lat, lon and heading), plus birds-eye.
const sv = (name: string, lat: number, lon: number, heading: number): View => {
  const p = toLocal({ lat, lon }), r = (heading * Math.PI) / 180;
  return { name: `fit-westend-strip-${name}`, pos: [p.x, 2.5, p.z], target: [p.x + 25 * Math.sin(r), 4, p.z + 25 * Math.cos(r)] };
};
const c = toLocal({ lat: 36.15005, lon: -86.79700 });

export const WESTEND_STRIP_VIEWS: View[] = [
  sv("stillery-w", 36.14963, -86.79795, 110),
  sv("stillery-division", 36.14938, -86.79768, 20),
  sv("velvettaco", 36.14976, -86.79702, 0),
  sv("winners", 36.14981, -86.79692, 200),
  sv("losers", 36.14997, -86.79661, 210),
  sv("chuys", 36.15079, -86.79679, 140),
  sv("bakedbear", 36.15056, -86.79617, 90),
  sv("bakedbear-wide", 36.15053, -86.79640, 80), // about 20 m further back than the photo spot, so the whole wing and stair are in frame
  sv("losers-front", 36.14990, -86.79645, 250), // no photo from here: the northeast end, stair and landing
  { name: "fit-westend-strip-bird-s", pos: [c.x - 40, 70, c.z - 110], target: [c.x, 4, c.z] },
  { name: "fit-westend-strip-bird-top", pos: [c.x, 170, c.z + 0.5], target: [c.x, 0, c.z] },
];
