import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

// Garland Hall, grid 6.6 deg. u runs north-ish, w runs east-ish. Plan from the OSM ring.
// Historic brick wings use USGS lidar eaves and rises. The east addition (opened 2025) postdates the lidar, so its
// heights are estimates read from the October 2025 Google Earth obliques against the historic eave.
const flat = (u: Volume["u"], w: Volume["w"], eave: number, extra: Partial<Volume> = {}): Volume =>
  ({ u, w, eave, roof: "flat", ...extra });

// Addition plan from the October 2025 Google Earth frames (README in the private reference folder), south to north:
// a brick pavilion with a flat roof, a narrow glazed joint, the red fiber-cement wing over a dark glazed ground floor,
// and a glazed north end. Corners are square in earth-oblique-h0 and h315, so the earlier chamfer is gone.
// Splits along u are estimates scaled from the straight-on east face in earth-oblique-h270 (about 46 m end to end).
const SOUTH = -196, PAVILION_N = -186.5, RED_S = -185.1, NORTH = -150;
const EAST = 160, JOINT_W = 146; // pavilion spans w 146..160; the glazed joint fills w 141..146 beside it on the south face
const GROUND = 4.4; // dark glazed ground floor under the red panels (estimate)
const RED_TOP = 20; // red parapet top. Estimate: about 1.15 times the 17.1 m lidar eave of the historic hip, from h225 and h270
const PAVILION_TOP = 20.4; // pavilion parapet sits a little above the red wing in h270 (estimate)
const WHITE_TOP = 23.5; // white top storey, about 3.5 m of panel showing above the red parapet in h270 (estimate, round 2: was 24.2)
const WHITE_U: [number, number] = [-187, NORTH], WHITE_W: [number, number] = [149, 157.5]; // set back 2.5 m from the east face, west edge from earth-topdown
// At the north end the white storey widens west to about w 145.7 over the glazed end (earth-oblique-h180), with a lower
// screened mechanical box beside it reaching the slate hip: together a white band across the top of the north face.
const WHITE_NORTH: [number, number] = [-153, NORTH], WHITE_NORTH_W0 = 145.7;
const MECH_TOP = RED_TOP + 2.5; // mechanical box about 4.2 x 3 x 2.5 m (estimate)

const additionDetails: Slab[] = [
  // Glazed north end (reopening photograph and earth-oblique-h180), dark bronze grid over the glass.
  { u: [NORTH - 0.12, NORTH + 0.04], w: [141, EAST], y0: 0, h: RED_TOP - 0.15, tone: "towerGlass" }, // pale reflective grey-teal in img0897; Earth h180 reads darker
];
for (let w = 141; w <= EAST; w += 1.5) { // roughly 1.5 m cells (img0897)
  additionDetails.push({ u: [NORTH + 0.09, NORTH + 0.22], w: [w - 0.03, w + 0.03], y0: 0, h: RED_TOP, tone: "deck" }); // thin dark grey mullions
}
for (let y = 1.5; y < RED_TOP; y += 1.5) {
  additionDetails.push({ u: [NORTH + 0.09, NORTH + 0.22], w: [141, EAST], y0: y, h: 0.06, tone: "deck" });
}
// Dark glazed ground floor along the red wing, with a bronze mullion every 1.85 m.
additionDetails.push({ u: [RED_S, NORTH], w: [EAST, EAST + 0.04], y0: 0, h: GROUND, tone: "glass" });
for (let u = RED_S + 0.9; u < NORTH - 0.2; u += 1.85) {
  additionDetails.push({ u: [u, u + 0.085], w: [EAST, EAST + 0.075], y0: 0, h: GROUND, tone: "iron" });
}
additionDetails.push({ u: [RED_S, NORTH], w: [EAST, EAST + 0.09], y0: GROUND - 0.12, h: 0.12, tone: "iron" });

