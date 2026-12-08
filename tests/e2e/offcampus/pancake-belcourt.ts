import type { View } from "../views";
import { gridPoint } from "../../../shared/grid";

// Pancake Pantry (grid 7) and Belcourt Theatre (grid 6.1) centres, local meters. Street View and Google Earth positions
// from data/reference/pancake-belcourt/README.md.
const PP = { x: 205.5, z: -1239.5 };
const BC = { x: 126.5, z: -1250.5 };

function ring(slug: string, c: { x: number; z: number }, grid: number, distance: number, aim: number): View[] {
  return ["n", "ne", "e", "se", "s", "sw", "w", "nw"].map((angle, i) => {
    const [dx, dz] = gridPoint(grid + i * 45, distance, 0);
    const eye = slug === "bc" && angle === "e" ? 16 : 2.5; // bc-e at eye level sits against the 21st Avenue row
    return { name: `fit-pancake-belcourt-${slug}-${angle}`, pos: [c.x + dx, eye, c.z + dz], target: [c.x, aim, c.z] };
  });
}

export const PANCAKE_BELCOURT_VIEWS: View[] = [
  ...ring("pp", PP, 7, 30, 3.5),
  ...ring("bc", BC, 6.1, 42, 4.5),
  // Street View matches.
  { name: "fit-pancake-belcourt-pp-sv-west-corner", pos: [176, 2.5, -1241], target: [205, 3.5, -1240] },
  { name: "fit-pancake-belcourt-pp-sv-south", pos: [205, 2.5, -1257], target: [204, 3.5, -1240] },
  { name: "fit-pancake-belcourt-bc-sv-front", pos: [140, 2.5, -1279], target: [126, 5, -1266] },
  { name: "fit-pancake-belcourt-bc-sv-addition", pos: [112, 2.5, -1276], target: [118, 5, -1266] },
  // Google Earth matches: Pancake from the SW (heading 45, tilt 55, range 90), the block from the south (heading 0, tilt 60, range 180).
  { name: "fit-pancake-belcourt-pp-ge-sw", pos: [PP.x - 28, 30, PP.z - 28], target: [PP.x, 3, PP.z] },
  { name: "fit-pancake-belcourt-bird-south", pos: [165, 90, -1395], target: [165, 0, -1240] },
  { name: "fit-pancake-belcourt-bird-top", pos: [165, 160, -1244.5], target: [165, 0, -1245] },
];
