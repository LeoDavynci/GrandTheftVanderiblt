// Reconstruction plan for every building. Pure functions, no I/O.
// Companion to docs/building-reconstruction-guide.md (family and part IDs are defined there).
// Every OSM building gets a spec: a landmark recipe, else a name rule, else a type rule, else a zone rule.

export type Family = "F1" | "F2" | "F3" | "F4" | "F5" | "F6" | "F7" | "F8" | "F9" | "F10" | "F11";
export type RoofKind = "flat" | "gable" | "hip" | "mansard";
export type Confidence = "high" | "medium" | "low";
export type SpecSource = "landmark" | "name" | "type" | "zone";
export type Zone = "core" | "peabody" | "city";

export interface BuildingInput {
  id: string;
  name?: string;
  type?: string; // OSM building=* value
  levels?: number;
  roofShape?: string;
  area: number; // m2
  lat: number;
  lon: number;
}

// Photo-fit massing: boxes in a rotated grid, replacing the extruded footprint. u runs along bearing `grid` (degrees, 0 = north,
// clockwise), w runs 90 degrees clockwise from u. Meters. Heights are above the building base. Fitted from reference photos, see docs/photo-fit.md.
export type RoofTone = "slate" | "teal" | "sage" | "membrane";
export interface Volume { u: [number, number]; w: [number, number]; eave: number; roof: "flat" | "gable" | "hip"; ridge?: number; ridgeAlong?: "u" | "w"; parapet?: boolean; roofColor?: RoofTone }
// Plain box on the grid (patio, low wall, chimney). y0 is the base above the building base, h the height.
// tone picks a config color (default light stone). cap adds a 0.15 m stone cap on top of a ground slab (no y0). Ground slabs follow the terrain.
export type SlabTone = "iron" | "patio" | "stone" | "door" | "glass" | "brick" | "cobble" | "cobble2" | "sky" | "white" | "paving";
export interface Slab { u: [number, number]; w: [number, number]; y0?: number; h: number; brick?: boolean; tone?: SlabTone; cap?: boolean; capTone?: SlabTone; checker?: { tone: SlabTone; nu: number; nw: number } }
// Entrance stair on a wall at (u, w). Faces +u by default (flip: -u); axis "w" faces +w (flip: -w). rise is the total climb in meters. trim adds scroll newels and iron rails.
export interface Stair { u: number; w: number; width: number; flip?: boolean; axis?: "u" | "w"; rise?: number; trim?: boolean; light?: boolean; brickCheeks?: boolean; minW?: number; lift?: number; tread?: number; follow?: [number, number] }
export interface Massing { grid: number; volumes: Volume[]; tower?: { u: number; w: number; top: number }; stair?: Stair; stairs?: Stair[]; slabs?: Slab[]; umbrellas?: { u: number; w: number }[]; umbrellaY?: number; baseH?: number; portal?: boolean; arc?: { u: number; w: number; radius: number; depth?: number; flip?: boolean; brick?: boolean; capped?: boolean; fill?: boolean }; bayWidth?: number; plaza?: { u: number; w: number; radius: number; border?: number } } // stair and portal face +u (stair.flip faces -u; light tints the steps light stone, brickCheeks makes brick cheek walls with a stone cap); arc bulges toward +u

export interface BuildingSpec {
  id: string;
  name?: string;
  family: Family;
  source: SpecSource;
  recipe?: string; // key into the guide section 5, landmarks only
  levels: number;
  floorHeight: number;
  wall: string;
  trim: string;
  roof: RoofKind;
  parapet: boolean;
  parts: string[];
  confidence: Confidence;
  needsPhoto: boolean; // true when no reference photo was seen for this building or its family
  zone: Zone;
  notes?: string;
  massing?: Massing;
}

interface FamilyDefault {
  levels: number;
  floorHeight: number;
  wall: string;
  trim: string;
  roof: RoofKind;
  parapet: boolean;
  parts: string[];
}