// Red wing windows (earth-oblique-h225, h270 and h315 agree): ten column groups south to north, pairs except a single
// in the 6th and 10th, three rows. Each group sits in a framed vertical panel strip; the bottom row reads paler.
const RED_GROUPS = [2, 2, 2, 2, 2, 1, 2, 2, 2, 1];
const RED_PITCH = 3.17, RED_FIRST = RED_S + 3.6; // group centres, scaled from h270
const RED_SILLS = [5.5, 9.7, 13.9], RED_WIN_H = 2.7, RED_WIN_W = 0.8, RED_GAP = 0.24; // estimates, about 4.2 m storeys
const darkWindow = (u: number, w: number, y: number, width: number, height: number, axis: "u" | "w", out: 1 | -1, tone: Slab["tone"]): void => {
  const span = (c: number, half: number): [number, number] => [c - half, c + half];
  const face = (d0: number, d1: number): [number, number] => out > 0 ? [d0, d1] : [-d1, -d0];
  const frame = face(0, 0.05), pane = face(0, 0.07);
  const at = (d: [number, number], half: number, c: number): Pick<Slab, "u" | "w"> =>
    axis === "w" ? { u: span(c, half), w: [w + d[0], w + d[1]] } : { u: [u + d[0], u + d[1]], w: span(c, half) };
  const c = axis === "w" ? u : w;
  additionDetails.push({ ...at(frame, width / 2 + 0.06, c), y0: y - 0.06, h: height + 0.12, tone: "towerConcrete" }); // light grey frame (h225, h315 close crops)
  additionDetails.push({ ...at(pane, width / 2 - 0.02, c), y0: y + 0.02, h: height - 0.04, tone });
};
RED_GROUPS.forEach((count, i) => {
  const u = RED_FIRST + RED_PITCH * i;
  const offsets = count === 2 ? [-(RED_WIN_W + RED_GAP) / 2, (RED_WIN_W + RED_GAP) / 2] : [0];
  RED_SILLS.forEach((y, row) => {
    for (const d of offsets) darkWindow(u + d, EAST, y, RED_WIN_W, RED_WIN_H, "w", 1, row === 0 ? "glass" : "iron");
  });
  // Panel joints framing the column strip.
  const half = count === 2 ? RED_WIN_W + RED_GAP / 2 + 0.22 : RED_WIN_W / 2 + 0.22;
  for (const side of [-1, 1]) {
    additionDetails.push({ u: [u + side * half - 0.03, u + side * half + 0.03], w: [EAST, EAST + 0.03], y0: RED_SILLS[0]! - 0.5, h: RED_SILLS[2]! + RED_WIN_H - RED_SILLS[0]! + 1, tone: "ribConcrete" });
  }
});
// Pale coping on the red parapet.
additionDetails.push({ u: [RED_S, NORTH], w: [EAST - 0.25, EAST + 0.06], y0: RED_TOP - 0.05, h: 0.3, tone: "white" });
additionDetails.push({ u: [NORTH - 0.25, NORTH + 0.06], w: [141, EAST], y0: RED_TOP - 0.05, h: 0.3, tone: "white" });
// Red panel seams about every 1.5 m, behind the window frames.
for (let u = RED_S + 0.75; u < NORTH; u += 1.5) {
  additionDetails.push({ u: [u - 0.02, u + 0.02], w: [EAST, EAST + 0.015], y0: GROUND, h: RED_TOP - GROUND, tone: "ribConcrete" });
}
// The west face of the addition above the slate eave reads pale grey panel, not red (h315).
additionDetails.push({ u: [RED_S, NORTH], w: [140.92, 141], y0: 17.1, h: RED_TOP - 17.1, tone: "white" });

