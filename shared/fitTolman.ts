import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

// The two shallow bays in the Alumni Lawn wall also appear in the mapped footprint.
// Their roof ridges run into the main roof. The chimneys sit where the roof scan peaks.
const centerFace = -175.7;
const bayFace = -175.08;
const doorCenter = 32.82;
const bays = [26.72, 38.78];
const plainBrick = "brick_alumni_lawn_plain";
const centralWindows: FeatureWindow[] = [];
// Each lawn-facing end has one vertical stack continuing into the gable.
for (const [u, w] of [[-169.9,49.13],[-170.3,16.465]] as const) {
  for (const y of [2.7,5.75,8.78,11.67]) {
    centralWindows.push({ u, w, y, width: 1.55, height: 1.72, columns: 2, profile: "sash" });
  }
}


for (const y of [2.78, 6.15, 9.15]) {
  for (const w of bays) {
    centralWindows.push({
      u: bayFace, w, y, width: y < 3 ? 2.92 : 2.42,
      height: y < 3 ? 2.45 : 1.92, profile: "sash", columns: 3, depth: 0.11,
    });
  }
  for (const w of [23.15, 29.45, 36.15, 42.26]) {
    for (const offset of [-0.41, 0.41]) {
      centralWindows.push({ u: centerFace, w: w + offset, y, width: 0.62, height: 1.92, profile: "sash", columns: 1 });
    }
  }
  if (y > 3) centralWindows.push({ u: centerFace, w: doorCenter, y, width: 2.32, height: 1.96, profile: "sash", columns: 3 });
  for (const w of [23.25, 26.5, 29.8, 33.05, 36.3, 39.55, 42.45]) {
    centralWindows.push({ u: -185.55, w, y, width: 1.32, height: 1.86, flip: true, profile: "sash", columns: 2 });
  }
}

// The short cross gables are full-height projections, with a slightly higher shoulder than the eaves.
const bayRoofs = bays.map((w): Volume => ({
  u: [-179.86, bayFace], w: [w - 1.68, w + 1.68], eave: 11.94, ridge: 1.35,
  roof: "gable", ridgeAlong: "u", roofColor: "slate", smoothRoof: true, facade: plainBrick, bands: [],
}));

const courtTrim: Slab[] = [];
for (const side of [-1, 1]) {
  const center = doorCenter + side * 0.41;
  courtTrim.push({ u: [centerFace + 0.108, centerFace + 0.13], w: [center - 0.07, center + 0.07],
    y0: 3.26, h: 0.78, tone: "glass" });
}
for (const w of bays) {
  // Each cross gable has a dark attic slit and a raised, pale curb above its large first-floor window.
  courtTrim.push(
    { u: [bayFace, bayFace + 0.06], w: [w - 0.055, w + 0.055], y0: 12.10, h: 0.43, tone: "iron" },
    { u: [bayFace, bayFace + 0.24], w: [w - 1.54, w + 1.54], y0: 5.25, h: 0.15, tone: "limestone" },
    { u: [bayFace, bayFace + 0.21], w: [w - 1.50, w + 1.50], y0: 5.82, h: 0.10, tone: "limestone" },
  );
  for (const offset of [-1.36, -0.45, 0.45, 1.36]) {
    courtTrim.push({ u: [bayFace, bayFace + 0.18], w: [w + offset - 0.05, w + offset + 0.05],
      y0: 5.40, h: 0.42, tone: "limestone" });
  }
}
// The lawn-facing gables have small brick shoulders outside their sloping roof edges.
for (const [u, w] of [[-169.9, 49.13], [-170.3, 16.465]] as const) {
  for (const side of [-1, 1]) {
    for (const [offset, high] of [[4.86, 12.0], [4.39, 12.44]] as const) {
      const center = w + side * offset;
      courtTrim.push({ u: [u - 0.38, u + 0.03], w: [center - 0.23, center + 0.23],
        y0: 11.36, h: high - 11.36, tone: "alumniBrick" });
    }
  }
}

export const TOLMAN: Massing = {
  grid: 59.2,
  baseH: 0,
  closedEaves: true,
  volumes: [
    { u: [-207.08, -169.9], w: [44.04, 54.22], eave: 11.45, roof: "gable", ridge: 2.88, ridgeAlong: "u", roofColor: "slate", smoothRoof: true, floors: 3, fittedGableFront: true, bands: [2.52] },
    { u: [-188.47, -170.3], w: [11.42, 21.51], eave: 11.38, roof: "gable", ridge: 2.85, ridgeAlong: "u", roofColor: "slate", smoothRoof: true, floors: 3, fittedGableFront: true, bands: [2.52] },
    { u: [-185.55, centerFace], w: [21.48, 44.08], eave: 11.42, roof: "gable", ridge: 2.92, ridgeAlong: "w", roofColor: "slate", smoothRoof: true, facade: plainBrick, bands: [2.52] },
    ...bayRoofs,
  ],
  featureWindows: centralWindows,
  doors: [{ paint: "green", u: centerFace, w: doorCenter, y: 1.89, width: 1.72, height: 3.22, arch: 0.91, pointed: true }],
  stair: { u: centerFace, w: doorCenter, y0: 1.23, rise: 0.66, width: 2.74, tread: 0.3, light: true },
  slabs: [
    ...courtTrim,
    ...[22.8, 44.85].flatMap(w => [
      { u: [-181.4, -179.15] as [number, number], w: [w - 0.74, w + 0.74] as [number, number], y0: 12.08, h: 4.26, tone: "alumniBrick" as const },
      { u: [-181.52, -179.03] as [number, number], w: [w - 0.83, w + 0.83] as [number, number], y0: 16.34, h: 0.26, tone: "slate" as const },
    ]),
    // Flush limestone jambs and the horizontal molding identifying the central entrance.
    { u: [-175.71, -175.52], w: [31.5, 31.86], y0: 1.86, h: 3.27, tone: "limestone" },
    { u: [-175.71, -175.52], w: [33.78, 34.14], y0: 1.86, h: 3.27, tone: "limestone" },
    { u: [-175.71, -175.48], w: [31.36, 34.28], y0: 5.13, h: 0.28, tone: "limestone" },
    // Low brick returns flank the open center of the court, rather than crossing the walk.
    ...[27.54, 41.64].map((w): Slab => ({
      u: [-170.83, -166.35], w: [w - 0.19, w + 0.19], onGround: true, h: 0.44, tone: "alumniBrick", cap: true,
    })),
    ...[[27.73, 31.08], [37.32, 41.45]].map(([a, b]): Slab => ({
      u: [-166.73, -166.35], w: [a!, b!], onGround: true, h: 0.44, tone: "alumniBrick", cap: true,
    })),
  ],
  pavements: [
    { points: [[-173, 31.2], [-173, 34.4], [-171.1, 34.4], [-171.1, 41.6],
      [-164.1, 41.6], [-163.94, 27.56], [-171.1, 27.56], [-171.1, 31.2]], tone: "terraceBrick" },
  ],
};