// Starting values from the guide section 4. Tune after checking photos.
export const FAMILY: Record<Family, FamilyDefault> = {
  F1: { levels: 3, floorHeight: 4.2, wall: "brick_red_dark", trim: "limestone", roof: "flat", parapet: true, parts: ["P01", "P04", "P05", "P06", "P30", "P31"] },
  F2: { levels: 3, floorHeight: 4.8, wall: "brick_red", trim: "white_column", roof: "flat", parapet: true, parts: ["P01", "P07", "P12", "P30", "P31"] },
  F3: { levels: 3, floorHeight: 3.8, wall: "brick_red", trim: "concrete", roof: "flat", parapet: false, parts: ["P01", "P30", "P31", "P33"] },
  F4: { levels: 3, floorHeight: 4.0, wall: "brick_red", trim: "glass", roof: "flat", parapet: false, parts: ["P30", "P31", "P32"] },
  F5: { levels: 4, floorHeight: 4.0, wall: "brick_red", trim: "limestone", roof: "gable", parapet: false, parts: ["P01", "P14", "P21", "P31"] },
  F6: { levels: 5, floorHeight: 4.0, wall: "concrete", trim: "brick_red", roof: "flat", parapet: false, parts: ["P30", "P31", "P33"] },
  F7: { levels: 2, floorHeight: 3.2, wall: "brick_red", trim: "white_column", roof: "gable", parapet: false, parts: ["P03", "P31", "P34"] },
  F8: { levels: 1, floorHeight: 6.0, wall: "concrete", trim: "brick_red", roof: "flat", parapet: false, parts: ["P30"] },
  F9: { levels: 2, floorHeight: 3.8, wall: "brick_red", trim: "glass", roof: "flat", parapet: true, parts: ["P30", "P31", "P32"] },
  F10: { levels: 1, floorHeight: 3.0, wall: "concrete", trim: "concrete", roof: "flat", parapet: false, parts: [] },
  F11: { levels: 2, floorHeight: 4.5, wall: "brick_red", trim: "limestone", roof: "gable", parapet: false, parts: ["P01", "P36"] },
};

// Families for which at least one reference photo of the style was seen. Others are flagged needsPhoto.
const FAMILY_HAS_PHOTO: Record<Family, boolean> = {
  F1: true, F2: true, F3: true, F4: true, F5: true, F6: false, F7: true, F8: true, F9: false, F10: false, F11: false,
};

// Crude zone rectangles. Replace with hand-drawn polygons when zone data exists (guide section 9).
export function zoneOf(lat: number, lon: number): Zone {
  if (lat >= 36.1395 && lat <= 36.145 && lon >= -86.8003 && lon <= -86.7955) return "peabody";
  if (lat >= 36.1335 && lat <= 36.1505 && lon >= -86.811 && lon <= -86.8003) return "core";
  return "city";
}

export interface Override extends Partial<Omit<BuildingSpec, "id" | "name" | "source" | "zone">> {
  family: Family;
  recipe: string;
}

// Cross plan fitted to the OSM footprint (all edges are at 59, 149, 239 or 329 degrees). Flat parapeted ends and wings, a pitched slate
// roof over the crossing, a tall clock tower at the east (front) end. Tower top estimated from a Street View angle, roof pitch from aerial.
const KIRKLAND: Massing = {
  grid: 59,
  volumes: [
    { u: [-3.7, 13.2], w: [-10.1, 12.7], eave: 15.5, roof: "hip", ridge: 5, ridgeAlong: "w" },
    { u: [-3.5, 13.4], w: [12.7, 25.7], eave: 15.5, roof: "flat", parapet: true },
    { u: [-3.8, 13.1], w: [-28, -10.1], eave: 15.5, roof: "flat", parapet: true },
    { u: [-22.6, -3.7], w: [-10.1, 6.9], eave: 15.5, roof: "flat", parapet: true },
    { u: [-25.9, -22.6], w: [-7.8, 5.2], eave: 15.5, roof: "flat", parapet: true },
    { u: [13.2, 19.2], w: [-10.4, 7.4], eave: 15.5, roof: "flat", parapet: true },
    { u: [13.2, 17.3], w: [7.4, 12.6], eave: 15.5, roof: "flat", parapet: true },
  ],
  tower: { u: 16, w: -1.5, top: 44 },
  stair: { u: 19.2, w: -1.5, width: 6 },
  portal: true,
  arc: { u: 33, w: -1.5, radius: 6 }, // placement estimated from the Google aerial, check against a ground photo
};

