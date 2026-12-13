import type {
  ArchHood,
  FeatureWindow,
  FittedDoor,
  FittedSign,
  Massing,
  ParapetGable,
  Pavement,
  Slab,
  SlabTone,
  Volume,
} from "./buildingSpecs";

// Neely Auditorium (way/261715435). Grid 59 deg: +u runs ENE (Alumni Lawn -> backstage), +w runs SSE (north -> south).
// Footprint from OSM; roof, tower, and parapet elevations from 0.5 m USGS LiDAR CHM; layout from Vanderbilt Ready floors
// SL0..3; facade openings, buttresses, oriels, and walks from Mar 2026 Google Street View and 2026 overhead imagery.
// Heights are in meters above the baked building base (2.598 m above origin at the SE stagehouse corner).
const GRID = 59;
const W_N = 55.4, W_S = 76.3, W_C = 65.85;
const TRANS_N = 54.9, TRANS_S = 76.8;
const U_TOWER = -82.9, U_ENTRY = -81.8, U_HALL0 = -76.6, U_HALL1 = -49.3, U_TRANS1 = -44.2, U_EAST = -39.3;
const TOWER_IN_N = 61.7, TOWER_IN_S = 70.0;
const STAGE_N = 62.2, STAGE_S = 71.5, SHOULDER_N = 60.5, SHOULDER_S = 73.2, U_SHOULDER_E = -40.5;

const BRICK: SlabTone = "blairBrick";
const STONE: SlabTone = "limestone";
const LOUVER: SlabTone = "ribConcrete";
const DOOR_SLATE: SlabTone = "slate";
const WATER_TABLE_Y = 1.45;
const HALL_EAVE = 10.1, TRANS_U = (U_HALL1 + U_TRANS1) / 2;

type Face = { axis: "u" | "w"; at: number; flip: boolean };
const WEST_ENTRY: Face = { axis: "u", at: U_ENTRY, flip: true };
const WEST_TOWER: Face = { axis: "u", at: U_TOWER, flip: true };
const NORTH_FACE: Face = { axis: "w", at: W_N, flip: true };
const SOUTH_FACE: Face = { axis: "w", at: W_S, flip: false };
const TRANS_NORTH: Face = { axis: "w", at: TRANS_N, flip: true };
const TRANS_SOUTH: Face = { axis: "w", at: TRANS_S, flip: false };
const EAST_FACE: Face = { axis: "u", at: U_EAST, flip: false };
const SHOULDER_EAST: Face = { axis: "u", at: U_SHOULDER_E, flip: false };
const STAGE_NORTH: Face = { axis: "w", at: SHOULDER_N, flip: true };
const STAGE_SOUTH: Face = { axis: "w", at: SHOULDER_S, flip: false };

const onFace = (f: Face, c: [number, number], y0: number, h: number, out: number, tone: SlabTone, inset = 0): Slab => {
  const n: [number, number] = f.flip ? [f.at - out, f.at - inset] : [f.at + inset, f.at + out];
  return f.axis === "w" ? { u: c, w: n, y0, h, tone } : { u: n, w: c, y0, h, tone };
};

const winAt = (
  f: Face,
  c: number,
  y: number,
  width: number,
  height: number,
  extra: Partial<FeatureWindow> = {},
): FeatureWindow => ({
  ...(f.axis === "w" ? { u: c, w: f.at, axis: "w" as const } : { u: f.at, w: c }),
  flip: f.flip,
  y,
  width,
  height,
  trimTone: STONE,
  ...extra,
});

const slabs: Slab[] = [];
const windows: FeatureWindow[] = [];

/** Stepped Collegiate Gothic brick buttress with limestone water-table, mid, and eave caps. */
function addSteppedButtress(f: Face, c: number, width: number, tiers: readonly [number, number][], topCap = true): void {
  const half = width / 2;
  for (let i = 0; i < tiers.length; i++) {
    const [top, depth] = tiers[i]!;
    const y0 = i === 0 ? 0 : tiers[i - 1]![0];
    slabs.push(onFace(f, [c - half, c + half], y0, top - y0, depth, BRICK));
    if (i < tiers.length - 1 || topCap) {
      slabs.push(onFace(f, [c - half - 0.05, c + half + 0.05], top - 0.18, 0.20, depth + 0.06, STONE));
    }
  }
}

