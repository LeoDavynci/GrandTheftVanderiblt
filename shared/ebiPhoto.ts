import type { ArchHood, FeatureWindow, MansardDormer, Slab, SlabTone, Volume } from "./buildingSpecs";

// IMG_5604 and IMG_5605, scaled between existing corners. All dimensions relative to the EBI datum.
// The +w campus wall steps back at the historic red wing east of the portal.
const west = -45.46, east = -61.28;
const windows: FeatureWindow[] = [], slabs: Slab[] = [], volumes: Volume[] = [];
const hoods: ArchHood[] = [], dormers: MansardDormer[] = [];
function trim(u: number, w: number, width: number, y0: number, h: number, out: number, tone: SlabTone = "limestone") {
  slabs.push({ u: [u - width / 2, u + width / 2], w: [w - 0.03, w + out], y0, h, tone });
}

// IMG_5604. Each arch contains three pointed lights. The limestone sill above
// the arches carries a row of single sashes and three projecting brick gables.
const bays = [-49.08, -46.16, -43.24, -40.32, -37.4, -34.48];
const gables = [-47.62, -41.78, -35.94];
for (const u of bays) {
  windows.push({ u, w: west, axis: "w", y: 5.29, width: 2.56, height: 3.51, columns: 3, profile: "tracery", lancets: true, diamondLights: true, arch: 1.34, trimTone: "limestone" });
  trim(u, west, 2.63, 5.16, 0.13, 0.19);
  windows.push({ u, w: west, axis: "w", y: 9.31, width: 1.11, height: 2.04, columns: 1, profile: "sash" });
  // Random-length stone courses run into the brick at different heights.
  for (const side of [-1, 1]) {
    trim(u + side * 0.99, west, 0.78, side < 0 ? 9.64 : 10.87, 0.16, 0.06, side < 0 ? "patio" : "paving");
    trim(u + side * 1.18, west, 0.51, side < 0 ? 9.80 : 11.03, 0.18, 0.065, "stone");
  }
}
for (let i = 1; i < bays.length; i++) {
  const u = bays[i]! - 1.46;
  for (let j = 0; j < 11; j++) {
    const tone = (["paving", "stone", "patio", "limestone"] as const)[(i + j * 3) % 4]!;
    trim(u, west, j < 7 ? 0.35 : 0.35 + (j - 6) * 0.18, 5.27 + j * 0.335, 0.33, 0.052, tone);
  }
}
for (const y of [9.04, 11.79, 12.31]) trim(-41.78, west, 17.74, y, 0.13, 0.1);
for (const [i, u] of gables.entries()) {
  const w = west + 0.55;
  volumes.push({ u: [u - 1.52, u + 1.52], w: [-50.4, w], y0: 11.76, eave: 14.99,
    roof: "gable", ridge: 1.68, ridgeAlong: "w", facade: "brick_alumni_lawn_plain", gableTrim: 0.12 });
  windows.push({ u, w, y: 12.45, width: i === 1 ? 2.07 : 1.12, height: 2.24, axis: "w", columns: i === 1 ? 2 : 1, profile: "sash" });
  trim(u, w, 3.08, 11.75, 0.26, 0.08);
  trim(u, w, 3.09, 12.31, 0.14, 0.08);
  trim(u, w, 2.52, 15.13, 0.16, 0.08);
  if (!i) trim(u, w, 1.45, 15.68, 0.14, 0.08);
  for (const side of [-1, 1]) {
    trim(u + side * 1.28, west + 0.24, 0.38, 11.36, 0.4, 0.29);
    trim(u + side * 1.28, west + 0.24, 0.45, 11.62, 0.13, 0.36);
  }
}
for (const u of [-44.7, -38.86, -33.19]) {
  windows.push({ u, w: west, axis: "w", y: 12.46, width: 1.04, height: 1.75, columns: 1, profile: "sash" });
}
volumes.push({ u: [-36.9, -35.25], w: [-53.16, -51.68], y0: 17.8, eave: 21.75, roof: "flat", facade: "brick_alumni_lawn_plain", bands: [20.18, 21.44], roofColor: "slate" });