// Alumni Hall: stepped footprint from OSM (grid 59, all edges on the grid). u runs ENE, w runs SSE (spine along w). Five footprint boxes cover it
// to within 0.3 m; the 1.5 m west sliver at w 6.7 to 8 and the 0.3 m step at w 14 are dropped. Round 5 fit to the two Google 3D obliques:
//   NW wing  u -66.8..-47.7, w -26.2..-16.4: teal gable, ridge along u.      SE wing u -66.2..-47.7, w 14..24.4: same.
//   central  u -63.2..-45.3, w -8.7..5.7: long teal gable, ridge along w, front pushed out 2.4 m, three oriel bays on the lawn face.
//   link     u -60.7..-45.3, w -16.4..-8.7: flat tower B (12.7 m) stepping down to the rear (ENE) in two blocks.
//   box 4    u -60.2..-44.4, w 5.7..14: flat tower A (12.7 m) stepping down to the rear in two blocks, mechanical units on the roof.
// Heights: OSM 12.7 m is the tower top; spine and wing eaves 8.2 m with 3.0 to 3.8 m of roof rise (peak about 11.5 to 12).
const T = (u: [number, number], w: [number, number], top: number): Volume => ({ u, w, eave: top, roof: "flat", roofColor: "membrane" });
const bay = (uw: number, w: number): Slab[] => [ // oriel bay 0.56 m out from the wall at u = uw: stone box, glass, 3 mullions, sill, cap
  { u: [uw - 0.56, uw], w: [w - 1.3, w + 1.3], y0: 2.2, h: 5.2, tone: "stone" },
  { u: [uw - 0.62, uw - 0.56], w: [w - 1.0, w + 1.0], y0: 2.8, h: 1.8, tone: "glass" },
  { u: [uw - 0.62, uw - 0.56], w: [w - 1.0, w + 1.0], y0: 5.2, h: 1.6, tone: "glass" },
  ...[-0.5, 0, 0.5].flatMap((d): Slab[] => [2.8, 5.2].map((y0): Slab => ({ u: [uw - 0.68, uw - 0.56], w: [w + d - 0.05, w + d + 0.05], y0, h: y0 === 2.8 ? 1.8 : 1.6, tone: "patio" }))),
  { u: [uw - 0.75, uw], w: [w - 1.4, w + 1.4], y0: 2.0, h: 0.25, tone: "stone" },
  { u: [uw - 0.75, uw], w: [w - 1.4, w + 1.4], y0: 7.4, h: 0.25, tone: "stone" },
];
const TH = [13.5, 10.9, 8.9, 6.5] as const; // tower tops: OSM says 12.7 m, the oblique photos read taller, stepping down 2 m blocks to the rear
const ALUMNI_BAYS: Slab[] = [...[-6.3, -1, 4.3].flatMap((w) => bay(-63.1, w)), ...bay(-66.8, -21.3), ...bay(-66.15, 19.15)]; // three on the lawn face, one on each wing's lawn gable
const ALUMNI: Massing = {
  grid: 59,
  bayWidth: 3, // photo: 3 window bays per tower face
  baseH: 1, // photo: brick over a stone water table about 1 m tall
  volumes: [
    { u: [-66.82, -47.73], w: [-26.15, -16.4], eave: 8.2, roof: "gable", ridge: 4, ridgeAlong: "u", roofColor: "teal" }, // NW wing
    { u: [-63.16, -45.28], w: [-8.72, 5.72], eave: 8.2, roof: "gable", ridge: 3.8, ridgeAlong: "w", roofColor: "teal" }, // central spine
    { u: [-66.17, -47.69], w: [13.95, 24.35], eave: 8.2, roof: "gable", ridge: 4, ridgeAlong: "u", roofColor: "teal" }, // SE wing
    T([-60.74, -53.5], [-16.4, -8.72], TH[0]), T([-53.5, -51.5], [-16.4, -8.72], TH[1]), T([-51.5, -49.5], [-16.4, -8.72], TH[2]), T([-49.5, -45.28], [-16.4, -8.72], TH[3]), // tower B: tall block set back about 8 m from the rear, two 2 m steps, 6 m rear block
    T([-60.16, -53], [5.72, 13.95], TH[0]), T([-53, -51], [5.72, 13.95], TH[1]), T([-51, -49], [5.72, 13.95], TH[2]), T([-49, -44.38], [5.72, 13.95], TH[3]), // tower A, same stepping
  ],
  stairs: [
    { u: -67.1, w: -2.5, width: 3, flip: true, rise: 1.28, brickCheeks: true, lift: 0.02, tread: 0.5, follow: [-64.6, -1.8] }, // WSW patio, west flight, 8 risers
    { u: -67.1, w: 10, width: 3, flip: true, rise: 1.28, brickCheeks: true, lift: 0.02, tread: 0.5, follow: [-64.6, -1.8] }, // WSW patio, east flight
    { u: -57, w: -26.15, width: 4, flip: true, axis: "w", rise: 0.96, trim: true, light: true, brickCheeks: true }, // NNW entrance: 6 risers, newels, iron rail
    { u: -45.28, w: -1, width: 3, rise: 0.48, light: true, brickCheeks: true }, // ENE door stair, estimated
    { u: -44.38, w: 12.7, width: 2.4, minW: 2.4, rise: 0.96, light: true, brickCheeks: true, lift: 0.2, tread: 0.5, follow: [-44.4, 12.7] }, // rear stair at the south end of the rear face: 2 m wide, 6 risers, down to the plaza
  ],
  slabs: [
    { u: [-69, -60.2], w: [-16.4, 12.8], h: 1.13, tone: "brick", cap: true, capTone: "cobble", checker: { tone: "cobble2", nu: 6, nw: 16 } }, // raised patio about 29 x 8.8 m: brick retaining faces, pale stone paving, 1.28 m over the lawn
    { u: [-42.5, -41.8], w: [-13, -5.5], h: 1.3, tone: "stone", cap: true }, // ENE retaining wall along the parking drive, north run, the south run is now plaza
    ...ALUMNI_BAYS,
    { u: [-44.38, -44.2], w: [11.9, 13.5], y0: 1.16, h: 2.5, tone: "stone" }, { u: [-44.2, -44.1], w: [12.1, 13.3], y0: 1.16, h: 2.2, tone: "door" }, // rear door at the top of the stair: stone surround, 1.2 m brown leaf
    { u: [-46, -35], w: [24.3, 29.3], h: 0.14, tone: "paving" }, // tan parking and paving apron, 5 m, south of the plaza ring (flat, under the 0.17 ring top)
    { u: [-58.4, -58], w: [-26.4, -26.15], y0: 0.96, h: 2.6, tone: "stone" }, // NNW stone door surround: jambs and lintel, 3 m over the landing
    { u: [-56, -55.6], w: [-26.4, -26.15], y0: 0.96, h: 2.6, tone: "stone" },
    { u: [-58.4, -55.6], w: [-26.5, -26.15], y0: 3.56, h: 0.4, tone: "stone" },
    { u: [-57.55, -56.45], w: [-26.32, -26.15], y0: 0.96, h: 2.2, tone: "door" }, // brown door leaf 1.1 x 2.2 m
    { u: [-58.2, -55.8], w: [-27.1, -26.15], y0: 4.2, h: 3.2, tone: "stone" }, // bay window box above the door
    { u: [-57.7, -56.3], w: [-27.2, -27.1], y0: 4.7, h: 2.2, tone: "glass" },
    { u: [-58.5, -55.5], w: [-27.4, -26.15], y0: 3.9, h: 0.3, tone: "stone" }, // 0.3 m projecting sill under the bay
    { u: [-57.28, -57.18], w: [-27.3, -27.1], y0: 4.7, h: 2.2, tone: "stone" }, // mullions
    { u: [-56.82, -56.72], w: [-27.3, -27.1], y0: 4.7, h: 2.2, tone: "stone" },
    { u: [-57.7, -56.3], w: [-27.3, -27.1], y0: 5.75, h: 0.1, tone: "stone" }, // transom
    { u: [-55.15, -54.25], w: [0.55, 1.45], y0: 11.6, h: 3.5, tone: "brick" }, // chimney on the central ridge, 0.9 m square
    { u: [-55.35, -54.05], w: [0.35, 1.65], y0: 15.1, h: 0.4, tone: "patio" }, // chimney cap
    // roof deck gear, y0 = the flat roof height under it. Skylights are glass, units and fans pale and dark boxes.
    { u: [-58.5, -55.5], w: [-15, -10], y0: TH[0], h: 0.3, tone: "sky" }, { u: [-58.5, -57.3], w: [-10.6, -9.4], y0: TH[0], h: 1.2, tone: "white" }, // tower B roof: one 3 x 5 skylight
    { u: [-53, -52], w: [-15, -13], y0: TH[1], h: 1.2, tone: "white" }, { u: [-48.5, -46.5], w: [-14.5, -10.5], y0: TH[3], h: 0.3, tone: "sky" }, // B steps
    { u: [-58.5, -55.5], w: [6.5, 11.5], y0: TH[0], h: 0.3, tone: "sky" }, { u: [-58, -56.8], w: [11.9, 13.1], y0: TH[0], h: 1.2, tone: "white" }, // tower A roof
    { u: [-52.5, -51.5], w: [11, 13], y0: TH[1], h: 1.2, tone: "white" }, // A step 1
    { u: [-47.5, -45.5], w: [7.2, 9.6], y0: TH[3], h: 1.2, tone: "white" }, { u: [-47.2, -46.6], w: [7.8, 8.4], y0: TH[3] + 1.2, h: 0.15, tone: "iron" }, { u: [-46.4, -45.8], w: [8.4, 9], y0: TH[3] + 1.2, h: 0.15, tone: "iron" }, // A step 2: fan unit
  ],
  umbrellas: [{ u: -66, w: -8.5 }, { u: -66, w: 3.5 }], // flank the west flight
  umbrellaY: 1.28, // patio top
  arc: { u: -69.1, w: 4, radius: 3.5, depth: 0.86, flip: true, brick: true, capped: true, fill: true }, // low curved wall bulging onto the lawn between the two flights
  plaza: { u: -44.4, w: 12.8, radius: 10, border: 1.5 }, // red brick half disc flush against the rear face (flat edge on the tower A rear, w 0 to 20) with a 1.5 m tan paving border, bulges toward +u
};