/** Add a continuous stone band along a face while interrupting it across doorway/louver openings. */
function addSegmentedBand(f: Face, span: readonly [number, number], gaps: readonly [number, number][], y0: number, h: number, out: number): void {
  const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
  let cursor = span[0];
  for (const [g0, g1] of sorted) {
    if (g0 > cursor) slabs.push(onFace(f, [cursor, g0], y0, h, out, STONE));
    cursor = Math.max(cursor, g1);
  }
  if (cursor < span[1]) slabs.push(onFace(f, [cursor, span[1]], y0, h, out, STONE));
}

/** Tall 3x3 stone-mullioned hall window: FeatureWindow draws the 1/3 transom, a slim slab adds the 2/3 transom. */
function addTall3x3Window(f: Face, c: number, y = 4.35, width = 2.35, height = 4.95): void {
  windows.push(winAt(f, c, y, width, height, { columns: 3, transomFraction: 0.33 }));
  slabs.push(onFace(f, [c - width / 2 + 0.18, c + width / 2 - 0.18], y + height * 0.67, 0.105, 0.195, STONE));
}

/** Projecting 3-light limestone-trimmed oriel bay supported by a brick pedestal and stepped corbel. */
function addOrielBay(f: Face, c: number, corbelY: number, pedH = 1.15, winH = 2.6): void {
  const width = 2.75, half = width / 2;
  const steps = 3;
  for (let i = 0; i < steps; i++) {
    const t = (i + 1) / steps;
    const hHalf = half * (0.68 + 0.32 * t);
    slabs.push(onFace(f, [c - hHalf, c + hHalf], corbelY + i * 0.22, 0.22, 0.22 + t * 0.56, STONE));
  }
  const pedY = corbelY + steps * 0.22;
  slabs.push(onFace(f, [c - half + 0.05, c + half - 0.05], pedY, pedH, 0.72, BRICK));
  const winY = pedY + pedH;
  windows.push(winAt(f, c, winY, width, winH, { depth: 0.72, columns: 3 }));
  slabs.push(onFace(f, [c - half - 0.06, c + half + 0.06], winY + winH, 0.22, 0.80, STONE));
}

/** Visual frame, stone lintel, and slate-blue-gray door leaf for side/service doorways. */
function addSideDoorTrim(f: Face, c: number, y: number, w = 1.4, h = 2.65): void {
  slabs.push(onFace(f, [c - w / 2, c + w / 2], y, h, 0.07, DOOR_SLATE));
  slabs.push(onFace(f, [c - w / 2 - 0.14, c - w / 2], y, h, 0.12, STONE));
  slabs.push(onFace(f, [c + w / 2, c + w / 2 + 0.14], y, h, 0.12, STONE));
  slabs.push(onFace(f, [c - w / 2 - 0.18, c + w / 2 + 0.18], y + h, 0.22, 0.16, STONE));
  slabs.push(onFace(f, [c - w / 2 - 0.22, c + w / 2 + 0.22], y - 0.18, 0.18, 0.32, STONE));
}

// 1. Towers (LiDAR parapet rim 15.5 m = eave 15.2 + 0.29 m coping) + corner buttresses rising to 15.8 m.
const TOWER_Y = 15.2;
const towers: Volume[] = [
  { u: [U_TOWER, U_HALL0], w: [W_N, TOWER_IN_N], eave: TOWER_Y, roof: "flat", roofColor: "membrane", coping: true, bands: [] },
  { u: [U_TOWER, U_HALL0], w: [TOWER_IN_S, W_S], eave: TOWER_Y, roof: "flat", roofColor: "membrane", coping: true, bands: [] },
];

