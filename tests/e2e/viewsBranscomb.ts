import { gridPoint } from "../../shared/grid";
import { toLocal } from "../../shared/coords";
import { BRANSCOMB_GRID as G } from "../../shared/branscombKit";
import type { View } from "./views";

// Branscomb Quad fit views (Lupton House, Branscomb Quad Market). Centres and door spots are in the quad grid (shared/branscombKit.ts).
// y is meters above the terrain at the camera (the harness adds terrain height).

const at = (u: number, w: number, y: number): View["pos"] => {
  const [x, z] = gridPoint(G, u, w);
  return [x, y, z];
};

type Heading = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";
/** Per-heading camera change where a neighbour blocks the eye-level spot: a shorter reach and or a raised eye. */
type RingFix = Partial<Record<Heading, { reach?: number; y?: number }>>;

/** Eight eye-level headings round a centre, two birds-eye obliques and a straight top-down. */
function ring(slug: string, u: number, w: number, reach: number, aim: number, bird: number, fix: RingFix = {}): View[] {
  const names: readonly Heading[] = ["n", "ne", "e", "se", "s", "sw", "w", "nw"];
  const [cx, cz] = gridPoint(G, u, w);
  const eye = names.map((name, i): View => {
    const b = i * 45 * Math.PI / 180, r = fix[name]?.reach ?? reach;
    return { name: `fit-branscomb-${slug}-${name}`, pos: [cx + r * Math.sin(b), fix[name]?.y ?? 2.5, cz + r * Math.cos(b)], target: [cx, aim, cz], hour: 13 };
  });
  return [
    ...eye,
    { name: `fit-branscomb-${slug}-bird-nw`, pos: at(u - bird * 0.4, w - bird, bird * 0.8), target: [cx, aim * 0.5, cz], hour: 13 },
    { name: `fit-branscomb-${slug}-bird-se`, pos: at(u + bird * 0.4, w + bird, bird * 0.8), target: [cx, aim * 0.5, cz], hour: 13 },
  ];
}

/** Street View pano spot looking along a compass heading. */
const pano = (name: string, lat: number, lon: number, heading: number, aim: number, reach = 40): View => {
  const { x, z } = toLocal({ lat, lon });
  const h = heading * Math.PI / 180;
  return { name, pos: [x, 2.5, z], target: [x + reach * Math.sin(h), aim, z + reach * Math.cos(h)], hour: 13 };
};
const panoGrid = (name: string, u: number, w: number, heading: number, aim: number, reach = 40): View => {
  const [x, z] = gridPoint(G, u, w), h = heading * Math.PI / 180;
  return { name, pos: [x, 2.5, z], target: [x + reach * Math.sin(h), aim, z + reach * Math.cos(h)], hour: 13 };
};

/** Door close-up: 7 m out along the door's outward axis, 1.8 m up. */
const door = (slug: string, which: string, u: number, w: number, axis: "u" | "w", sign: 1 | -1, y = 0): View => {
  const [x, z] = gridPoint(G, u, w), [nx, nz] = axis === "w" ? gridPoint(G, 0, sign) : gridPoint(G, sign, 0);
  return { name: `fit-branscomb-${slug}-door-${which}`, pos: [x + nx * 7, 1.8 + y, z + nz * 7], target: [x, 1.6 + y, z], hour: 13 };
};

/** Straight down over the quad, north up like the Google Earth top-downs (top-2017feb, top-2022sep). */
const top = (slug: string): View => {
  const [x, z] = gridPoint(G, -372, 182);
  return { name: `fit-branscomb-${slug}-top-2022sep`, pos: [x, 190, z - 0.5], target: [x, 0, z], hour: 12 };
};

/** Straight down centred on one house, north up, for comparing with that house's top-2022sep. */
const topAt = (slug: string, u: number, w: number, height = 150): View => {
  const [x, z] = gridPoint(G, u, w);
  return { name: `fit-branscomb-${slug}-top-2022sep`, pos: [x, height, z - 0.5], target: [x, 0, z], hour: 12 };
};