// White top storey: three small square openings and four downpipes on the east face (h270, h315).
// Sizes remeasured from h270 against the red window pitch: about 1.6 x 1.7, 2.4 x 2.0 and 1.0 x 2.0 m (estimates).
for (const [u, width, height] of [[-176.5, 1.6, 1.7], [-165, 2.4, 2.0], [-153.2, 1.0, 2.0]] as const) {
  additionDetails.push({ u: [u - width / 2 - 0.07, u + width / 2 + 0.07], w: [WHITE_W[1], WHITE_W[1] + 0.04], y0: 20.9 - 0.07, h: height + 0.14, tone: "iron" });
  additionDetails.push({ u: [u - width / 2, u + width / 2], w: [WHITE_W[1], WHITE_W[1] + 0.06], y0: 20.9, h: height, tone: "towerGlassPale" });
}
for (const u of [-180.3, -168.2, -156.2]) {
  additionDetails.push({ u: [u - 0.08, u + 0.08], w: [WHITE_W[1], WHITE_W[1] + 0.12], y0: RED_TOP, h: WHITE_TOP - RED_TOP - 0.2, tone: "iron" });
}
// Four skylights in a row between the slate hip and the white storey (earth-topdown, h0): about 5.6 x 3.6 m, the middle
// two nearly touching. Low glass boxes with bronze ribs.
for (const c of [-158.8, -166.4, -170.4, -177.4]) {
  const u: [number, number] = [c - 1.8, c + 1.8], w: [number, number] = [143.3, 149]; // earth-topdown: about 2.3 m east of the slate eave, abutting the white storey
  additionDetails.push({ u, w, y0: RED_TOP, h: 0.25, tone: "white" }); // curb
  additionDetails.push({ u: [u[0] + 0.12, u[1] - 0.12], w: [w[0] + 0.12, w[1] - 0.12], y0: RED_TOP + 0.25, h: 0.55, tone: "garlandGlass" });
  for (let k = 1; k < 4; k++) {
    const r = u[0] + (u[1] - u[0]) * k / 4;
    additionDetails.push({ u: [r - 0.05, r + 0.05], w: [w[0] + 0.1, w[1] - 0.1], y0: RED_TOP + 0.25, h: 0.6, tone: "iron" });
  }
}

// South brick pavilion (earth-oblique-h0, h270, h315): piers, two columns of three full-height slot windows under
// three short upper windows with stone sills on the south face, one such column on the east face.
const SLOT_Y = 0.7, SLOT_H = 9.5, SLOT_W = 0.68, SLOT_PITCH = 1.02; // estimates scaled from h0
const UPPER_Y = 12.3, UPPER_H = 3.6, UPPER_W = 0.74;
const pavilionColumn = (c: number, axis: "u" | "w", face: number, out: 1 | -1): void => {
  for (const d of [-SLOT_PITCH, 0, SLOT_PITCH]) {
    const u = axis === "w" ? c + d : face, w = axis === "w" ? face : c + d;
    darkWindow(u, w, SLOT_Y, SLOT_W, SLOT_H, axis, out, "iron");
    darkWindow(u, w, UPPER_Y, UPPER_W, UPPER_H, axis, out, "iron");
    const sill = (lo: number, hi: number): [number, number] => out > 0 ? [lo, hi] : [-hi, -lo];
    const s = sill(0, 0.14);
    additionDetails.push(axis === "w"
      ? { u: [u - UPPER_W / 2 - 0.1, u + UPPER_W / 2 + 0.1], w: [face + s[0], face + s[1]], y0: UPPER_Y - 0.22, h: 0.16, tone: "limestone" }
      : { u: [face + s[0], face + s[1]], w: [w - UPPER_W / 2 - 0.1, w + UPPER_W / 2 + 0.1], y0: UPPER_Y - 0.22, h: 0.16, tone: "limestone" });
  }
};
pavilionColumn(150.6, "u", SOUTH, -1);
pavilionColumn(155.4, "u", SOUTH, -1);
pavilionColumn((SOUTH + PAVILION_N) / 2, "w", EAST, 1);
// Limestone blocks at the pier heads beside the upper windows, a low limestone base and a pale coping.
for (const w of [147.4, 153, 158.6]) {
  additionDetails.push({ u: [SOUTH - 0.12, SOUTH], w: [w - 0.6, w + 0.6], y0: 14.6, h: 1.4, tone: "limestone" });
}
additionDetails.push({ u: [SOUTH - 0.1, SOUTH + 0.02], w: [JOINT_W, EAST + 0.1], y0: 0, h: 0.6, tone: "limestone", foundation: true });
additionDetails.push({ u: [SOUTH, PAVILION_N], w: [EAST - 0.02, EAST + 0.1], y0: 0, h: 0.6, tone: "limestone", foundation: true });
additionDetails.push({ u: [SOUTH - 0.12, PAVILION_N], w: [JOINT_W, EAST + 0.12], y0: PAVILION_TOP - 0.2, h: 0.5, tone: "limestone" }); // cream stone cap
// Glazed joints: the south face west of the pavilion and the east face between the pavilion and the red wing.
additionDetails.push({ u: [SOUTH + 0.52, SOUTH + 0.6], w: [141, JOINT_W], y0: 0, h: RED_TOP - 0.2, tone: "glass" });
additionDetails.push({ u: [PAVILION_N, RED_S], w: [EAST - 0.3, EAST - 0.22], y0: 0, h: RED_TOP - 0.2, tone: "glass" });
for (let w = 141.9; w < JOINT_W; w += 1.25) {
  additionDetails.push({ u: [SOUTH + 0.48, SOUTH + 0.52], w: [w - 0.04, w + 0.04], y0: 0, h: RED_TOP - 0.2, tone: "iron" });
}
for (const y of [GROUND, 8.6, 12.8, 17.0]) {
  additionDetails.push({ u: [SOUTH + 0.48, SOUTH + 0.52], w: [141, JOINT_W], y0: y, h: 0.08, tone: "iron" });
  additionDetails.push({ u: [PAVILION_N, RED_S], w: [EAST - 0.22, EAST - 0.18], y0: y, h: 0.08, tone: "iron" });
}