for (const wCenter of [58.55, 73.15]) {
  // Ground pointed arch stone sill ledge, 2nd-level single light aligned with entry bay, 3rd-level 3x3 window.
  slabs.push(onFace(WEST_TOWER, [wCenter - 1.45, wCenter + 1.45], 0.50, 0.22, 0.28, STONE));
  windows.push(winAt(WEST_TOWER, wCenter, 7.0, 1.10, 2.15, { columns: 1 }));
  addTall3x3Window(WEST_TOWER, wCenter, 11.2, 2.35, 3.15);
  for (const offset of [-2.75, 2.75]) {
    addSteppedButtress(WEST_TOWER, wCenter + offset, 0.88, [[1.65, 0.68], [11.0, 0.46], [15.8, 0.28]]);
  }
}

// Tower outer flanks (North on NW tower, South on SW tower) + string courses (water table stops at the west arches).
for (const [f, wSpan, wCenter] of [[NORTH_FACE, [W_N, TOWER_IN_N], 58.55] as const, [SOUTH_FACE, [TOWER_IN_S, W_S], 73.15] as const]) {
  for (const u of [-81.0, -78.5]) windows.push(winAt(f, u, 1.67, 0.95, 1.35, { columns: 1 }));
  windows.push(winAt(f, -79.75, 6.2, 0.95, 1.65, { columns: 1 }));
  addTall3x3Window(f, -79.75, 11.2, 2.35, 3.15);
  for (const u of [-82.45, -77.05]) {
    addSteppedButtress(f, u, 0.88, [[1.65, 0.65], [11.0, 0.44], [15.8, 0.28]]);
  }
  addSegmentedBand(WEST_TOWER, wSpan, [[wCenter - 1.42, wCenter + 1.42]], WATER_TABLE_Y, 0.22, 0.12);
  slabs.push(onFace(f, [U_TOWER, U_HALL0], WATER_TABLE_Y, 0.22, 0.12, STONE));
  for (const y0 of [10.95, 14.55]) {
    slabs.push({ u: [U_TOWER - 0.12, U_HALL0 + 0.12], w: [wSpan[0] - 0.12, wSpan[1] + 0.12], y0, h: 0.22, tone: STONE });
  }
}

// 2. West Entry Bay between towers: recessed 1.1 m behind tower fronts, pitched copper roof continuing the main ridge (12.2 m).
addOrielBay(WEST_ENTRY, W_C, 4.95);
for (const offset of [-2.65, 2.65]) {
  windows.push(winAt(WEST_ENTRY, W_C + offset, 1.67, 1.05, 1.75, { columns: 1 }));
  windows.push(winAt(WEST_ENTRY, W_C + offset, 7.05, 0.95, 2.15, { columns: 1 }));
}
addSegmentedBand(WEST_ENTRY, [TOWER_IN_N, TOWER_IN_S], [[W_C - 1.55, W_C + 1.55]], WATER_TABLE_Y, 0.22, 0.12);
// "NEELY AUDITORIUM" sign frieze backing, flanking warm-amber portal lanterns, and small bulletin box.
slabs.push(onFace(WEST_ENTRY, [W_C - 1.62, W_C + 1.62], 4.58, 0.28, 0.16, "iron"));
for (const offset of [-1.8, 1.8]) {
  slabs.push(onFace(WEST_ENTRY, [W_C + offset - 0.12, W_C + offset + 0.12], 2.52, 0.08, 0.22, "iron"));
  slabs.push(onFace(WEST_ENTRY, [W_C + offset - 0.10, W_C + offset + 0.10], 2.60, 0.28, 0.20, "calhounOchre"));
  slabs.push(onFace(WEST_ENTRY, [W_C + offset - 0.13, W_C + offset + 0.13], 2.88, 0.10, 0.23, "iron"));
}
slabs.push(onFace(WEST_ENTRY, [W_C - 2.38, W_C - 2.02], 1.52, 0.44, 0.12, "iron"));
// Hanging THEATRE banner iron brackets on the outer NW and SW tower west corner piers (sv-w-nw-h115.png, sv-w-front-h45.png).
for (const wBanner of [55.80, 75.90]) {
  slabs.push({ u: [-83.42, -83.34], w: [wBanner - 0.08, wBanner + 0.08], y0: 4.24, h: 0.22, tone: "iron" });
  slabs.push({ u: [-83.42, -83.34], w: [wBanner - 0.08, wBanner + 0.08], y0: 6.72, h: 0.22, tone: "iron" });
  slabs.push({ u: [-84.10, -83.36], w: [wBanner - 0.03, wBanner + 0.03], y0: 4.29, h: 0.06, tone: "iron" });
  slabs.push({ u: [-84.10, -83.36], w: [wBanner - 0.03, wBanner + 0.03], y0: 6.75, h: 0.06, tone: "iron" });
}
// Small utility meter box on NW tower north flank (sv-w-nw-h115.png) and anchored bronze/stone plaza trash receptacle beside NW bench.
slabs.push(onFace(NORTH_FACE, [-79.15, -78.55], 0.65, 0.72, 0.14, DOOR_SLATE));
slabs.push({ u: [-86.85, -86.35], w: [61.15, 61.65], y0: -0.20, h: 0.96, tone: "garlandBronze" });
slabs.push({ u: [-86.87, -86.33], w: [61.13, 61.67], y0: 0.76, h: 0.10, tone: STONE });