// IMG_5605. Thin brick facing on the lawn side only. Keep the courtyard side
// of the existing roofs, the Kirkland stairs and the four playable doors.
for (const [left, right, top] of [[-13.54, 10.49, 19.15], [10.49, 23.57, 20.45]] as const) {
  slabs.push({ u: [left, right], w: [east - 0.095, east + 0.015], y0: 3, h: top - 3, facade: "brick_peabody_plain" });
  trim((left + right) / 2, east, right - left, top - 0.2, 0.2, 0.16, "alumniBrick");
}
const front = east + 0.45;
volumes.push({ u: [-4.77, 3.87], w: [-66.7, front], y0: 4.07, eave: 18.94, roof: "gable",
  ridge: 5.14, ridgeAlong: "w", facade: "brick_peabody_plain", gableTone: "divinityBrick", gableRake: true });
trim(-0.45, front, 1.39, 23.39, 1.04, 0.26, "terracotta");
trim(-0.45, front, 1.59, 24.39, 0.16, 0.32, "alumniBrick");
for (const y of [8.31, 12.64, 17.04]) trim(-0.45, front, 8.68, y, 0.18, 0.16, "terracotta");

function sash(u: number, w: number, y: number, width: number, pointed: boolean) {
  windows.push({ u, w, y, axis: "w", width, height: pointed ? 3.04 : 2.76, arch: pointed ? 0.54 : 0,
    trimTone: "iron", glassTone: "glass", columns: 1, transomFraction: 0.47, depth: 0.08 });
  trim(u, w, width + 0.16, y - 0.12, 0.12, 0.18, "terracotta");
  if (!pointed) trim(u, w, width + 0.18, y + 2.76, 0.14, 0.15, "terracotta");
}
for (const u of [-12.3, -10.38, -8.1, -6.36, 5.01, 6.66, 8.88, 11.69, 13.43, 15.88, 17.61, 19.82, 21.81]) {
  sash(u, east, 4.92, 0.94, u === 15.88 || u === 17.61);
  sash(u, east, 8.65, 1.07, false);
  sash(u, east, 12.97, 1.07, u > -10 && u < 19);
}
for (const u of [-3.47, -1.51, -0.45, 0.61, 2.69]) {
  const side = Math.abs(u + 0.45) > 2;
  for (const y of [8.65, 12.97]) sash(u, front, y, side ? 0.84 : 0.75, side && u < 0);
}
for (const u of [-1.86, -0.45, 0.96]) sash(u, front, 17.36, 1.04, false);
sash(-3.42, front, 4.92, 0.92, false);
for (const u of [-11.38, -6.73, 6.72, 11.86, 16.22, 20.59]) {
  const y = u < 10 ? 19.28 : 20.57;
  const w = east - 0.28;
  dormers.push({ u, w, axis: "w", width: 2.31, y,
    height: 2.33, depth: 4.18, rise: 0.59, tone: "bensonSlate", roofTone: "slate" });
  // Silver cladding around a square-headed four-pane sash.
  trim(u, w + 0.16, 2.31, y, 2.33, 0.035, "garlandMetal");
  trim(u, w + 0.19, 1.07, y + 0.13, 1.91, 0.055, "iron");
  trim(u, w + 0.24, 0.94, y + 0.21, 1.76, 0.03, "towerGlassPale");
  trim(u, w + 0.27, 0.035, y + 0.2, 1.78, 0.03, "iron");
  trim(u, w + 0.27, 0.95, y + 1.05, 0.06, 0.03, "iron");
}
// Closed ornamental grille and adjacent narrow timber leaf, both visible from the lawn.
hoods.push(
  { u: -0.45, w: front, axis: "w", y: 4.19, width: 2.77, height: 3.71, rise: 0.93, pointed: true, frameTone: "terracotta", panel: "iron", frame: 0.16 },
  { u: 2.69, w: front, axis: "w", y: 4.18, width: 1.31, height: 3.11, rise: 0.71, pointed: true, frameTone: "terracotta", panel: "door", frame: 0.13 },
);
for (let i = -6; i <= 6; i++) trim(-0.45 + i * 0.183, front + 0.165, i ? 0.034 : 0.08, 4.34, 3.24 - Math.abs(i) * 0.1, 0.04, "olinGlass");
for (const y of [4.48, 5.52, 6.92]) trim(-0.45, front + 0.18, 2.43, y, 0.065, 0.05, "olinGlass");
trim(2.69, front + 0.16, 0.27, 4.76, 2.04, 0.035, "glass");
trim(3.56, front, 0.19, 5.82, 0.46, 0.22, "iron");
trim(3.56, front + 0.22, 0.12, 5.89, 0.32, 0.02, "limestone");

export const ebiSouth = { windows, slabs, volumes, hoods, dormers };