const windows: FeatureWindow[] = [];
// Library Lawn archive view: three tall sashes per bay, with a common pale sill.
// The end blocks project past the central wall, so each row has its own wall plane.
for (const [w, bays] of [
  [124.8, [-187.4, -182.8, -178.2, -165, -160.4, -155.8]],
  [119.6, [-149.8, -144.1]],
  [120.5, [-197.5, -192.8]],
] as const) {
  for (const y of [4.85, 8.95, 13.05]) {
    for (const u of bays) {
      for (const offset of [-1.09, 0, 1.09]) {
        windows.push({ u: u + offset, w, y, axis: "w", flip: true, width: 0.85, height: 2.48, profile: "sash" });
      }
      additionDetails.push({ u: [u - 1.58, u + 1.58], w: [w - 0.20, w + 0.02], y0: y - 0.12, h: 0.14, tone: "limestone" });
    }
  }
}
// Continue the sash rhythm along exposed sides where the panel wing stops.
{
  const u = -200, flip = true;
  for (const y of [2.0, 5.2, 9.1, 13.05]) {
    for (const w of [123.3, 126.3, 129.3, 132.3, 135.3, 138.3]) {
      windows.push({ u, w, y, flip, width: 1.18, height: 2.38, profile: "sash" });
    }
  }
}
for (const y of [1.6, 5.2, 9.1, 13.05]) {
  for (let u = -200 + 1.15; u < -196 - 0.5; u += 2.55) {
    windows.push({ u, w: 142.6, y, axis: "w", width: 1.18, height: 2.38, profile: "sash" });
  }
}
// North pavilion east return beside the glazed north end (web img0897): two groups of three sashes on each brick
// floor, and larger single windows in the limestone ground storey. Positions are estimates.
for (const y of [5.2, 9.1, 13.05]) {
  for (const c of [-147.6, -143.5]) {
    for (const d of [-0.95, 0, 0.95]) windows.push({ u: c + d, w: 141, y, axis: "w", width: 0.82, height: 2.38, profile: "sash" });
  }
}
for (const u of [-148.4, -146.4, -144.4, -142.4]) {
  windows.push({ u, w: 141, y: 1.2, axis: "w", width: 1.3, height: 2.3, profile: "sash" });
}
for (const u of [-174.25, -168.75]) {
  additionDetails.push({ u: [u - 0.68, u + 0.68], w: [121.87, 122.04], y0: 4.85, h: 4.8, tone: "limestone" });
}
// Refinished wood leaves, each with three glazed lights above three inset panels.
for (const u of [-172.1, -170.9]) {
  additionDetails.push({ u: [u - 0.57, u + 0.57], w: [124.54, 124.61], y0: 4.88, h: 2.67, tone: "door" });
  for (const d of [-0.33, 0, 0.33]) {
    additionDetails.push({ u: [u + d - 0.125, u + d + 0.125], w: [124.50, 124.54], y0: 6.35, h: 0.94, tone: "glass" });
  }
}