// 3. Main 5-bay Auditorium Hall + Proud Transverse Wings (0.5 m proud on N and S).
const BAY_CENTERS = [-73.9, -68.4, -62.95, -57.5, -52.0];
const HALL_BUTTRESSES = [-76.45, -71.15, -65.7, -60.2, -54.75, -49.3];

for (const [f, tf] of [[NORTH_FACE, TRANS_NORTH] as const, [SOUTH_FACE, TRANS_SOUTH] as const]) {
  addSegmentedBand(
    f,
    [U_HALL0, U_HALL1],
    [[BAY_CENTERS[0]! - 0.85, BAY_CENTERS[0]! + 0.85]],
    WATER_TABLE_Y,
    0.22,
    0.10,
  );
  slabs.push(onFace(f, [U_HALL0, U_HALL1], HALL_EAVE - 0.22, 0.22, 0.14, STONE));
  for (const u of HALL_BUTTRESSES) {
    addSteppedButtress(f, u, 0.90, [[1.65, 0.70], [6.7, 0.52], [HALL_EAVE - 0.05, 0.36]]);
  }
  for (let i = 0; i < BAY_CENTERS.length; i++) {
    const u = BAY_CENTERS[i]!;
    addTall3x3Window(f, u);
    if (i > 0) windows.push(winAt(f, u, 1.67, 1.85, 1.65, { columns: 2 }));
  }
  // Proud transverse wing bay: segmented water table, eave cornice, corner buttress, 3x3 window, vent slit, and door.
  addSegmentedBand(tf, [U_HALL1, U_TRANS1], [[TRANS_U - 0.90, TRANS_U + 0.90]], WATER_TABLE_Y, 0.22, 0.10);
  slabs.push(onFace(tf, [U_HALL1, U_TRANS1], HALL_EAVE - 0.22, 0.22, 0.14, STONE));
  addSteppedButtress(tf, U_HALL1 - 0.38, 0.85, [[1.65, 0.70], [6.7, 0.52], [HALL_EAVE + 0.35, 0.36]]);
  addSteppedButtress(tf, U_TRANS1 + 0.38, 0.85, [[1.65, 0.70], [6.7, 0.52], [HALL_EAVE + 0.35, 0.36]]);
  addTall3x3Window(tf, TRANS_U);
  slabs.push(onFace(tf, [TRANS_U - 0.09, TRANS_U + 0.09], 11.4, 0.72, 0.18, "iron"));
  addSideDoorTrim(tf, TRANS_U, 0.42, 1.4, 2.65);
}

// Bay 1 side doors (north is sidewalk-connected; south opens onto grass).
addSideDoorTrim(NORTH_FACE, BAY_CENTERS[0]!, 0.50, 1.35, 2.55);
addSideDoorTrim(SOUTH_FACE, BAY_CENTERS[0]!, 0.56, 1.35, 2.55);

