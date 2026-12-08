import { toLocal } from "../../../shared/coords";
import type { View } from "../views";

// Greek row west block. Eye-level views stand at the Street View pano positions saved in data/reference/greek-west
// and look along the same heading. Birds-eye views circle each house from the south-east and north-west.
const pano = (angle: string, lat: number, lon: number, heading: number, aim = 4, reach = 20): View => {
  const { x, z } = toLocal({ lat, lon });
  const h = heading * Math.PI / 180;
  return { name: `fit-greek-west-${angle}`, pos: [x, 2.5, z], target: [x + reach * Math.sin(h), aim, z + reach * Math.cos(h)] };
};
const bird = (angle: string, lat: number, lon: number, dx: number, dz: number, y = 35): View => {
  const { x, z } = toLocal({ lat, lon });
  return { name: `fit-greek-west-${angle}`, pos: [x + dx, y, z + dz], target: [x, 4, z] };
};
const block = toLocal({ lat: 36.14610, lon: -86.80735 });

export const GREEK_WEST_VIEWS: View[] = [
  pano("sae-front", 36.1461269, -86.8076675, 245, 6, 30),
  pano("sae-southeast", 36.1458482, -86.8077611, 300, 6),
  pano("ato-west", 36.1462816, -86.8077849, 75, 3),
  pano("ato-south", 36.1460105, -86.8073541, 330, 3),
  pano("kkg-south", 36.1461179, -86.8071297, 345, 4, 25),
  pano("kkg-southeast", 36.1462172, -86.8069319, 290, 4, 25),
  pano("pika-front", 36.1457362, -86.8073766, 75, 5),
  pano("pika-north", 36.1460722, -86.807224, 160, 4, 25),
  pano("zbt-north", 36.1462172, -86.8069319, 180, 4),
  bird("sae-bird", 36.14598, -86.807977, 35, -30),
  bird("ato-bird", 36.146272, -86.807497, -35, -25, 30),
  bird("kkg-bird", 36.14635, -86.807208, 30, -30, 30),
  bird("pika-bird", 36.145821, -86.807183, -35, -20, 30),
  bird("zbt-bird", 36.145892, -86.806822, -25, 35, 30),
  { name: "fit-greek-west-block-top", pos: [block.x, 110, block.z + 0.5], target: [block.x, 0, block.z] },
];