// Exact OSM names. Recipes are in the guide, section 5. Anything marked needsPhoto still has a plan, but only a family default.
export const LANDMARKS: Record<string, Override> = {
  "Kirkland Hall": { family: "F1", recipe: "kirkland", levels: 3, parts: ["P01", "P04", "P05", "P06", "P20", "P31"], confidence: "high", massing: KIRKLAND },
  "Benson Science Hall": { family: "F1", recipe: "benson", levels: 3, roof: "mansard", parapet: false, parts: ["P01", "P05", "P06", "P21", "P34"], confidence: "high" },
  "Alumni Hall": { family: "F1", recipe: "alumni-hall", levels: 4, wall: "brick_rect", parts: ["P01", "P04", "P05", "P31"], confidence: "medium", needsPhoto: false, massing: ALUMNI },
  "Buttrick Hall": { family: "F1", recipe: "buttrick", levels: 4, confidence: "medium" },
  "Calhoun Hall": { family: "F1", recipe: "calhoun", levels: 4, confidence: "medium" },
  "Garland Hall": { family: "F1", recipe: "garland", levels: 3, confidence: "medium" },
  "Furman Hall": { family: "F1", recipe: "furman", levels: 4, wall: "limestone", confidence: "low", needsPhoto: true, notes: "Aerial photo only. Wall color unverified." },
  "Wilson Hall": { family: "F1", recipe: "wilson-hall", confidence: "low", needsPhoto: true },
  "Neely Auditorium": { family: "F1", recipe: "neely", levels: 2, parts: ["P01", "P11", "P07"], confidence: "low", needsPhoto: true },
  "Historic Old Gym": { family: "F1", recipe: "old-gym", levels: 2, parts: ["P01", "P04", "P23"], confidence: "low", needsPhoto: true, notes: "Gothic with towers per general knowledge. Not seen in a photo." },
  "Vaughn House": { family: "F1", recipe: "vaughn-house", levels: 2, roof: "gable", parapet: false, parts: ["P03", "P21", "P34", "P31"], confidence: "medium" },
  "Vaughn Home": { family: "F1", recipe: "vaughn-house", levels: 2, roof: "gable", parapet: false, parts: ["P03", "P21", "P34", "P31"], confidence: "medium" },
  "Wyatt Center": { family: "F2", recipe: "wyatt", levels: 3, parts: ["P01", "P07", "P10", "P12", "P13", "P14", "P35"], confidence: "high" },
  "Peabody Library": { family: "F2", recipe: "peabody-library", levels: 2, parts: ["P01", "P07", "P10", "P11"], confidence: "high" },
  "Home Economics Building": { family: "F2", recipe: "home-economics", levels: 3, parts: ["P01", "P07", "P10", "P12", "P31"], confidence: "medium" },
  "Mayborn Building": { family: "F2", recipe: "mayborn-mirror-of-home-ec", levels: 2, parts: ["P01", "P07", "P10", "P12", "P31"], confidence: "medium" },
  "Peabody Administation Building": { family: "F2", recipe: "peabody-generic", confidence: "medium" },
  "Payne Building": { family: "F2", recipe: "peabody-generic", levels: 3 },
  "Jesup Psychology Building": { family: "F2", recipe: "peabody-generic", levels: 3 },
  "Hobbs Laboratory": { family: "F2", recipe: "peabody-generic", levels: 4 },
  "Cohen Memorial Hall": { family: "F2", recipe: "cohen", levels: 3, parts: ["P01", "P07", "P11", "P10"], confidence: "medium" },
  "Hank Ingram House": { family: "F2", recipe: "peabody-dorm", levels: 7, confidence: "medium" },
  "Stambaugh House": { family: "F2", recipe: "peabody-dorm", levels: 4, confidence: "medium" },
  "Murray House": { family: "F2", recipe: "peabody-dorm", levels: 4, confidence: "medium" },
  "Memorial House": { family: "F2", recipe: "peabody-dorm", levels: 3, confidence: "medium" },
  "Commons Center": { family: "F2", recipe: "commons-center", levels: 3, parts: ["P01", "P07", "P11", "P30", "P31"], confidence: "medium" },
  "Rand Hall": { family: "F4", recipe: "rand", levels: 3, confidence: "medium" },
  "Sarratt Student Center": { family: "F4", recipe: "sarratt", levels: 3, confidence: "medium" },
  "Featheringill / Jacobs Hall": { family: "F3", recipe: "featheringill", levels: 4, confidence: "medium" },
  "Owen Graduate School of Management": { family: "F4", recipe: "owen", levels: 3, parts: ["P01", "P14", "P30", "P32"], confidence: "medium" },
  "Jean & Alexander Heard Library": { family: "F3", recipe: "central-library", levels: 4, parapet: true, confidence: "medium", notes: "Parapet stepped. Check the photo is this building." },
  "Eskind Biomedical Library": { family: "F3", recipe: "eskind", confidence: "low", needsPhoto: true },
  "Langford Auditorium": { family: "F3", recipe: "langford", levels: 2, confidence: "low", needsPhoto: true },
  "Light Hall": { family: "F3", recipe: "light-hall", levels: 5, confidence: "low", needsPhoto: true },
  "Stevenson Center Complex": { family: "F3", recipe: "stevenson", levels: 3, confidence: "low", needsPhoto: true },
  "Stevenson Center for Mathematics": { family: "F3", recipe: "stevenson", levels: 3, confidence: "low", needsPhoto: true },
  "Blair School of Music": { family: "F1", recipe: "blair", levels: 3, confidence: "low", needsPhoto: true },
  "Martha River Ingram Center for the Performing Arts": { family: "F1", recipe: "ingram-center", levels: 3, confidence: "low", needsPhoto: true },
  "Wilson Music Building": { family: "F3", recipe: "wilson-music", levels: 3, confidence: "low", needsPhoto: true },
  "Kissam Center": { family: "F3", recipe: "kissam", levels: 2, confidence: "low", needsPhoto: true, notes: "Stone-era brick quad." },
  "Memorial Gymnasium": { family: "F3", recipe: "memorial-gym", levels: 2, parts: ["P01", "P30", "P33"], confidence: "low", needsPhoto: true },
  "Vanderbilt Recreation and Wellness Center": { family: "F8", recipe: "rec-center", levels: 3, floorHeight: 5.0, parts: ["P30", "P32", "P33"], confidence: "low", needsPhoto: true },
  "Medical Center East North Tower": { family: "F6", recipe: "med-center-tower", levels: 12, confidence: "low", needsPhoto: true },
  "Medical Center East South Tower": { family: "F6", recipe: "med-center-tower", levels: 12, confidence: "low", needsPhoto: true },
  "VA Medical Center": { family: "F6", recipe: "va-medical", levels: 8, confidence: "low", needsPhoto: true },
  "Moore College": { family: "F3", recipe: "residential-college-1950s", levels: 4, confidence: "low", needsPhoto: true },
  "Warren College": { family: "F3", recipe: "residential-college-1950s", levels: 4, confidence: "low", needsPhoto: true },
  "Divinity School": { family: "F3", recipe: "benton-divinity", levels: 4, parts: ["P01", "P22", "P30", "P31"], confidence: "low", notes: "Benton Chapel tower and gable seen in photos. Wing facades not seen." },
  "Vanderbilt Law School": { family: "F3", recipe: "law-school", levels: 4, confidence: "low", needsPhoto: true },
  "Scarritt-Bennett Center": { family: "F5", recipe: "scarritt", levels: 3, confidence: "low", needsPhoto: true, notes: "Stone Gothic per general knowledge. Not seen in a photo." },
};

