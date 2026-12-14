import { toLocal } from "../../shared/coords";
import { gridPoint } from "../../shared/grid";
import type { View } from "./views";

// The seven building-fit views: fitViews gives the four raised corners and the top-down, and the
// builder adds two photoView matches. See .claude/skills/building-fit/SKILL.md.

/** Building centre in a grid frame, camera distance from it (about the longest side, at least 30) and eave height, all in meters. */
export interface FitSpot { grid: number; u: number; w: number; reach: number; height: number }

// Compass bearing from the building to each corner camera.
const CORNERS = [["ne", 45], ["se", 135], ["sw", 225], ["nw", 315]] as const;

export function fitViews(slug: string, { grid, u, w, reach, height }: FitSpot): View[] {
  const [x, z] = gridPoint(grid, u, w);
  const corners = CORNERS.map(([name, bearing]): View => {
    const b = bearing * Math.PI / 180;
    return { name: `fit-${slug}-${name}`, pos: [x + reach * Math.sin(b), height + reach * 0.35, z + reach * Math.cos(b)], target: [x, height / 2, z], hour: 13 };
  });
  // Straight down, north up. The small z offset keeps the camera's up vector defined.
  return [...corners, { name: `fit-${slug}-top`, pos: [x, height + reach * 2, z - 0.5], target: [x, 0, z], hour: 12 }];
}

/** Eye-level match of a reference photo taken at (lat, lon) looking along a compass heading. */
export function photoView(slug: string, which: 1 | 2, lat: number, lon: number, heading: number, aim: number, reach = 40): View {
  const { x, z } = toLocal({ lat, lon });
  const h = heading * Math.PI / 180;
  return { name: `fit-${slug}-photo${which}`, pos: [x, 2.5, z], target: [x + reach * Math.sin(h), aim, z + reach * Math.cos(h)], hour: 13 };
}