// 4. East Stagehouse + Lower Side Shoulders + Loading Bay.
addOrielBay(EAST_FACE, W_C + 0.9, 3.95, 0.90, 2.05);
addSideDoorTrim(EAST_FACE, W_C + 0.9, 0.14, 1.35, 2.65);
for (const w of [STAGE_N + 0.35, STAGE_S - 0.35]) {
  addSteppedButtress(EAST_FACE, w, 0.82, [[1.45, 0.62], [6.2, 0.45], [11.0, 0.30]]);
  slabs.push(onFace(EAST_FACE, [w - 0.24, w + 0.24], 11.0, 0.48, 0.36, STONE));
}
slabs.push(onFace(EAST_FACE, [W_C + 0.9 - 0.08, W_C + 0.9 + 0.08], 10.35, 0.60, 0.18, "iron"));
addSegmentedBand(
  EAST_FACE,
  [STAGE_N, STAGE_S],
  [[63.2, 64.8], [W_C + 0.9 - 0.88, W_C + 0.9 + 0.88], [69.1, 70.5]],
  WATER_TABLE_Y - 0.1,
  0.22,
  0.10,
);
addSegmentedBand(STAGE_NORTH, [U_TRANS1, U_SHOULDER_E], [[-43.4, -40.9]], WATER_TABLE_Y - 0.1, 0.22, 0.10);
addSegmentedBand(STAGE_SOUTH, [U_TRANS1, U_SHOULDER_E], [[-43.1, -41.1]], WATER_TABLE_Y - 0.1, 0.22, 0.10);
addSegmentedBand(SHOULDER_EAST, [SHOULDER_N, STAGE_N], [[60.85, 61.85]], WATER_TABLE_Y - 0.1, 0.22, 0.10);
addSegmentedBand(SHOULDER_EAST, [STAGE_S, SHOULDER_S], [[71.75, 73.05]], WATER_TABLE_Y - 0.1, 0.22, 0.10);
// Limestone eave trims along shoulder flanks where the copper roof meets the brick walls.
slabs.push(onFace(STAGE_NORTH, [U_TRANS1, U_SHOULDER_E], 7.05, 0.20, 0.12, STONE));
slabs.push(onFace(STAGE_SOUTH, [U_TRANS1, U_SHOULDER_E], 7.05, 0.20, 0.12, STONE));
// Brown louvered intake vents on the east face, south shoulder east face, and south shoulder flank.
slabs.push(onFace(EAST_FACE, [63.28, 64.72], 0.55, 1.20, 0.12, LOUVER));
slabs.push(onFace(EAST_FACE, [69.22, 70.38], 0.55, 1.20, 0.12, LOUVER));
slabs.push(onFace(SHOULDER_EAST, [71.75, 73.05], 0.50, 1.20, 0.12, LOUVER));
slabs.push(onFace(STAGE_SOUTH, [-43.1, -41.1], 0.65, 1.15, 0.12, LOUVER));
// Small service door on east face of north shoulder (sv-e-rear-h255.png) + outer shoulder corner piers.
addSideDoorTrim(SHOULDER_EAST, 61.35, 0.20, 0.95, 2.25);
for (const w of [SHOULDER_N + 0.34, SHOULDER_S - 0.34]) {
  addSteppedButtress(SHOULDER_EAST, w, 0.68, [[1.35, 0.48], [7.95, 0.34]]);
}
// Brown roll-up loading door on the north stagehouse shoulder at loading-dock height (y0 = 1.15).
slabs.push(onFace(STAGE_NORTH, [-43.4, -40.9], 1.15, 2.30, 0.14, STONE));
slabs.push(onFace(STAGE_NORTH, [-43.25, -41.05], 1.15, 2.15, 0.18, LOUVER));