const has = (s: string | undefined, re: RegExp): boolean => !!s && re.test(s);

interface Rule { test: (b: BuildingInput) => boolean; family: Family; levels?: number; notes?: string }

// First match wins. Name rules before type rules.
const NAME_RULES: Rule[] = [
  { test: (b) => has(b.name, /garage|parking/i) || b.type === "parking" || b.type === "garages", family: "F6", levels: 4, notes: "Parking structure" },
  { test: (b) => has(b.name, /hospital|clinic|medical|health center|research|laborator|institute|cancer|psychiatric|rehabilitation/i) || b.type === "hospital", family: "F6" },
  { test: (b) => has(b.name, /stadium|field|tennis|sportsplex|soccer|lacrosse|gym|recreation|wellness|dayani|parmer/i) || b.type === "grandstand" || b.type === "stadium" || b.type === "sports_hall", family: "F8" },
  { test: (b) => has(b.name, /chapel|church|cathedral|ministr|upper room|synagogue|jewish life|catholic|religious life/i) || b.type === "church" || b.type === "chapel" || b.type === "cathedral", family: "F11" },
  { test: (b) => has(b.name, /hotel|inn\b|suites|marriott|loews|embassy|kimpton|moxy|hilton/i) || b.type === "hotel", family: "F9", levels: 6 },
  { test: (b) => has(b.name, /\bhouse$/i) && has(b.name, /alpha|beta|delta|kappa|sigma|omega|lambda|chi|pi |theta|zeta|nphc/i), family: "F7", notes: "Fraternity or sorority house" },
  { test: (b) => has(b.name, /apartments|condo|townhome|residence/i) || b.type === "apartments" || b.type === "terrace" || b.type === "house" || b.type === "detached" || b.type === "semidetached_house", family: "F7" },
  { test: (b) => b.type === "commercial" || b.type === "retail" || b.type === "office" || b.type === "supermarket", family: "F9" },
];