export const BRANSCOMB_VIEWS: View[] = [
  // n and w: closer, in front of the houses across Vanderbilt Pl; e (under Scales' walk) and s (inside Vaughn): raised over them
  ...ring("lupton", -353, 169, 75, 11, 70, { n: { reach: 50 }, w: { reach: 46 }, e: { y: 25 }, s: { y: 30 } }),
  // sv-lupton-nw-vanderbilt-pl: Vanderbilt Pl NW of Lupton looking SE at the NE stair tower, lounge bay to its right
  // (spot estimated from the photo: about u -338, w 124)
  panoGrid("fit-branscomb-lupton-sv-nw", -338, 124, 59 + 90 + 4, 9),
  // sv-sw-end-canopy-market: 36.14537, -86.80585, heading 125
  pano("fit-branscomb-lupton-sv-sw", 36.14537, -86.80585, 125, 8),
  pano("fit-branscomb-market-sv-sw", 36.14537, -86.80585, 125, 6),
  // web 006: from the NE along Vanderbilt Pl looking SW down the NW face
  panoGrid("fit-branscomb-lupton-web-006", -318, 140, 59 + 146, 9),
  // web 009, 036: quad side looking at the covered walk
  panoGrid("fit-branscomb-lupton-quad", -352, 200, 59 - 90 + 15, 7, 30),
  top("lupton"),
  door("lupton", "quad", -354, 175, "w", 1),
  door("lupton", "porch", -389, 169, "u", -1, 1.0),
  door("lupton", "lounge", -353, 159, "w", -1),
  // ne stands on Lupton's roof line, e and s behind Vaughn and the southern neighbour: raised to look over them
  ...ring("market", -414, 180, 60, 6, 55, { ne: { y: 50 }, e: { y: 25 }, s: { y: 20 } }),
  top("market"),
  door("market", "terrace", -402.6, 159, "w", -1, 1.8),
  door("market", "sw", -433, 195.2, "u", -1),
  // the arm door faces Vaughn across the 1.6 m link (Vaughn wall w 186.6), so the camera stands in the link just +u of the bow
  { name: "fit-branscomb-market-door-arm", pos: at(-379.4, 186.3, 1.7), target: at(-376.5, 185, 1.5), hour: 13 },
  // Vaughn House (no direct photo: quad, -u path and link views stand in for Street View spots)
  // n would stand under Lupton's walk, w inside the Market, nw under the Market canopy, se under Stapleton's walk: n and w closer
  // (quad lawn, brick court), nw and se raised over the canopies
  ...ring("vaughn", -382, 215, 45, 6, 60, { n: { reach: 35 }, w: { reach: 20 }, nw: { y: 22 }, se: { y: 7 } }),
  topAt("vaughn", -382, 215),
  panoGrid("fit-branscomb-vaughn-quad", -345, 215, 59 + 180, 6, 30),
  panoGrid("fit-branscomb-vaughn-path-sw", -400, 236, 59 - 25, 6, 30),
  panoGrid("fit-branscomb-vaughn-link", -362, 183, 59 + 180 + 10, 3, 30),
  door("vaughn", "quad", -375, 200.8, "u", 1),
  // the bow faces the Market arm across a 1.6 m link, so its close-up looks down the link from the quad end
  { name: "fit-branscomb-vaughn-door-bow", pos: at(-380.6, 185.15, 1.7), target: at(-384, 186.3, 1.2), hour: 13 },
  door("vaughn", "terrace", -381.2, 248.5, "w", 1, 4.2),
  door("vaughn", "lounge", -391.8, 214.3, "u", -1),
  // Scales House
  // n, ne and e would stand inside the buildings across 24th Ave: pulled in to the street
  ...ring("scales", -324, 216, 42, 6, 60, { n: { reach: 30 }, ne: { reach: 28 }, e: { reach: 28 } }),
  topAt("scales", -324, 216),
  // sv-scales-ne-24th-ave: 24th Ave sidewalk SE of the central bay looking WNW along the +u face (spot estimated from the photo)
  panoGrid("fit-branscomb-scales-sv-ne", -302.5, 232, 297, 7),
  panoGrid("fit-branscomb-scales-quad", -350, 222, 59, 6, 30),
  door("scales", "quad-se", -331.8, 228.6, "u", -1),
  door("scales", "quad-nw", -331.8, 204.45, "u", -1),
  door("scales", "lounge", -319.5, 185.1, "w", -1),
  // Stapleton House
  // n would stand inside Scales: pulled in to the quad lawn
  ...ring("stapleton", -352, 264, 50, 6, 65, { n: { reach: 30 } }),
  topAt("stapleton", -352, 264),
  // sv-stapleton-ne-24th-ave: the 24th Ave end of the walk along the SE face, looking WSW (spot estimated from the photo)
  panoGrid("fit-branscomb-stapleton-sv-ne", -300.5, 281.5, 247, 6),
  // sv-south-kirkland-pl: far view from Kirkland Pl to the south, looking NNW (spot estimated from the top-downs)
  panoGrid("fit-branscomb-stapleton-sv-kirkland", -372, 312, 340, 6, 60),
  panoGrid("fit-branscomb-stapleton-quad", -352, 225, 149, 6, 30),
  door("stapleton", "wing", -376, 250.3, "u", 1),
  door("stapleton", "ne", -318.4, 257.4, "w", -1),
  door("stapleton", "service", -330.3, 272.2, "u", 1),
];