// The old north pavilion has three close-set central sashes flanked by single windows.
for (const y of [1.15, 5.2, 9.1, 13.05]) {
  for (const w of [123.1, 128.35, 130.2, 132.05, 137.2]) {
    windows.push({ u: -141, w, y, width: 1.22, height: 2.45, columns: 1 });
  }
}
windows.push({ u: -171.5, w: 123.2, axis: "w", flip: true, y: 10.05, width: 4.3, height: 3.35, columns: 3 });

// Elliptical planting bed: centre (u, w), half lengths along u and w.
function ellipseBed(u: number, w: number, ru: number, rw: number): [number, number][] {
  return Array.from({ length: 16 }, (_, i): [number, number] => {
    const a = (2 * Math.PI * i) / 16;
    return [u + ru * Math.cos(a), w + rw * Math.sin(a)];
  });
}

// Small triangular vents on the east slope of the slate hip (earth-topdown, h180, h315), stepped boxes in a pale grey
// to read as about 1.6 m triangles. The slope surface height at w comes from the lidar eave 17.1 and rise 3.1.
const hipVents: Slab[] = [-181, -160.2].flatMap((u): Slab[] => {
  const w = 137.5, roof = 17.1 + 3.1 * (141 - w) / 8.1 - 0.25;
  return [[0.8, 0, 0.45], [0.5, 0.45, 0.35], [0.2, 0.8, 0.3]].map(([half, lift, h]): Slab =>
    ({ u: [u - half!, u + half!], w: [w - 0.5, w + 0.6], y0: roof + lift!, h: h!, tone: "patio" }));
});