// 5. West portal stone step + raised mulch bed curbs + east sunken stairwell pit/curb.
slabs.push({ u: [-82.65, U_ENTRY], w: [W_C - 1.65, W_C + 1.65], y0: 0.25, h: 0.20, tone: STONE });
for (const [w0, w1] of [[TOWER_IN_N, W_C - 1.75], [W_C + 1.75, TOWER_IN_S]] as const) {
  slabs.push({ u: [-83.55, -83.40], w: [w0, w1], y0: 0.25, h: 0.22, tone: STONE });
  slabs.push({ u: [-83.55, U_ENTRY], w: [w0, w0 + 0.15], y0: 0.25, h: 0.22, tone: STONE });
  slabs.push({ u: [-83.55, U_ENTRY], w: [w1 - 0.15, w1], y0: 0.25, h: 0.22, tone: STONE });
}
slabs.push({ u: [U_EAST, U_EAST + 1.15], w: [63.8, 66.1], y0: -0.05, h: 0.16, tone: "bensonDark" });
slabs.push({ u: [U_EAST, U_EAST + 1.25], w: [63.65, 63.8], y0: 0.02, h: 0.18, tone: STONE });
slabs.push({ u: [U_EAST + 1.15, U_EAST + 1.25], w: [63.65, 66.2], y0: 0.02, h: 0.18, tone: STONE });

// Pointed limestone arch rings: center portal and both tower ground-level display windows.
const hoods: ArchHood[] = [
  {
    u: U_ENTRY, w: W_C, flip: true, y: 0.40, width: 3.10, height: 3.85,
    ring: true, point: 0.55, drop: 0.18, frame: 0.45, frameTone: STONE, panel: "bensonDark",
    ringLines: { tone: "bensonDark", outer: 0.04, inner: 0.06, shade: 0.08 },
  },
  ...[58.55, 73.15].map((w): ArchHood => ({
    u: U_TOWER, w, flip: true, y: 0.72, width: 2.75, height: 3.38,
    ring: true, point: 0.58, drop: 0.18, frame: 0.36, frameTone: STONE, panel: "glass",
    ringLines: { tone: "calhounLine", outer: 0.04, inner: 0.05, shade: 0.08 },
  })),
];

const parapetGables: ParapetGable[] = [
  // West center bay parapet gable between the towers.
  { u: U_ENTRY, w: W_C, flip: true, width: TOWER_IN_S - TOWER_IN_N, eave: 11.37, rise: 0.83, above: 0.95, apex: 0.8, kneeler: [0.6, 0.35], tone: BRICK },
  // North and south transverse pointed parapet gables (LiDAR 12.6–12.9 m).
  { u: TRANS_U, w: TRANS_N, axis: "w", flip: true, width: U_TRANS1 - U_HALL1, eave: HALL_EAVE, rise: 2.1, above: 0.35, apex: 0.35, kneeler: [0.5, 0.35], tone: BRICK },
  { u: TRANS_U, w: TRANS_S, axis: "w", flip: false, width: U_TRANS1 - U_HALL1, eave: HALL_EAVE, rise: 2.1, above: 0.35, apex: 0.35, kneeler: [0.5, 0.35], tone: BRICK },
  // East stagehouse pointed parapet gable (LiDAR 11.8 m peak rising above flanking corner pinnacles).
  { u: U_EAST, w: W_C + 0.9, flip: false, width: STAGE_S - STAGE_N, eave: 9.7, rise: 1.1, above: 0.95, apex: 0.45, kneeler: [0.6, 0.45], tone: BRICK },
];

const signs: FittedSign[] = [
  // Cast bronze nameplate above the main west entry portal (sv-w-portal-h35.png).
  { u: U_ENTRY - 0.185, w: W_C, y0: 4.58, width: 3.22, height: 0.28, flip: true, text: "NEELY AUDITORIUM", bg: "#2b241f", fg: "#fff5df", border: "#9a8668", fontScale: 0.98 },
  // Hanging vertical THEATRE banners on outer NW and SW tower corner buttresses (sv-w-nw-h115.png, sv-w-front-h45.png).
  { u: -83.73, w: 55.80, y0: 4.35, width: 0.60, height: 2.38, axis: "w", flip: true, layout: "stacked", motif: "masks", text: "THEATRE", bg: "#1b2c4a", fg: "#ffffff", border: "#d8b475", twoSided: true, fontScale: 1.15 },
  { u: -83.73, w: 75.90, y0: 4.35, width: 0.60, height: 2.38, axis: "w", flip: true, layout: "stacked", motif: "masks", text: "THEATRE", bg: "#1b2c4a", fg: "#ffffff", border: "#d8b475", twoSided: true, fontScale: 1.15 },
  // Theatrical show poster cards mounted inside the two west tower ground arch display windows.
  { u: U_TOWER - 0.195, w: 58.55, y0: 2.00, width: 1.05, height: 1.25, flip: true, text: "TONIGHT: COMEDY", subtitle: "7:30 PM - FREE", bg: "#b94335", fg: "#f7f3ea", border: "#e8decb", fontScale: 0.90 },
  { u: U_TOWER - 0.195, w: 73.15, y0: 2.00, width: 1.05, height: 1.25, flip: true, text: "SPRING PLAY", subtitle: "7:30 PM - FREE", bg: "#b94335", fg: "#f7f3ea", border: "#e8decb", fontScale: 0.90 },
];

