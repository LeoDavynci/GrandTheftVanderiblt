import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

// Grid and wing widths follow the mapped footprint; ridges follow the half-meter roof scan.
const courtyardWall = -208.1;
const entranceW = 90.3;
const oriels = [82.7, 97.9];

function wing(u: [number, number], w: [number, number], eave: number, ridge: number, along: "u" | "w"): Volume {
  return { u, w, eave, ridge, ridgeAlong: along, roof: "gable", roofColor: "slate", smoothRoof: true,
    facade: "brick_alumni_lawn", floors: 4, bayWidth: 3.9, bands: [3.72, 9.86] };
}

const windows: FeatureWindow[] = [];
const stonework: Slab[] = [];
for (const w of [78.2, 82.7, 86.4, entranceW, 94.2, 97.9, 102.2]) {
  const projecting = oriels.includes(w);
  for (const y of [4.18, 7.28, 10.25]) {
    if (w === entranceW && y < 5) continue;
    const oriel = projecting && y < 9;
    if (!oriel && w !== entranceW) {
      // The bedroom sashes have brick between them; only the big central and stone bays share a surround.
      const pair = y < 5 && (w === 86.4 || w === 94.2);
      for (const offset of pair ? [-0.42, 0.42] : [-0.76, 0, 0.76]) {
        windows.push({ u: courtyardWall, w: w + offset, y, width: 0.61,
          height: 1.94, columns: 1, depth: 0.08, profile: "sash" });
      }
      continue;
    }
    windows.push({ u: courtyardWall, w, y, width: 2.58,
      height: oriel ? 2.35 : 1.94, columns: 3, depth: oriel ? 0.37 : 0.095,
      profile: oriel ? "oriel" : "sash" });
  }
  if (projecting) {
    for (const offset of [-0.92, 0, 0.92]) {
      stonework.push({ u: [courtyardWall + 0.33, courtyardWall + 0.38],
        w: [w + offset - 0.047, w + offset + 0.047], y0: 6.50, h: 0.82, tone: "stone" });
    }
    stonework.push(
      { u: [courtyardWall, courtyardWall + 0.33], w: [w - 1.29, w + 1.29], y0: 6.5, h: 0.82, tone: "limestone" },
      { u: [courtyardWall, courtyardWall + 0.42], w: [w - 1.4, w + 1.4], y0: 3.99, h: 0.19, tone: "limestone" },
    );
  }
}
// A dark wall lantern flanks each side of the limestone hood.
for (const w of [entranceW - 2.52, entranceW + 2.52]) {
  stonework.push(
    { u: [courtyardWall, courtyardWall + 0.21], w: [w - 0.14, w + 0.14], y0: 5.10, h: 0.4, tone: "iron" },
    { u: [courtyardWall + 0.21, courtyardWall + 0.23], w: [w - 0.095, w + 0.095], y0: 5.16, h: 0.27, tone: "stone" },
    { u: [courtyardWall, courtyardWall + 0.25], w: [w - 0.17, w + 0.17], y0: 5.50, h: 0.08, tone: "iron" },
  );
}
// The wooden door has two leaves, each with a small square light and a metal kick plate.
for (const side of [-1, 1]) {
  const center = entranceW + side * 0.54;
  stonework.push(
    { u: [courtyardWall + 0.108, courtyardWall + 0.13], w: [center - 0.51, center + 0.51],
      y0: 3.00, h: 0.22, tone: "towerConcrete" },
    { u: [courtyardWall + 0.108, courtyardWall + 0.13], w: [center - 0.26, center + 0.26],
      y0: 4.76, h: 0.57, tone: "glass" },
    { u: [courtyardWall + 0.13, courtyardWall + 0.15], w: [center - 0.025, center + 0.025],
      y0: 4.76, h: 0.57, tone: "door" },
    { u: [courtyardWall + 0.13, courtyardWall + 0.15], w: [center - 0.26, center + 0.26],
      y0: 5.03, h: 0.045, tone: "door" },
  );
}
// The narrower exposed rear bedrooms use four levels; the higher courtyard meets the second level.
for (const w of [81.7, 85.4, 89.1, 92.8, 96.5, 100.2]) {
  for (const y of [1.25, 4.18, 7.28, 10.25]) {
    windows.push({ u: -218, w, y, flip: true, width: 1.64, height: 1.85, columns: 2, profile: "sash" });
  }
}

export const COLE: Massing = {
  grid: 58.4,
  closedEaves: true,
  volumes: [
    wing([-225, -202.05], [65.95, 75.9], 12.3, 3, "u"),
    { ...wing([-218, courtyardWall], [75.9, 105.7], 12.35, 3.14, "w"), facade: "brick_alumni_lawn_plain" },
    wing([-225.3, -198.4], [105.7, 115.5], 12.7, 2.95, "u"),
    ...oriels.map((w): Volume => ({
      u: [-212.7, courtyardWall + 0.12], w: [w - 1.75, w + 1.75], y0: 12.05,
      eave: 12.44, ridge: 1.42, ridgeAlong: "u", roof: "gable", roofColor: "slate",
      facade: "brick_alumni_lawn_plain", smoothRoof: true, bands: [],
    })),
    // Short rear returns visible where the service side of the spine meets each end block.
    { u: [-219.2, -218], w: [75.9, 79.5], eave: 12.05, roof: "flat", roofColor: "slate", facade: "brick_alumni_lawn_plain" },
    { u: [-219.25, -218], w: [102.05, 105.7], eave: 14.9, roof: "flat", roofColor: "slate", facade: "brick_alumni_lawn_plain" },
    { u: [-214.0, -211.4], w: [75.4, 78.4], y0: 13, eave: 17.5, roof: "flat", facade: "brick_alumni_lawn_plain", roofColor: "slate", bands: [] },
  ],
  featureWindows: windows,
  slabs: [
    ...stonework,
    // Projecting coping at the heads of both stone oriels.
    ...oriels.flatMap((w): Slab[] => [
      { u: [courtyardWall, courtyardWall + 0.43], w: [w - 1.39, w + 1.39], y0: 9.68, h: 0.15, tone: "limestone" },
      { u: [courtyardWall, courtyardWall + 0.48], w: [w - 1.43, w + 1.43], y0: 9.83, h: 0.08, tone: "stone" },
    ]),
    { u: [-214.13, -211.27], w: [75.27, 78.53], y0: 17.5, h: 0.15, tone: "stone" },
    { u: [courtyardWall, courtyardWall + 0.12], w: [89.64, 90.96], y0: 6.78, h: 0.3, tone: "limestone" },
  ],
  doors: [{ u: courtyardWall, w: entranceW, y: 3.13, width: 2.16, height: 3.21, arch: 0.77, pointed: true, hood: true }],
  pavements: [
    // Widen the brick forecourt over the existing path that meets the door.
    { points: [[-208.1, 87.9], [-201.8, 87.9], [-196.1, 87.6], [-195.6, 88.9], [-195.6, 91.85],
      [-196.2, 93.05], [-201.8, 92.8], [-208.1, 92.8]], tone: "terraceBrick" },
  ],
};
