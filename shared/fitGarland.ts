import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

// Garland Hall, grid 6.6 deg. u runs north-ish, w runs east-ish. Plan from the OSM ring.
// Historic brick wings use USGS lidar eaves and rises. The east addition (glass and red fiber cement, opened 2025)
// postdates the lidar, so its heights are estimates read from the Skanska and Hustler photos.
const flat = (u: Volume["u"], w: Volume["w"], eave: number, extra: Partial<Volume> = {}): Volume =>
  ({ u, w, eave, roof: "flat", ...extra });

// Addition plan with a 4 m chamfer at the south-east corner (low u, high w). Estimate from the Skanska hero photo.
const ADDITION: [number, number][] = [[-196, 141], [-150, 141], [-150, 160], [-192, 160], [-196, 156]];

// The reopening photograph shows a glazed end facing north. A dark bronze grid
// runs between the historic pavilion and the red fiber-cement wall facing east.
const additionDetails: Slab[] = [
  { u: [-150.12, -149.96], w: [141, 160], y0: 0, h: 19.85, tone: "garlandGlass" },
];
for (let w = 141; w <= 160; w += 1.9) {
  additionDetails.push({ u: [-149.91, -149.78], w: [w - 0.045, w + 0.045], y0: 0, h: 20, tone: "iron" });
}
for (const y of [3.35, 4.4, 7.95, 9.6, 12.95, 14.45, 17.85, 19.85]) {
  additionDetails.push({ u: [-149.91, -149.78], w: [141, 160], y0: y, h: 0.09, tone: "iron" });
}
for (let u = -191.7; u < -150.2; u += 1.85) {
  additionDetails.push({ u: [u, u + 0.085], w: [160, 160.075], y0: 0, h: 4.4, tone: "iron" });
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
for (const [w, start, end] of [[141, -150, -141], [142.6, -200, -196]] as const) {
  for (const y of [1.6, 5.2, 9.1, 13.05]) {
    for (let u = start + 1.15; u < end - 0.5; u += 2.55) {
      windows.push({ u, w, y, axis: "w", width: 1.18, height: 2.38, profile: "sash" });
    }
  }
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

// Punch three rows of narrow dark openings into the east panel wall.
for (const y of [5.1, 9.65, 14.2]) {
  for (let u = -189.9; u < -151; u += 3.55) {
    windows.push({ u, w: 160, axis: "w", y, width: 1.36, height: 3.35, clearGlass: true });
  }
}
// The old north pavilion has three close-set central sashes flanked by single windows.
for (const y of [1.15, 5.2, 9.1, 13.05]) {
  for (const w of [123.1, 128.35, 130.2, 132.05, 137.2]) {
    windows.push({ u: -141, w, y, width: 1.22, height: 2.45, columns: 1 });
  }
}
windows.push({ u: -171.5, w: 123.2, axis: "w", flip: true, y: 10.05, width: 4.3, height: 3.35, columns: 3 });

export const GARLAND: Massing = {
  grid: 6.6,
  baseH: 4, // estimate: limestone ground floor, about 4 m in hustler-exterior-angled
  baseTone: "stone",
  featureWindows: windows,
  volumes: [
    // Main block with hipped roof between the two gabled end pavilions (lidar eave 17.1, rise 3.1).
    { u: [-190.4, -152.6], w: [124.8, 141], eave: 17.1, roof: "hip", ridge: 3.1, ridgeAlong: "u", facade: "brick_wilson", bands: [4.2] },
    // End pavilions, ridge across the building (lidar 17.6 and 18.2 eave).
    { u: [-152.6, -141], w: [119.6, 141], eave: 17.6, roof: "gable", ridge: 2.6, ridgeAlong: "w", facade: "brick_wilson", bands: [4.2] },
    { u: [-200, -190.4], w: [120.5, 142.6], eave: 18.2, roof: "gable", ridge: 2.2, ridgeAlong: "w", facade: "brick_wilson", bands: [4.2] },
    // Full-height stone entrance bay, 7 m wide, 1.6 m proud of the west wall, to about 18.2 m (estimate, just above the 17.1 m eave).
    flat([-175, -168], [123.2, 124.8], 18.2, { y0: 9.65, solidWall: "stone" }),
    // East addition ground floor, concrete under the glass storefront (4.4 m, estimate).
    flat([-196, -150], [141, 160], 4.4, { outline: ADDITION, solidWall: "garlandGlass" }),
    // Red fiber-cement panel floors above 4.4 m. Estimated top 20 m, about 1.1 times the historic brick eave.
    flat([-196, -150], [141, 160], 20, { y0: 4.4, outline: ADDITION, solidWall: "garlandPanel" }),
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
    { u: [-175.08, -167.92], w: [123.1, 124.9], y0: 18.2, h: 0.18, tone: "limestone" },
    { u: [-174.8, -168], w: [120.2, 122], y0: 4.55, h: 0.3, tone: "limestone", foundation: true, facadeGrade: true },
    // Forecourt planter and retaining wall west of the entrance, 1.5 m, straight approximation of the curve.
    { u: [-190.4, -174.8], w: [121.2, 123.4], h: 1.5, tone: "stone", cap: true },
    { u: [-168.2, -153], w: [118.3, 120.0], h: 1.5, tone: "stone", cap: true },
    // Stone courses above the vault and below the upper tripartite window.
    { u: [-174.85, -168.15], w: [122.88, 123.2], y0: 9.65, h: 0.26, tone: "limestone" },
    { u: [-174.85, -168.15], w: [122.98, 123.2], y0: 13.55, h: 0.24, tone: "limestone" },
    // Set-back glass top floor to 22 m (estimate).
    { u: [-194, -178], w: [143, 158], y0: 20, h: 2, tone: "garlandGlass" },
    // Glass chamfer corner column, full height.
    { u: [-194.2, -193.8], w: [155.2, 160.8], y0: 0, h: 20, tone: "garlandGlass", turn: -45 },
  ],
  pavements: [
    // Brick paver walk east of the addition.
    { points: [[-196, 160], [-150, 160], [-150, 166], [-196, 166]], tone: "paving" },
  ],
  groundRails: [[[-194, 167.5], [-152, 167.5]]],
};