const doors: FittedDoor[] = [
  { u: U_ENTRY, w: W_C, flip: true, y: 0.43, width: 2.05, height: 3.15, arch: 1.15, pointed: true },
  { u: BAY_CENTERS[0]!, w: W_N, axis: "w", flip: true, y: 0.50, width: 1.35, height: 2.55, visual: false },
  { u: TRANS_U, w: TRANS_N, axis: "w", flip: true, y: 0.42, width: 1.4, height: 2.65, visual: false },
  { u: TRANS_U, w: TRANS_S, axis: "w", flip: false, y: 0.42, width: 1.4, height: 2.65, visual: false },
  { u: U_EAST, w: W_C + 0.9, flip: false, y: 0.14, width: 1.35, height: 2.65, visual: false },
];

// Non-overlapping west plaza grid (alternating concrete panels and brick runner bands), mulch beds, north ivy, east apron.
const plazaGrid: Pavement[] = [];
const U_BANDS: [number, number, "plaza" | "paving"][] = [
  [-88.2, -87.6, "plaza"],
  [-87.6, -86.2, "paving"],
  [-86.2, -85.75, "plaza"],
  [-85.75, -84.25, "paving"],
  [-84.25, -83.85, "plaza"],
  [-83.85, -83.55, "paving"],
];
for (const [u0, u1, tone] of U_BANDS) {
  if (tone === "plaza") {
    plazaGrid.push({ points: [[u0, W_N - 1.2], [u1, W_N - 1.2], [u1, W_S + 0.8], [u0, W_S + 0.8]], tone: "plaza" });
  } else {
    const W_SPLITS: [number, number, "plaza" | "paving"][] = [
      [W_N - 1.2, 58.6, "paving"], [58.6, 59.05, "plaza"],
      [59.05, 62.7, "paving"], [62.7, 63.15, "plaza"],
      [63.15, 68.55, "paving"], [68.55, 69.0, "plaza"],
      [69.0, 72.65, "paving"], [72.65, 73.1, "plaza"],
      [73.1, W_S + 0.8, "paving"],
    ];
    for (const [w0, w1, sub] of W_SPLITS) {
      plazaGrid.push({ points: [[u0, w0], [u1, w0], [u1, w1], [u0, w1]], tone: sub });
    }
  }
}

const pavements: Pavement[] = [
  ...plazaGrid,
  { points: [[-83.55, W_N - 1.2], [U_TOWER, W_N - 1.2], [U_TOWER, TOWER_IN_N], [-83.55, TOWER_IN_N]], tone: "paving" },
  { points: [[-83.55, TOWER_IN_N], [U_ENTRY, TOWER_IN_N], [U_ENTRY, W_C - 1.75], [-83.55, W_C - 1.75]], tone: "mulch" },
  { points: [[-83.55, W_C - 1.75], [U_ENTRY, W_C - 1.75], [U_ENTRY, W_C + 1.75], [-83.55, W_C + 1.75]], tone: "paving" },
  { points: [[-83.55, W_C + 1.75], [U_ENTRY, W_C + 1.75], [U_ENTRY, TOWER_IN_S], [-83.55, TOWER_IN_S]], tone: "mulch" },
  { points: [[-83.55, TOWER_IN_S], [U_TOWER, TOWER_IN_S], [U_TOWER, W_S + 0.8], [-83.55, W_S + 0.8]], tone: "paving" },
  // NW tower flank mulch bed (south of north walk at w = 54.85) + North ivy bed south of the walk curb rail (w = 51.7).
  { points: [[U_TOWER, 54.85], [U_HALL0, 54.85], [U_HALL0, W_N], [U_TOWER, W_N]], tone: "mulch" },
  { points: [[-71.5, 51.7], [U_HALL1, 51.7], [U_HALL1, W_N], [-71.5, W_N]], tone: "ivy" },
  // East stage door concrete apron aligned with the stairwell and door.
  { points: [[U_EAST, 63.2], [-36.0, 63.2], [-36.0, 68.4], [U_EAST, 68.4]], tone: "paving" },
];