const SMALL_AREA = 60; // m2, below this is a shed or kiosk

function levelsFor(b: BuildingInput, def: number): number {
  return b.levels && b.levels > 0 ? b.levels : def;
}

function roofFor(b: BuildingInput, def: RoofKind): RoofKind {
  const r = b.roofShape;
  return r === "gabled" ? "gable" : r === "hipped" ? "hip" : r === "flat" ? "flat" : r === "mansard" ? "mansard" : def;
}

function build(b: BuildingInput, family: Family, source: SpecSource, zone: Zone, o: Partial<BuildingSpec>, rule?: Rule): BuildingSpec {
  const d = FAMILY[family];
  const levels = levelsFor(b, o.levels ?? rule?.levels ?? d.levels);
  return {
    id: b.id,
    ...(b.name ? { name: b.name } : {}),
    family,
    source,
    ...(o.recipe ? { recipe: o.recipe } : {}),
    levels,
    floorHeight: o.floorHeight ?? d.floorHeight,
    wall: o.wall ?? d.wall,
    trim: o.trim ?? d.trim,
    roof: roofFor(b, o.roof ?? d.roof),
    parapet: o.parapet ?? d.parapet,
    parts: [...(o.parts ?? d.parts)],
    confidence: o.confidence ?? (source === "zone" ? "low" : "medium"),
    needsPhoto: o.needsPhoto ?? !FAMILY_HAS_PHOTO[family],
    zone,
    ...(o.massing ? { massing: o.massing } : {}),
    ...(o.notes ?? rule?.notes ? { notes: (o.notes ?? rule?.notes) as string } : {}),
  };
}