export const GARLAND: Massing = {
  grid: 6.6,
  baseH: 4, // estimate: limestone ground floor, about 4 m in hustler-exterior-angled
  baseTone: "stone",
  baseWarm: true, // cream limestone ground storey in img0897, not grey
  featureWindows: windows,
  volumes: [
    // Main block with hipped roof between the two gabled end pavilions (lidar eave 17.1, rise 3.1).
    { u: [-190.4, -152.6], w: [124.8, 141], eave: 17.1, roof: "hip", ridge: 3.1, ridgeAlong: "u", facade: "brick_wilson", bands: [4.2] },
    // End pavilions, ridge across the building (lidar 17.6 and 18.2 eave).
    { u: [-152.6, -141], w: [119.6, 141], eave: 17.6, roof: "gable", ridge: 2.6, ridgeAlong: "w", facade: "brick_wilson", bands: [4.2] },
    { u: [-200, -190.4], w: [120.5, 142.6], eave: 18.2, roof: "gable", ridge: 2.2, ridgeAlong: "w", facade: "brick_wilson", bands: [4.2] },
    // Full-height stone entrance bay, 7 m wide, 1.6 m proud of the west wall, to about 18.2 m (estimate, just above the 17.1 m eave).
    flat([-175, -168], [123.2, 124.8], 18.2, { y0: 9.65, solidWall: "stone" }),
    // South brick pavilion of the addition, plain coursed brick with fitted slot windows (y0 0 keeps the stone plinth off).
    flat([SOUTH, PAVILION_N], [JOINT_W, EAST], PAVILION_TOP, { y0: 0, facade: "brick_garland_plain", blankFacade: "brick_garland_plain", floors: 4, roofColor: "membrane" }),
    // Glazed joints: south face west of the pavilion (set back 0.6 m) and the east face strip between pavilion and red wing.
    flat([SOUTH + 0.6, RED_S], [141, JOINT_W], RED_TOP - 0.2, { solidWall: "garlandGlass", roofColor: "membrane" }),
    flat([PAVILION_N, RED_S], [JOINT_W, EAST - 0.3], RED_TOP - 0.2, { solidWall: "garlandGlass", roofColor: "membrane" }),
    // Red wing: dark glazed ground floor, red fiber-cement panels above to the parapet, flat white membrane roof.
    flat([RED_S, NORTH], [141, EAST], GROUND, { solidWall: "garlandGlass" }),
    flat([RED_S, NORTH], [141, EAST], RED_TOP, { y0: GROUND, solidWall: "garlandPanel", roofColor: "membrane" }),
    // White and grey panel top storey, flat roof, flush with the glazed north end (h180, img0897).
    flat(WHITE_U, WHITE_W, WHITE_TOP, { y0: RED_TOP, solidWall: "white", roofColor: "membrane" }),
    // North end: the white storey widens west, then the screened mechanical box steps down to the slate (h180, topdown).
    flat(WHITE_NORTH, [WHITE_NORTH_W0, WHITE_W[0]], WHITE_TOP, { y0: RED_TOP, solidWall: "white", roofColor: "membrane" }),
    flat(WHITE_NORTH, [141.5, WHITE_NORTH_W0], MECH_TOP, { y0: RED_TOP, solidWall: "white", roofColor: "membrane" }),
  ],
  passages: [{
    // The wooden doors sit against the main wall behind a projecting pointed stone vestibule.
    bearingOffset: 90, u: [122, 124.8], w: [168, 175], floor: [4.85, 4.85], top: 9.65,
    mouth: { width: 3.35, spring: 2.4, height: 3.95 },
    vault: { width: 3.52, spring: 2.48, height: 4.02 },
    foundation: true, bands: [], recesses: [],
  }],
  doors: [{ u: -171.5, w: 124.8, y: 4.85, width: 2.4, height: 3.45,
    axis: "w", flip: true, arch: 0.75, pointed: true }],
  stairs: [
    { u: -171.5, w: 120.2, y0: 3.14, width: 5, axis: "w", flip: true, rise: 1.71, trim: true, light: true, rails: true },
  ],
  ramps: [
    { u: [-168, -153], w: [120.2, 122], y: [4.85, 2.10], axis: "u", rails: true, tone: "stone" },
  ],
  slabs: [
    ...additionDetails,
    ...hipVents,
    // 0.3 m stone curb between the east planting strip and the walk.
    { u: [-196, -150], w: [162, 162.3], h: 0.3, tone: "stone" },
    { u: [-175.08, -167.92], w: [123.1, 124.9], y0: 18.2, h: 0.18, tone: "limestone" },
    { u: [-174.8, -168], w: [120.2, 122], y0: 4.55, h: 0.3, tone: "limestone", foundation: true, facadeGrade: true },
    // Forecourt planter and retaining wall west of the entrance, 1.5 m, straight approximation of the curve.
    { u: [-190.4, -174.8], w: [121.2, 123.4], h: 1.5, tone: "stone", cap: true },
    { u: [-168.2, -153], w: [118.3, 120.0], h: 1.5, tone: "stone", cap: true },
    // Stone courses above the vault and below the upper tripartite window.
    { u: [-174.85, -168.15], w: [122.88, 123.2], y0: 9.65, h: 0.26, tone: "limestone" },
    { u: [-174.85, -168.15], w: [122.98, 123.2], y0: 13.55, h: 0.24, tone: "limestone" },
  ],
  pavements: [
    // 2 m planted strip along the east face behind a 0.3 m curb (earth-oblique-h225), then the paver walk.
    { points: [[-196, 160], [-150, 160], [-150, 162], [-196, 162]], tone: "mulch" },
    { points: [[-196, 162.3], [-150, 162.3], [-150, 166], [-196, 166]], tone: "cobble2" },
    // Paver plaza in front of the south pavilion (earth-oblique-h0), extent estimated.
    { points: [[-204, 141], [-196, 141], [-196, 166], [-204, 166]], tone: "cobble2" },
    // Two planted beds, about 6 x 2 m, on the plaza's south edge (earth-oblique-h0).
    { points: [[-204, 143], [-202, 143], [-202, 149], [-204, 149]], tone: "mulch" },
    { points: [[-204, 153], [-202, 153], [-202, 159], [-204, 159]], tone: "mulch" },
    // Paver walk to the glazed north end between mulch beds (web img0897), extent estimated.
    { points: [[-150, 147], [-133, 147], [-133, 153], [-150, 153]], tone: "cobble2" },
    // Two elliptical mulch beds about 8 x 3 m flanking the walk (img0897).
    { points: ellipseBed(-144.5, 145.1, 4, 1.5), tone: "mulch" },
    { points: ellipseBed(-144.5, 154.9, 4, 1.5), tone: "mulch" },
  ],
  // Black handrails along the east walk and both sides of the north approach (img0897).
  groundRails: [[[-194, 167.5], [-152, 167.5]], [[-149, 147.25], [-139.5, 147.25]], [[-149, 152.75], [-139.5, 152.75]]],
};
