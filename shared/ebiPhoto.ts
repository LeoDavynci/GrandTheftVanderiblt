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
// IMG_5624 shows a seventh arch wrapping past the cross-wing joint.
const bays = [-51.89, -49.08, -46.16, -43.24, -40.32, -37.4, -34.48];
const gables = [-47.62, -41.78, -35.94];
for (const u of bays) {
  const wall = u === -51.89 ? -45.17 : west;
  windows.push({ u, w: wall, axis: "w", y: 5.29, width: u === -51.89 ? 1.94 : 2.56, height: 3.51, columns: 3, profile: "tracery", lancets: true, diamondLights: true, arch: 1.34, trimTone: "limestone" });
  trim(u, wall, u === -51.89 ? 2.05 : 2.63, 5.16, 0.13, 0.19);
  windows.push({ u, w: wall, axis: "w", y: 9.31, width: 1.11, height: 2.04, columns: 1, profile: "sash" });
  // Random-length stone courses run into the brick at different heights.
  for (const side of [-1, 1]) {
    trim(u + side * 0.99, wall, 0.78, side < 0 ? 9.64 : 10.87, 0.16, 0.06, side < 0 ? "patio" : "paving");
    trim(u + side * 1.18, wall, 0.51, side < 0 ? 9.80 : 11.03, 0.18, 0.065, "stone");
  }
}
for (let i = 1; i < bays.length; i++) {
  const u = bays[i]! - 1.46;
  for (let j = 0; j < 11; j++) {
    const tone = (["paving", "stone", "patio", "limestone"] as const)[(i + j * 3) % 4]!;
    trim(u, i === 1 ? -45.17 : west, j < 7 ? 0.35 : 0.35 + (j - 6) * 0.18, 5.27 + j * 0.335, 0.33, 0.052, tone);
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
for (const u of [-50.05, -44.7, -38.86, -33.19]) {
  windows.push({ u, w: west, axis: "w", y: 12.46, width: 1.04, height: 1.75, columns: 1, profile: "sash" });
}
volumes.push({ u: [-36.9, -35.25], w: [-53.16, -51.68], y0: 17.8, eave: 21.75, roof: "flat", facade: "brick_alumni_lawn_plain", bands: [20.18, 21.44], roofColor: "slate" });

// IMG_5642–43, looking up the walk from Alumni. The passage stays open;
// the pointed single light sits above the stone surround, below the eaves.
windows.push({ u: -30.885, w: west, axis: "w", y: 10.13, width: 1.16, height: 1.95,
  columns: 1, arch: 0.57, profile: "sash", trimTone: "limestone" });
for (const u of [-32.42, -29.34]) {
  trim(u, -43.95, 0.42, 9.94, 0.49, 0.06);
  trim(u, -43.95, 0.48, 10.43, 0.1, 0.1);
}
for (const u of [-45.44, -39.6, -33.79]) {
  trim(u, west, 0.105, 9.08, 5.28, 0.15, "iron");
  trim(u, west, 0.22, 13.7, 0.43, 0.21, "iron");
}

// The tall east gable has three separate banks of glass, flanking single
// windows and a light-coloured carved panel just below its apex.
const hall = -23.155, face = -43.62;
for (const [y, height, depth] of [[5.52, 4.36, 0.78], [12.65, 2.94, 0.79], [16.26, 2.31, 0.23]] as const) {
  windows.push({ u: hall, w: face, axis: "w", y, width: 4.48, height, columns: 3,
    profile: "oriel", trimTone: "limestone", depth });
  trim(hall, face, 4.64, y - 0.16, 0.16, depth + 0.08);
  trim(hall, face, 4.64, y + height, 0.14, depth + 0.06);
  for (const side of [-1, 1]) {
    windows.push({ u: hall + side * 3.55, w: face, axis: "w", y, width: 1.13,
      height, columns: 1, profile: "sash", trimTone: "limestone" });
  }
}
trim(hall, face, 4.54, 10.02, 2.47, 0.34);
for (let i = -1; i <= 1; i++) {
  trim(hall + i * 1.39, face, 1.25, 10.31, 1.86, 0.36, "stone");
  trim(hall + i * 1.39, face, 1.04, 10.42, 1.64, 0.38);
}
trim(hall, face, 5.04, 12.25, 0.23, 0.62);
for (const [y, length] of [[21.32, 9.43], [23.54, 5.29], [25.01, 2.5]] as const) {
  trim(hall, face, length, y, 0.17, 0.09);
}
trim(hall, face, 1.26, 21.49, 1.58, 0.16);
trim(hall, face, 0.91, 21.68, 1.2, 0.19, "stone");
trim(hall, face, 1.45, 23.07, 0.13, 0.23);

// Repeat the paired, divided lights above the cloister and along the other
// residential wings. Keep the ground-level doors and link vaults clear.
for (const [u, flip, stations, levels] of [
  [-50.7, false, [-81, -74.1, -67.2, -60.3], [9.5, 12.53]],
  [-29.5, true, [-83.6, -76.4, -69.2, -62], [9.65, 13.04, 17.1]],
  [-80.14, false, [-92, -88.9], [9.5, 12.53]],
  [-17.08, false, [-89.7, -83, -76.6], [9.65, 13.04, 17.1]],
  [-95.03, true, [-80.3, -75.7], [9.5, 12.53]],
] as const) {
  for (const w of stations) for (const y of levels) {
    windows.push({ u, w, flip, y, width: 2.05, height: y === 9.5 ? 2.08 : 2.22,
      columns: 2, profile: "sash", trimTone: "limestone" });
  }
}
for (const [w, stations] of [
  [-110.64, [-88.4, -81.7, -75, -68.3]],
  [-108.14, [-60.5, -44.1, -38.9]],
  [-106.38, [-12.8, -5.7, 1.4, 8.1]],
] as const) {
  for (const u of stations) for (const y of [5.03, 9.07, 13.15, 17.14]) {
    windows.push({ u, w, axis: "w", flip: true, y, width: 2.15, height: 2.28,
      columns: 2, profile: "sash", trimTone: "limestone" });
  }
}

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

// IMG_5623–28. The dining door has twin lamps, a deep stone oriel and
// a narrower shield panel below the gable. The open portal has brick piers.
for (const side of [-1, 1]) {
  const u = -56.7 + side * 2.03;
  trim(u, -44, 0.58, 5.13, 4.68, 0.31, "stone");
  trim(u, -44, 0.67, 5.33, 0.28, 0.4);
  trim(u, -44, 0.35, 6.41, 1.24, 0.46, "iron");
  trim(u, -44, 0.21, 6.52, 1.02, 0.49, "white");
  const pier = -30.885 + side * 1.53;
  slabs.push({ u: [pier - 0.29, pier + 0.29], w: [west, -44.17], y0: 9.98, h: 3.55, facade: "brick_alumni_lawn_plain" });
  trim(pier, -44.17, 0.67, 13.53, 0.14, 0.09);
}
trim(-56.7, -44, 3.81, 13.13, 0.74, 0.82);
trim(-56.7, -44, 1.04, 13.21, 1.01, 0.94, "stone");
trim(-56.7, -44, 1.19, 14.22, 0.14, 1);
trim(-56.7, -44, 0.8, 14.36, 1.5, 0.17);
// Limestone string course above the oriel, below the upper pair of windows.
trim(-56.7, -44, 6.83, 14.38, 0.17, 0.13);
for (const side of [-1, 1]) {
  const x = -56.7 + side * 1.52;
  windows.push({ u: x, w: -44, axis: "w", y: 14.75, width: 1.12, height: 2.63, columns: 1, profile: "sash" });
}
for (const [y, width] of [[18.42, 6.7], [20.5, 4.25], [22.1, 2.15]] as const) {
  trim(-56.7, -44, width, y, .16, .14);
}
for (const u of [-86.11, -80.76, -75.41, -70.06]) {
  trim(u, -42.52, 3.49, 10.15, 0.15, 0.23);
  trim(u, -42.52, 3.76, 11.7, 0.23, 0.28);
}
// IMG_5619. The recessed return opposite the lawn carries tall square lights.
for (const w of [-58.82, -54.62, -50.42]) {
  windows.push({ u: -13.54, w, y: 5.1, width: 2.86, height: 4.42, columns: 3, profile: "oriel" });
  for (const y of [10.42, 14.91]) windows.push({ u: -13.54, w, y, width: 2.16, height: 2.48, columns: 2, profile: "sash" });
}

export const ebiSouth = { windows, slabs, volumes, hoods, dormers };