export function specFor(b: BuildingInput): BuildingSpec {
  const zone = zoneOf(b.lat, b.lon);
  const lm = b.name ? LANDMARKS[b.name] : undefined;
  if (lm) return build(b, lm.family, "landmark", zone, lm);
  if (b.area < SMALL_AREA) return build(b, "F10", "type", zone, {});
  const rule = NAME_RULES.find((r) => r.test(b));
  if (rule) return build(b, rule.family, "name", zone, {}, rule);
  // Unnamed or generic buildings: decide by zone, then size.
  if (zone === "peabody") return build(b, "F2", "zone", zone, {});
  if (zone === "core") return build(b, b.area > 400 ? "F3" : "F7", "zone", zone, {});
  return build(b, b.area > 500 ? "F9" : "F7", "zone", zone, {});
}

export interface Coverage { total: number; byFamily: Record<string, number>; bySource: Record<string, number>; needsPhoto: number; landmarks: number; missingSpec: string[] }

export function coverage(inputs: BuildingInput[], specs: BuildingSpec[]): Coverage {
  const have = new Set(specs.map((s) => s.id));
  const byFamily: Record<string, number> = {};
  const bySource: Record<string, number> = {};
  for (const s of specs) {
    byFamily[s.family] = (byFamily[s.family] ?? 0) + 1;
    bySource[s.source] = (bySource[s.source] ?? 0) + 1;
  }
  return {
    total: specs.length,
    byFamily,
    bySource,
    needsPhoto: specs.filter((s) => s.needsPhoto).length,
    landmarks: specs.filter((s) => s.source === "landmark").length,
    missingSpec: inputs.filter((i) => !have.has(i.id)).map((i) => i.id),
  };
}