export const NEELY: Massing = {
  grid: GRID,
  baseH: 0.68,
  baseTone: "stone",
  closedEaves: true,
  volumes: [
    ...towers,
    { u: [U_ENTRY, U_HALL0], w: [TOWER_IN_N, TOWER_IN_S], eave: 11.37, roof: "gable", ridge: 0.83, ridgeAlong: "u", roofColor: "verdigris", fineSeams: true, bands: [] },
    { u: [U_HALL0, U_HALL1], w: [W_N, W_S], eave: HALL_EAVE, roof: "gable", ridge: 2.1, ridgeAlong: "u", roofColor: "verdigris", fineSeams: true, bands: [] },
    { u: [U_HALL1, U_TRANS1], w: [TRANS_N, TRANS_S], eave: HALL_EAVE, roof: "gable", ridge: 2.1, ridgeAlong: "w", roofColor: "verdigris", fineSeams: true, bands: [] },
    { u: [U_TRANS1, U_EAST], w: [STAGE_N, STAGE_S], eave: 9.7, roof: "gable", ridge: 1.1, ridgeAlong: "u", roofColor: "verdigris", fineSeams: true, bands: [] },
    { u: [U_TRANS1, U_SHOULDER_E], w: [SHOULDER_N, STAGE_N], eave: 7.2, slopeW: 0.65, roof: "flat", roofColor: "verdigris", smoothRoof: false, fineSeams: true, bands: [] },
    { u: [U_TRANS1, U_SHOULDER_E], w: [STAGE_S, SHOULDER_S], eave: 7.85, slopeW: -0.65, roof: "flat", roofColor: "verdigris", smoothRoof: false, fineSeams: true, bands: [] },
  ],
  doors,
  hoods,
  parapetGables,
  featureWindows: windows,
  slabs,
  signs,
  pavements,
  // North ivy bed guardrail behind the north sidewalk edge and east stairwell guardrail north of the stage door.
  groundRails: [
    [[-71.5, 51.6], [-49.3, 51.6]],
    [[U_EAST, 63.7], [U_EAST + 1.25, 63.7], [U_EAST + 1.25, 66.25]],
  ],
  walks: [
    { points: [[-88.0, W_C], [-98.3, W_C]], width: 3.6, tone: "sidewalk" },
    { points: [[-86.8, 76.2], [-85.22, 78.77]], width: 2.4, tone: "sidewalk" },
    { points: [[-85.5, 53.9], [BAY_CENTERS[0]!, 53.9], [BAY_CENTERS[0]!, W_N]], width: 1.9, tone: "sidewalk" },
    { points: [[BAY_CENTERS[0]!, 53.9], [-71.5, 50.6], [-46.75, 50.6], [-42.37, 53.06]], width: 1.9, tone: "sidewalk" },
    { points: [[-46.75, 50.6], [TRANS_U, TRANS_N]], width: 2.0, tone: "sidewalk" },
    { points: [[TRANS_U, TRANS_S], [-46.88, 90.42]], width: 2.2, tone: "sidewalk" },
    { points: [[-42.37, 53.06], [-36.6, 56.5], [-36.0, W_C + 0.9], [-38.5, 78.0], [-46.88, 90.42]], width: 2.4, tone: "sidewalk" },
  ],
};
