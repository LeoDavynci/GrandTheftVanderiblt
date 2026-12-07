// Reconstruction plan for every building. Pure functions, no I/O.
// Companion to docs/building-reconstruction-guide.md (family and part IDs are defined there).
// Every OSM building gets a spec: a landmark recipe, else a name rule, else a type rule, else a zone rule.

import { BUTTRICK } from "./fitButtrick";
import { FURMAN } from "./fitFurman";
import { CARMICHAEL } from "./carmichaelFit";
import { CHAFFIN_FITS } from "./chaffinFit";
import { HIGHLAND_TOWERS } from "./highlandTowersFit";
import { HIGHLAND_GARAGE } from "./highlandGarageFit";
import { MAYFIELD_FITS } from "./mayfieldFit";
import { KISSAM, MOORE, WARREN } from "./warrenMooreFit";
import { ZEPPOS } from "./zepposFit";
import { CALHOUN } from "./fitCalhoun";
import { COLE } from "./fitCole";
import { TOLMAN } from "./fitTolman";
import { MCGILL } from "./fitMcGill";
import { WILSON } from "./fitWilson";
import { GARLAND } from "./fitGarland";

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

// Photo-fit massing: boxes in a rotated grid, optionally above a footprint shell of height `shellHeight`. u runs along bearing `grid` (degrees, 0 = north,
// clockwise), w runs 90 degrees clockwise from u. Meters. Heights are above the building base. Fitted from reference photos, see docs/photo-fit.md.
export type RoofTone = "terracotta" | "slate" | "teal" | "copper" | "bronze" | "sage" | "membrane" | "gravel" | "helipad" | "slateBlue";
// A flat volume can use an outline. Its roof can rise or fall along u or w from the first coordinate to the last. Solid walls use a tone instead of window bays.
export interface Volume { u: [number, number]; w: [number, number]; outline?: [number, number][]; eave: number; roof: "flat" | "gable" | "hip"; ridge?: number; ridgeAlong?: "u" | "w"; fittedGableFront?: true; ridgeFlat?: number; ridgeColor?: RoofTone; slopeU?: number; slopeW?: number; solidWall?: "brick" | "stone" | "alumniBrick" | "towerConcrete" | "garlandPanel" | "garlandGlass" | "white"; parapet?: boolean; coping?: boolean; roofColor?: RoofTone; y0?: number; chamfer?: number; crown?: boolean; openCrown?: boolean; stoneRibs?: boolean; towerLights?: boolean; quoins?: boolean; dormers?: number; dormerRun?: readonly [number, number]; plainBase?: number; smoothRoof?: boolean; gableGlazing?: number; glazedHip?: true; bands?: number[]; brickDiaper?: boolean; facade?: string; groundFacade?: string; floors?: number; bayWidth?: number }
// Plain box on the grid (patio, low wall, chimney). y0 is the base above the building base, h the height.
// turn rotates the box clockwise by degrees about its center, relative to the building grid.
// tone picks a config color (default light stone). cap adds a 0.15 m stone cap on top of a ground slab (no y0). Ground slabs follow the terrain.
// foundation extends a fixed slab down to the building skirt at exposed grades.
// faceW keeps only the chosen side of a thin, wall-backed panel.
export type SlabTone = "terracotta" | "alumniBrick" | "iron" | "patio" | "stone" | "door" | "glass" | "brick" | "cobble" | "cobble2" | "sky" | "white" | "paving" | "helipad" | "deck" | "towerGlass" | "towerGlassPale" | "towerConcrete" | "slate" | "copperGreen" | "limestone" | "garlandPanel" | "garlandGlass" | "umbrellaGreen" | "ribConcrete" | "mulch";
/** Round stair: centre (u, w), tread band inner..outer radius, top tread height above the base at grid angle from (0 is +u, 90 is +w), winding sweep degrees down to the ground. */
export interface SpiralStair { u: number; w: number; inner: number; outer: number; top: number; from: number; sweep: number }
export interface Slab { u: [number, number]; w: [number, number]; y0?: number; h: number; turn?: number; brick?: boolean; tone?: SlabTone; cap?: boolean; capTone?: SlabTone; facadeGrade?: boolean; foundation?: true; faceW?: -1 | 1; checker?: { tone: SlabTone; nu: number; nw: number } }
// Entrance stair faces +u by default. Axis "w" faces +w, and flip reverses it. Rise is the total climb.
// Bare drops the side walls, for a flight whose landing another flight turns off.
// y0 sets the foot above the building base when the flight meets a fitted landing. Trim adds newels and rails.
export interface Stair { u: number; w: number; width: number; flip?: boolean; axis?: "u" | "w"; rise?: number; y0?: number; trim?: boolean; light?: boolean; tone?: SlabTone; brickCheeks?: boolean; slopedCheeks?: boolean; cheekHeight?: number; cheekWidth?: number; rails?: boolean; railSpacing?: number; minW?: number; lift?: number; tread?: number; follow?: [number, number]; bare?: true }
// Ramp endpoint heights correspond to the low and high coordinates on its axis, in meters above the building base.
// Canopy thickness gives an overhead cover a sloping underside.
export interface Ramp { u: [number, number]; w: [number, number]; y: [number, number]; axis?: "u" | "w"; rails?: boolean; tone?: SlabTone; foundation?: true; canopyThickness?: number }
// Paving follows terrain unless y sets the deck elevation above the building base.
export type PavementTone = "deck" | "white" | "paving" | "plaza" | "patio" | "cobble2" | "flagstone" | "promenade" | "promenadeBorder" | "terraceBrick" | "redBrick" | "mulch";
export type Pavement = { points: [number, number][] } & (
  { y?: number; tone: PavementTone; foundation?: never } |
  { y: number; tone: "lawn" | "patio" | "paving"; foundation: true }
);
export interface ArchDoor { u: number; w: number; y: number; width: number; height: number; rise: number }
// A fitted entrance lies on a wall and faces +u unless an axis or flip is supplied. Its y is the threshold above the building base.
export interface DoorTravel { u: number; w: number; y: number; turn: number; prompt: string }
export interface FittedDoor { paint?: "green"; u: number; w: number; y: number; width: number; height: number; axis?: "u" | "w"; flip?: boolean; arch?: number; pointed?: boolean; glazed?: boolean; storefront?: true; painted?: true; fanlight?: true; iron?: boolean; hood?: boolean; visual?: false; travel?: DoorTravel }
// Width and height include the masonry surround. Depth projects a bay from the wall.
export type RothschildWindowProfile = "sash" | "oriel" | "tracery";
export interface FeatureWindow { transomFraction?: number; u: number; w: number; turn?: number; y: number; width: number; height: number; axis?: "u" | "w"; flip?: boolean; arch?: number; depth?: number; columns?: number; profile?: RothschildWindowProfile; lancets?: boolean; clearGlass?: boolean; round?: boolean }
export interface VaultSection { width: number; spring: number; height: number; round?: true }
export interface PassageRecess { u: number; side: -1 | 1; depth: number; width: number; height: number; rise: number }
export interface CoveredPassage {
  bearingOffset?: 90; // The spans are expressed in the passage grid after this rotation.
  u: [number, number];
  w: [number, number];
  floor: [number, number];
  steps?: { start: number; tread: number; risers: number };
  top: number;
  mouth: VaultSection;
  vault: VaultSection;
  bands: number[];
  foundation?: true;
  lanterns?: number[];
  pediment?: { eave: number; ridge: number; width: number; depth: number };
  recesses: PassageRecess[];
}
// The portico rests against the wall at (u, w) and projects along its outward axis.
export interface Portico { u: number; w: number; axis?: "u" | "w"; flip?: boolean; width: number; depth: number; base: number; eave: number; ridge: number; columns: number; roofColor?: RoofTone; cornice?: true; capital?: "corinthian"; oculus?: "round" | "fan" }
export interface Loggia { points: [number, number][]; width: number; roofY: number; rails?: true }
export interface Dome { u: number; w: number; base: number; radius: number; drum: number; rise: number }
// The cover extends from the arch face to the backing wall on the perpendicular axis.
export interface Arcade { u: [number, number]; w: [number, number]; y: number; top: number; bays: number; bearingOffset?: 90; trim?: number; stone?: boolean; axis?: "w"; cover?: [number, number] }
// Stone arch hood over a recessed brick panel, set on a wall face. Axis and flip pick the outward normal like FeatureWindow. Rise defaults to a semicircle.
export interface ArchHood { u: number; w: number; axis?: "u" | "w"; flip?: boolean; y: number; width: number; height: number; rise?: number; frame?: number }
export interface Massing { hoods?: ArchHood[]; dome?: Dome; porticos?: Portico[]; loggias?: Loggia[]; grid: number; volumes: Volume[]; westEndTower?: true; shellHeight?: number; walks?: { points: [number, number][]; width: number }[]; pavements?: Pavement[]; gate?: { u: [number, number]; w: [number, number]; top: number; floor?: number }; arcade?: Arcade | Arcade[]; passages?: CoveredPassage[]; tower?: { u: number; w: number; top: number }; stair?: Stair; stairs?: Stair[]; ramps?: Ramp[]; groundRails?: [number, number][][]; slabs?: Slab[]; spirals?: SpiralStair[]; finials?: { u: number; w: number; y: number; r: number }[]; archDoors?: ArchDoor[]; doors?: FittedDoor[]; featureWindows?: FeatureWindow[]; umbrellas?: { u: number; w: number }[]; umbrellaY?: number; umbrellaTone?: "teal" | "umbrellaGreen"; patioTables?: { u: number; w: number; y: number; tone: SlabTone }[]; baseH?: number; baseTone?: "stone"; baseWarm?: true; closedEaves?: boolean; portal?: boolean; arc?: { u: number; w: number; radius: number; depth?: number; flip?: boolean; brick?: boolean; capped?: boolean; fill?: boolean }; bayWidth?: number; plaza?: { u: number; w: number; radius: number; border?: number } } // stair and portal face +u (stair.flip faces -u; light tints the steps light stone, brickCheeks makes brick cheek walls with a stone cap); arc bulges toward +u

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
  lidarMassing?: true;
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

// Alumni Hall in the OSM-aligned grid, +u toward Kirkland and +w toward the south wing.
// Class 6 CHM datum 167.33 m, baked building datum 167.35 m. Wing profiles peak near
// 13.2 m, spine near 15.9 m. Tower returns cluster around 16.9/17.6, 15.1, and 10.6/11.2 m.
// The spine slope ends near u=-51.3. The straight OSM rear edge spans the open patio.
const ALUMNI_LAWN_DECK = 2.24;
const ALUMNI_KIRKLAND_DECK = 2.12;
const ALUMNI_SOUTH_LANDING = 1.97;

const alumniDeck = (u: Slab["u"], w: Slab["w"], top: number, tone: "cobble" | "patio" | "stone", base = 0.4): Slab[] => [
  { u, w, y0: base, h: top - base - 0.12, tone: "brick" },
  { u, w, y0: top - 0.12, h: 0.12, tone, facadeGrade: true },
];

const alumniCoping = (u: Slab["u"], w: Slab["w"], y: number, h: number): Slab[] => [
  { u, w, y0: y, h, tone: "brick" },
  { u, w, y0: y + h, h: 0.12, tone: "stone" },
];

const alumniTower = (u: Volume["u"], w: Volume["w"], eave: number, bands: number[]): Volume =>
  ({ u, w, eave, bands, roof: "flat", roofColor: "membrane" });

const alumniParapet = ([u0, u1]: Slab["u"], [w0, w1]: Slab["w"], roof: number, h: number): Slab[] => {
  const t = 0.24;
  return [
    ...alumniCoping([u0, u0 + t], [w0, w1], roof, h),
    ...alumniCoping([u1 - t, u1], [w0, w1], roof, h),
    ...alumniCoping([u0 + t, u1 - t], [w0, w0 + t], roof, h),
    ...alumniCoping([u0 + t, u1 - t], [w1 - t, w1], roof, h),
  ];
};

const alumniOriel = (wall: number, w: number, sill: number, direction: -1 | 1): Slab[] => {
  const piece = (d0: number, d1: number, w0: number, w1: number, y: number, h: number, tone: SlabTone): Slab => ({
    u: direction > 0 ? [wall + d0, wall + d1] : [wall - d1, wall - d0],
    w: [w + w0, w + w1], y0: sill + y, h, tone,
  });
  const returns = [-1, 1].flatMap((side): Slab[] => {
    const center = w + side * 1.2;
    const turn = -side * direction * 35;
    return [
      { u: [wall + direction * 0.39 - 0.26, wall + direction * 0.39 + 0.26], w: [center - 0.09, center + 0.09], y0: sill + 1.02, h: 2.57, turn, tone: "stone" },
      { u: [wall + direction * 0.40 - 0.18, wall + direction * 0.40 + 0.18], w: [center + side * 0.13 - 0.04, center + side * 0.13 + 0.04], y0: sill + 1.21, h: 2.22, turn, tone: "glass" },
    ];
  });
  return [
    piece(0, 0.48, -1.07, 1.07, 0, 4.38, "brick"),
    piece(0, 0.2, -1.39, 1.39, 0.05, 4.3, "brick"),
    piece(0, 0.64, -1.30, 1.30, 0.05, 0.18, "stone"),
    ...[-0.86, 0, 0.86].map((d) => piece(0.12, 0.54, d - 0.18, d + 0.18, -0.32, 0.37, "stone")),
    piece(0, 0.59, -1.07, 1.07, 1.02, 2.57, "stone"),
    piece(0.59, 0.64, -0.95, 0.95, 1.21, 2.22, "glass"),
    ...[-0.6, 0, 0.6].map((d) => piece(0.62, 0.68, d - 0.045, d + 0.045, 1.21, 2.22, "stone")),
    piece(0.62, 0.68, -0.95, 0.95, 2.57, 0.09, "stone"),
    piece(0, 0.62, -1.44, 1.44, 4.38, 0.13, "stone"),
    ...returns,
  ];
};

const alumniBrickPlaza: [number, number][] = [[-44.6, -3.3], [-44.3, -6.9], [-42.8, -9.35], [-40.05, -9.1], [-37.35, -6.7], [-35.1, -3.7], [-34.35, 0.9], [-35.0, 5.35], [-36.8, 9.25], [-39.15, 11.2], [-41.65, 10.25], [-43.75, 7.12], [-44.6, 2.0]];
const roundedAlumniPlaza = alumniBrickPlaza.flatMap(([u, w], i): [number, number][] => {
  const [nextU, nextW] = alumniBrickPlaza[(i + 1) % alumniBrickPlaza.length]!;
  return [[(3 * u + nextU) / 4, (3 * w + nextW) / 4], [(u + 3 * nextU) / 4, (w + 3 * nextW) / 4]];
});

const alumniLawnCoping = (u: Slab["u"], w: Slab["w"]): Slab[] => alumniCoping(u, w, ALUMNI_LAWN_DECK, 0.52);

const ALUMNI: Massing = {
  grid: 59,
  bayWidth: 3,
  baseH: 1.62,
  volumes: [
    { u: [-66.82, -47.73], w: [-26.15, -16.4], eave: 10.52, roof: "gable", ridge: 2.68, ridgeAlong: "u", roofColor: "copper", smoothRoof: true, bands: [5.25, 8.7] },
    { u: [-58.7, -55.3], w: [-27.25, -25.4], y0: 7.5, eave: 10.55, roof: "gable", ridge: 1.15, ridgeAlong: "w", roofColor: "copper", smoothRoof: true, solidWall: "alumniBrick" },
    { u: [-63.16, -51.25], w: [-8.72, 8.1], eave: 12.62, roof: "gable", ridge: 3.32, ridgeAlong: "w", roofColor: "copper", bands: [5.25, 9.42, 12.27] },
    { u: [-66.17, -47.69], w: [13.95, 24.35], eave: 10.52, roof: "gable", ridge: 2.68, ridgeAlong: "u", roofColor: "copper", bands: [5.25, 8.7] },
    alumniTower([-60.9, -52.1], [-16.4, -8.72], 16.9, [5.25, 9.42, 13.6, 15.35]),
    alumniTower([-52.1, -48.9], [-15.5, -8.72], 14.98, [9.42, 12.65, 14.68]),
    alumniTower([-48.9, -45.28], [-15.5, -8.72], 10.62, [5.25, 9.68, 10.08]),
    alumniTower([-61.15, -52.15], [7.95, 15.72], 16.9, [5.25, 9.42, 13.6, 15.35]),
    alumniTower([-52.15, -48.9], [7.95, 14.75], 14.98, [9.42, 12.65, 14.68]),
    { ...alumniTower([-48.9, -44.38], [6.72, 13.95], 10.62, [5.25, 9.68, 10.08]), solidWall: "alumniBrick" },
  ],
  stairs: [
    // OSM's lawn path meets the terrace at w=-1.39. Grade at each foot varies across the lawn.
    { u: -69.3, w: -1.4, width: 4.2, flip: true, y0: 1.31, rise: ALUMNI_LAWN_DECK - 1.31, light: true, brickCheeks: true, slopedCheeks: true },
    { u: -66.85, w: -9.35, width: 1.9, minW: 1.9, flip: true, axis: "w", y0: 0.9, rise: ALUMNI_LAWN_DECK - 0.9, light: true, brickCheeks: true, slopedCheeks: true },
    { u: -65.8, w: 10, width: 1.6, minW: 1.6, flip: true, y0: 1.51, rise: ALUMNI_LAWN_DECK - 1.51, light: true, brickCheeks: true, slopedCheeks: true },
    { u: -57, w: -26.15, width: 4, flip: true, axis: "w", y0: 0.08, rise: 0.88, trim: true, light: true, brickCheeks: true },
    // The broad rear stair lies in the center of the retaining wall and meets the door at the patio level.
    { u: -46.75, w: -0.7, width: 3.3, y0: 1.35, rise: ALUMNI_KIRKLAND_DECK - 1.35, light: true, brickCheeks: true, cheekHeight: 0.19, rails: true },
  ],
  ramps: [
    // Street View shows one railed passage between the central patio and the south tower landing.
    { u: [-49.65, -40.5], w: [4.8, 6.48], y: [ALUMNI_KIRKLAND_DECK, 1.37], rails: true },
  ],
  archDoors: [{ u: -51.25, w: -0.7, y: ALUMNI_KIRKLAND_DECK, width: 1.96, height: 2.88, rise: 0.53 }],
  doors: [
    // The lawn detail shows a single door on the spine and a darker framed opening recessed with each tower.
    { u: -63.16, w: -1.8, y: ALUMNI_LAWN_DECK, width: 1.5, height: 2.8, flip: true, arch: 0.15, glazed: true },
    { u: -60.9, w: -13.1, y: ALUMNI_LAWN_DECK, width: 1.7, height: 2.73, flip: true, arch: 0.22 },
    { u: -61.15, w: 11.9, y: ALUMNI_LAWN_DECK, width: 1.85, height: 2.73, flip: true, arch: 0.22 },
    { u: -57, w: -26.15, axis: "w", flip: true, y: 0.96, width: 2.1, height: 2.55, visual: false },
    { u: -44.38, w: 10.31, y: ALUMNI_SOUTH_LANDING, width: 2.32, height: 2.92, visual: false },
  ],
  finials: [
    { u: -46.39, w: -2.62, y: 2.77, r: 0.23 }, { u: -46.39, w: 1.22, y: 2.77, r: 0.23 },
    { u: -43.25, w: -2.62, y: 2.03, r: 0.25 }, { u: -43.25, w: 1.22, y: 2.03, r: 0.25 },
  ],
  pavements: [
    { tone: "patio", points: [[-44.9, -15.8], [-40.2, -19], [-33, -17.2], [-29.9, -8.5], [-30.2, 12.7], [-36.9, 24.3], [-43.3, 24.3], [-44.9, 16.8]] },
    { tone: "plaza", points: roundedAlumniPlaza },
  ],
  slabs: [
    // The level lawn terrace has a straight central projection. The unpaved recess beside it is the planter.
    ...alumniDeck([-65.8, -60.2], [-16.4, 13.95], ALUMNI_LAWN_DECK, "cobble"),
    ...alumniDeck([-67.8, -65.8], [-9.35, 8.7], ALUMNI_LAWN_DECK, "cobble"),
    ...alumniDeck([-67.8, -65.8], [11.3, 13.95], ALUMNI_LAWN_DECK, "cobble"),
    ...alumniDeck([-69.3, -67.8], [-7, 5.4], ALUMNI_LAWN_DECK, "cobble"),
    ...alumniDeck([-71.3, -69.3], [-7, -4], ALUMNI_LAWN_DECK, "cobble"),
    ...alumniDeck([-71.3, -69.3], [1.2, 5.4], ALUMNI_LAWN_DECK, "cobble"),
    // Capped knee walls follow the exposed edges up to the three stair cheeks and the wing walls.
    ...alumniLawnCoping([-71.3, -70.92], [-6.62, -4]),
    ...alumniLawnCoping([-71.3, -67.8], [-7, -6.62]),
    // This retaining return lines up with the outside of the side stair so its full landing stays clear.
    { u: [-68.18, -67.8], w: [-9.35, -7], y0: 0.4, h: ALUMNI_LAWN_DECK - 0.4, tone: "brick" },
    ...alumniLawnCoping([-68.18, -67.8], [-9.35, -7]),
    ...alumniLawnCoping([-65.8, -65.42], [-16.4, -9.35]),
    ...alumniLawnCoping([-71.3, -70.92], [1.2, 5.02]),
    ...alumniLawnCoping([-71.3, -67.8], [5.02, 5.4]),
    ...alumniLawnCoping([-67.8, -67.42], [5.02, 8.7]),
    ...alumniLawnCoping([-67.8, -67.42], [11.3, 13.95]),
    ...alumniLawnCoping([-67.42, -66.17], [13.57, 13.95]),

    // Kirkland patio. The flanking slab runs end at the stair cheeks, leaving a clear central opening.
    ...alumniDeck([-51.25, -46.75], [-8.72, 4.8], ALUMNI_KIRKLAND_DECK, "patio"),
    ...alumniDeck([-46.75, -44.75], [-8.72, -2.85], ALUMNI_KIRKLAND_DECK, "patio"),
    ...alumniDeck([-46.75, -44.75], [1.45, 4.8], ALUMNI_KIRKLAND_DECK, "patio"),
    ...alumniDeck([-51.25, -49.65], [4.8, 6.72], ALUMNI_KIRKLAND_DECK, "patio"),
    ...alumniCoping([-45.12, -44.73], [-8.72, -2.85], ALUMNI_KIRKLAND_DECK, 0.06),
    ...alumniCoping([-45.12, -44.73], [1.45, 4.75], ALUMNI_KIRKLAND_DECK, 0.06),
    ...alumniCoping([-46.71, -46.07], [-2.94, -2.3], 1.24, 1.41),
    ...alumniCoping([-46.71, -46.07], [0.9, 1.54], 1.24, 1.41),
    ...alumniCoping([-43.58, -42.92], [-2.95, -2.29], 1.31, 0.60),
    ...alumniCoping([-43.58, -42.92], [0.89, 1.55], 1.31, 0.60),

    // South tower door and short adjoining flight. Its plain treads share a clear top landing with the double door.
    ...alumniDeck([-44.38, -43.05], [6.72, 13.95], ALUMNI_SOUTH_LANDING, "stone", 0.95),
    { u: [-43.05, -42.75], w: [7.13, 8.48], y0: 1.08, h: 0.74, tone: "stone" },
    { u: [-42.75, -42.45], w: [7.13, 8.48], y0: 1.08, h: 0.59, tone: "stone" },
    { u: [-42.45, -42.15], w: [7.13, 8.48], y0: 1.08, h: 0.44, tone: "stone" },
    { u: [-43.08, -43.02], w: [7.08, 7.14], y0: ALUMNI_SOUTH_LANDING, h: 0.9, tone: "iron" },
    { u: [-42.53, -42.47], w: [7.08, 7.14], y0: 1.67, h: 1.0, tone: "iron" },
    { u: [-42.16, -42.1], w: [7.08, 7.14], y0: 1.35, h: 1.13, tone: "iron" },
    { u: [-43.07, -42.47], w: [7.08, 7.14], y0: 2.62, h: 0.06, tone: "iron" },
    { u: [-42.53, -42.1], w: [7.08, 7.14], y0: 2.43, h: 0.06, tone: "iron" },
    { u: [-44.4, -44.17], w: [9.15, 11.47], y0: ALUMNI_SOUTH_LANDING, h: 2.92, tone: "stone" },
    { u: [-44.17, -44.11], w: [9.39, 10.29], y0: ALUMNI_SOUTH_LANDING, h: 2.63, tone: "door" },
    { u: [-44.17, -44.11], w: [10.33, 11.23], y0: ALUMNI_SOUTH_LANDING, h: 2.63, tone: "door" },
    { u: [-44.38, -44.19], w: [8.93, 11.76], y0: 5.95, h: 3.62, tone: "stone" },
    { u: [-44.19, -44.14], w: [9.13, 11.56], y0: 6.15, h: 3.18, tone: "glass" },
    ...[9.94, 10.75].map((w): Slab => ({ u: [-44.14, -44.09], w: [w - 0.055, w + 0.055], y0: 6.15, h: 3.18, tone: "stone" })),
    { u: [-44.14, -44.09], w: [9.13, 11.56], y0: 7.5, h: 0.09, tone: "stone" },
    ...[-1.14, -0.7, -0.26].map((w): Slab => ({ u: [-51.1, -51.05], w: [w - 0.13, w + 0.13], y0: 3.22, h: 0.99, tone: "glass" })),

    // Each rear oriel has a brick apron, limestone surround, and a single tall mullioned window.
    ...[-6.05, -0.7, 4.65].flatMap((w) => alumniOriel(-51.25, w, 5.42, 1)),
    ...[-6.05, -0.7, 4.65].flatMap((w) => alumniOriel(-63.16, w, 5.42, -1)),
    ...alumniOriel(-66.82, -21.3, 4.9, -1),
    ...alumniOriel(-66.17, 19.15, 4.9, -1),
    // Wing gables frame another oriel at each end of the Kirkland elevation.
    ...alumniOriel(-47.73, -21.25, 4.9, 1),
    ...alumniOriel(-47.69, 19.18, 4.9, 1),

    { u: [-58.4, -55.6], w: [-26.5, -26.15], y0: 0.96, h: 3, tone: "stone" },
    { u: [-58.05, -55.95], w: [-26.56, -26.5], y0: 0.96, h: 2.55, tone: "door" },
    { u: [-58.3, -55.7], w: [-27.06, -26.15], y0: 4.35, h: 3.3, tone: "stone" },
    { u: [-58.05, -55.95], w: [-27.15, -27.06], y0: 4.71, h: 2.6, tone: "glass" },
    ...[-57.35, -56.65].map((u): Slab => ({ u: [u - 0.05, u + 0.05], w: [-27.2, -27.06], y0: 4.71, h: 2.6, tone: "stone" })),

    ...alumniParapet([-60.9, -52.1], [-16.4, -8.72], 16.9, 0.57),
    ...alumniParapet([-61.15, -52.15], [7.95, 15.72], 16.9, 0.57),
    ...alumniParapet([-52.1, -48.9], [-15.5, -8.72], 14.98, 0.07),
    ...alumniParapet([-52.15, -48.9], [7.95, 14.75], 14.98, 0.07),
    ...alumniParapet([-48.9, -45.28], [-15.5, -8.72], 10.62, 0.44),
    ...alumniParapet([-48.9, -44.38], [6.72, 13.95], 10.62, 0.44),
    { u: [-58.25, -55.6], w: [-14.85, -11.85], y0: 16.9, h: 0.24, tone: "sky" },
    { u: [-58.85, -55.85], w: [10.25, 12.85], y0: 16.9, h: 0.24, tone: "sky" },
    { u: [-48.05, -46.58], w: [9.13, 10.43], y0: 10.62, h: 0.8, tone: "white" },
  ],
};

// Featheringill / Jacobs Hall (way/178414029), lidar grid 5.9: u runs north, w runs east. Plan snapped to the OSM ring.
// Eaves and ridges are the USGS lidar fit (rmse 0.62 m) and are not lowered. Only four blurry Street View shots exist
// (red brick, stone-trimmed punched windows, low west wing with rows of windows, paved service drive by a tall end wall).
// Everything else is marked "estimate: context clue". Grade (sampled from the baked terrain, meters above the building
// base) is about 2.0 at the atrium, 1.3 to 1.9 on the east and south sides, and falls to 0 to 0.7 on the west court.
const FGH_FLOOR = 2.05; // estimate: context clue, ground floor just above the highest grade on the ring (2.02 at the atrium court end)
const FGH_GABLE = { roof: "gable", roofColor: "slateBlue", groundFacade: "brick_fgh_ground" } as const; // estimate: context clue, dark gray standing seam metal roofs (Commons photos)
const FEATHERINGILL: Massing = {
  grid: 5.9, baseH: 0, // the 3D crop shows brick to grade, the ground storey tile carries the arches
  volumes: [
    // Low west wing (photo sv-west-lot-e90: 3 storeys, pitched roof). Lidar eave 10.5, ridge 4.4.
    { u: [-423.9, -369.8], w: [-39.1, -18.1], eave: 10.5, ridge: 4.4, ridgeAlong: "u", floors: 3, ...FGH_GABLE },
    // South entrance bay on the west wing, from the OSM notch toward Kirkland Pl. Height estimate: context clue (lidar missed it, too small).
    { u: [-427.3, -423.9], w: [-34.8, -24.9], eave: 8.5, ridge: 2.2, ridgeAlong: "u", floors: 2, ...FGH_GABLE },
    // Core, five storeys at the south (lidar eave 18.8, ridge 1.1) and a flat block to the north (lidar 15.1).
    { u: [-408, -388.5], w: [-18.1, 29.4], eave: 18.8, ridge: 1.1, ridgeAlong: "w", floors: 3, ...FGH_GABLE },
    { u: [-388.5, -367.3], w: [-18.1, 29.2], eave: 15.1, roof: "flat", coping: true, floors: 3, groundFacade: "brick_fgh_ground" },
    // Stair tower in the north notch (lidar 16.4).
    { u: [-369.8, -363.9], w: [-20.3, -10], eave: 16.4, roof: "flat", coping: true, floors: 3 },
    // Adams Atrium (2002) joining the 1950 Jacobs Hall core to the east wing: three storeys (lidar 14.2, rise 3.7).
    // estimate: context clue, glass walls and a glazed gable along the atrium (the lidar put the ridge across it).
    { u: [-404.6, -370.3], w: [29.2, 36.4], eave: 14.2, ridge: 3.7, ridgeAlong: "u", solidWall: "garlandGlass", gableGlazing: 4, roof: "gable", roofColor: "membrane" },
    // East wing along 24th Ave S, four storeys (lidar eave 14.6, ridge 3.4).
    { u: [-403.7, -309.6], w: [36.4, 52.8], eave: 14.6, ridge: 3.4, ridgeAlong: "u", floors: 3, ...FGH_GABLE },
    // Tall stair or mechanical tower at the south end of the east wing (lidar 27).
    // Google 3D crop g3d-tower-oblique: small windows three wide, so bays of 1.8 m on the 5.4 m face.
    // User photo user-tower-piers-oblique: the tower stands on square limestone piers over an open walk-through passage, a glass door inside.
    // estimate: context clue, shaft starts 5.4 m up (one storey of piers), six storeys of small windows above.
    { u: [-408, -403.6], w: [37, 42.4], y0: 5.4, eave: 27, roof: "flat", coping: true, facade: "brick_fgh_tower", bayWidth: 1.8, floors: 6 },
    // 24th Ave S entrance pavilion (lidar eave 14.9, ridge 1.1, gable facing the street).
    { u: [-322.6, -315.5], w: [52.8, 56], eave: 14.9, ridge: 1.1, ridgeAlong: "w", floors: 3, ...FGH_GABLE },
  ],
  doors: [
    // estimate: context clue for all four. Glass doors at both atrium ends, arched doors at the pavilion and the west wing bay.
    { u: -370.3, w: 32.8, y: FGH_FLOOR, width: 3, height: 3.4, glazed: true, storefront: true },
    { u: -404.6, w: 33.2, y: FGH_FLOOR, width: 3, height: 3.4, flip: true, glazed: true, storefront: true },
    // Glass door at the back of the passage under the tower, in the east wing end wall (photo user-tower-passage-door).
    { u: -403.7, w: 39.7, y: FGH_FLOOR, width: 2.6, height: 3.2, flip: true, glazed: true, storefront: true },
    { u: -319.05, w: 56, y: FGH_FLOOR, width: 2.4, height: 3.4, axis: "w", arch: 0.8, fanlight: true }, // white leaf with a fan of glass to match the white-framed arched windows (estimate: context clue)
    { u: -427.3, w: -29.85, y: FGH_FLOOR, width: 2, height: 3, flip: true, arch: 0.8, fanlight: true },
  ],
  stairs: [
    // Rises are FGH_FLOOR minus the sampled grade at each foot. Placement estimate: context clue.
    { u: -319.05, w: 58.2, width: 3.4, axis: "w", y0: 1.25, rise: FGH_FLOOR - 1.25, light: true, rails: true, trim: true },
    { u: -404.6, w: 33.2, width: 3.4, flip: true, y0: 1.81, rise: FGH_FLOOR - 1.81, light: true },
    { u: -427.3, w: -29.85, width: 3, flip: true, y0: 1.5, rise: FGH_FLOOR - 1.5, light: true, brickCheeks: true },
    // Court terrace: west flight down the falling grade, north flight toward the service drive.
    { u: -364.3, w: 3, width: 2.6, axis: "w", flip: true, y0: 0.58, rise: FGH_FLOOR - 0.58, light: true, brickCheeks: true, slopedCheeks: true },
    { u: -361.3, w: 25, width: 3, y0: 1.24, rise: FGH_FLOOR - 1.24, light: true, brickCheeks: true, slopedCheeks: true },
  ],
  // User photo user-court-patio: green umbrellas and tables on the court terrace. estimate: context clue for count and spacing.
  patioTables: [8, 12.5, 17, 21].map((w) => ({ u: -364.3, w, y: FGH_FLOOR, tone: "iron" as const })),
  umbrellas: [8, 12.5, 17, 21].map((w) => ({ u: -364.3, w })),
  umbrellaY: FGH_FLOOR, umbrellaTone: "umbrellaGreen", // user photo user-court-patio: green umbrellas
  hoods: [
    // Photo user-tower-piers-oblique: pale stone arch hoods over recessed arched panels, two per face, one storey above the piers.
    // estimate: context clue for the face count and sizes. South, east and west faces; the north face joins the wing.
    ...[38.5, 40.9].map((w): ArchHood => ({ u: -408, w, flip: true, y: 9, width: 1.7, height: 3.4 })),
    ...[-406.9, -405.0].map((u): ArchHood => ({ u, w: 42.4, axis: "w", y: 9, width: 1.5, height: 3.4 })),
    ...[-406.9, -405.0].map((u): ArchHood => ({ u, w: 37, axis: "w", flip: true, y: 9, width: 1.5, height: 3.4 })),
  ],
  ramps: [
    // User: the patio has ramps going up along its long side. estimate: context clue, one railed ramp outside the court terrace edge, rising west to east with the terrace.
    { u: [-361.3, -359.3], w: [5, 22], y: [0.65, FGH_FLOOR], axis: "w", rails: true, tone: "stone", foundation: true },
    // estimate: context clue, railed accessible ramp up to the 24th Ave S entrance terrace from the higher ground to the south.
    { u: [-332, -324], w: [56.2, 58.2], y: [1.65, FGH_FLOOR], axis: "u", rails: true, tone: "stone", foundation: true },
  ],
  slabs: [
    // Round 3. estimate: context clue. Low brick wall by the tower piers, river-rock strip along the east wing base, tower cornice and parapet.
    { u: [-410.2, -409.5], w: [35.4, 43.8], h: 0.9, tone: "brick", cap: true },
    // River rock: ground slabs sit at the height of the terrain at their center, so lay it in 4 m pieces along the slope.
    ...Array.from({ length: 15 }, (_, i): Slab => ({ u: [-398 + i * 4, -394 + i * 4], w: [52.8, 54.3], h: 0.3, tone: "cobble" })),
    // East wing upper-floor brick piers: limestone pilasters on the bay lines every third bay (26 bays of 3.62 m), above the ground arches.
    ...[3, 6, 9, 12, 15, 18, 21].map((k): Slab => ({ u: [-403.7 + k * 3.62 - 0.3, -403.7 + k * 3.62 + 0.3], w: [52.8, 52.95], y0: 4.9, h: 9.7, tone: "limestone" })),
    // Atrium end walls: dark metal mullions and transoms over the glass (estimate: context clue, photo user-tower-passage-door shows a glass door with sidelights).
    ...[-370.3, -404.6].flatMap((u): Slab[] => {
      const out = u > -380 ? [u, u + 0.1] as [number, number] : [u - 0.1, u] as [number, number];
      return [
        ...[29.9, 35.7].map((w): Slab => ({ u: out, w: [w - 0.05, w + 0.05], y0: FGH_FLOOR, h: 12.15, tone: "iron" })),
        ...[31.0, 34.6].map((w): Slab => ({ u: out, w: [w - 0.05, w + 0.05], y0: 5.7, h: 8.5, tone: "iron" })),
        ...[5.7, 8.8, 11.9].map((y): Slab => ({ u: out, w: [29.2, 36.4], y0: y, h: 0.12, tone: "iron" })),
      ];
    }),
    { u: [-408.3, -403.3], w: [36.7, 42.7], y0: 26.45, h: 0.55, tone: "limestone" },
    ...[[-408.3, -403.3, 36.7, 36.95], [-408.3, -403.3, 42.45, 42.7], [-408.3, -408.05, 36.7, 42.7], [-403.55, -403.3, 36.7, 42.7]].map(([u0, u1, w0, w1]): Slab =>
      ({ u: [u0!, u1!], w: [w0!, w1!], y0: 27, h: 0.5, tone: "limestone" })),
    // Passage floor and four limestone piers under the tower (photos user-tower-piers-oblique, user-tower-passage-door).
    ...alumniDeck([-408, -403.6], [37, 42.4], FGH_FLOOR, "patio", 0),
    // Stone course over the piers, and small stone corner blocks under the hoods (photo user-tower-piers-oblique). estimate: context clue.
    { u: [-408.2, -403.4], w: [36.8, 42.6], y0: 5.4, h: 0.4, tone: "limestone" },
    ...[37.6, 39.7, 41.8].map((w): Slab => ({ u: [-408.18, -408], w: [w - 0.35, w + 0.35], y0: 7.4, h: 0.5, tone: "limestone" })),
    ...[-407.2, -404.8].flatMap((u): Slab[] => [
      { u: [u - 0.35, u + 0.35], w: [42.4, 42.58], y0: 7.4, h: 0.5, tone: "limestone" },
      { u: [u - 0.35, u + 0.35], w: [36.82, 37], y0: 7.4, h: 0.5, tone: "limestone" },
    ]),
    ...[[-408, -406.7, 37, 38.3], [-408, -406.7, 41.1, 42.4], [-404.9, -403.6, 37, 38.3], [-404.9, -403.6, 41.1, 42.4]].map(([u0, u1, w0, w1]): Slab =>
      ({ u: [u0!, u1!], w: [w0!, w1!], y0: 0, h: 5.4, tone: "limestone", foundation: true })),
    // estimate: context clue, entrance terrace in front of the 24th Ave S pavilion.
    ...alumniDeck([-324, -314], [56, 58.2], FGH_FLOOR, "patio", 0),
    // estimate: context clue, court terrace at floor level along the core and atrium. Its brick body is the retaining
    // wall where the court falls west (1.5 m drop at w 3), with a stone-capped parapet and openings for the two flights.
    ...alumniDeck([-367.3, -361.3], [3, 29.2], FGH_FLOOR, "patio", 0),
    ...alumniDeck([-370.3, -361.3], [29.2, 36.4], FGH_FLOOR, "patio", 0),
    ...alumniCoping([-361.7, -361.3], [3, 23.2], FGH_FLOOR, 0.5),
    ...alumniCoping([-361.7, -361.3], [26.8, 36.4], FGH_FLOOR, 0.5),
    ...alumniCoping([-367.3, -365.9], [3, 3.4], FGH_FLOOR, 0.5),
    ...alumniCoping([-362.7, -361.7], [3, 3.4], FGH_FLOOR, 0.5),
  ],
};

// Exact OSM names. Recipes are in the guide, section 5. Anything marked needsPhoto still has a plan, but only a family default.
export const LANDMARKS: Record<string, Override> = {
  "Twenty Fifth Avenue Staff Parking Garage": { family: "F6", recipe: "25th-avenue-garage", levels: 11, floorHeight: 3.12, parts: [], confidence: "medium", needsPhoto: false, massing: HIGHLAND_GARAGE },
  "Kirkland Hall": { family: "F1", recipe: "kirkland", levels: 3, parts: ["P01", "P04", "P05", "P06", "P20", "P31"], confidence: "high", massing: KIRKLAND },
  "Nicolas S. Zeppos College": { family: "F1", recipe: "zeppos", levels: 5, wall: "brick_rothschild", confidence: "high", needsPhoto: false, massing: ZEPPOS },
  "E. Bronson Ingram College": { family: "F1", recipe: "bronson-ingram", wall: "brick_ebi", needsPhoto: false },
  "Rothschild College": { family: "F1", recipe: "rothschild", wall: "brick_rothschild", levels: 4, needsPhoto: true },
  "Oliver C. Carmichael College": { family: "F1", recipe: "carmichael", levels: 5, wall: "brick_rothschild", parts: ["P05", "P31"], needsPhoto: true, massing: CARMICHAEL },
  "Benson Science Hall": { family: "F1", recipe: "benson", levels: 3, roof: "mansard", parapet: false, parts: ["P01", "P05", "P06", "P21", "P34"], confidence: "high" },
  "Cole Hall": { family: "F1", recipe: "cole-hall", levels: 3, wall: "brick_alumni_lawn", trim: "limestone", roof: "gable", parts: [], confidence: "medium", needsPhoto: true, massing: COLE },
  "Tolman Hall": { family: "F1", recipe: "tolman-hall", levels: 3, wall: "brick_alumni_lawn", trim: "limestone", roof: "gable", parts: [], confidence: "medium", needsPhoto: true, massing: TOLMAN },
  "McGill Hall": { family: "F1", recipe: "mcgill-hall", levels: 3, wall: "brick_alumni_lawn", trim: "limestone", roof: "gable", parts: [], confidence: "medium", needsPhoto: true, massing: MCGILL },
  "Alumni Hall": { family: "F1", recipe: "alumni-hall", levels: 4, wall: "brick_rect", parts: ["P01", "P04", "P05", "P31"], confidence: "medium", needsPhoto: false, massing: ALUMNI },
  "Buttrick Hall": { family: "F1", recipe: "buttrick", levels: 4, wall: "brick_buttrick", confidence: "medium", needsPhoto: false, massing: BUTTRICK },
  "Calhoun Hall": { family: "F1", recipe: "calhoun", levels: 4, wall: "brick_calhoun", confidence: "medium", needsPhoto: false, massing: CALHOUN },
  "Garland Hall": { family: "F1", recipe: "garland", levels: 3, wall: "brick_rect", confidence: "medium", needsPhoto: false, massing: GARLAND },
  "Furman Hall": { family: "F1", recipe: "furman", levels: 4, wall: "limestone_rect", confidence: "low", needsPhoto: false, massing: FURMAN, notes: "Fresh oblique shows the two front turrets and a pale facade." },
  "Wilson Hall": { family: "F1", recipe: "wilson-hall", levels: 5, wall: "brick_wilson_windows", trim: "limestone", roof: "flat", parts: [], confidence: "medium", needsPhoto: true, massing: WILSON },
  "Neely Auditorium": { family: "F1", recipe: "neely", levels: 2, parts: ["P01", "P11", "P07"], confidence: "low", needsPhoto: true },
  "Historic Old Gym": { family: "F1", recipe: "old-gym", levels: 2, parts: ["P01", "P04", "P23"], confidence: "low", needsPhoto: true, notes: "Fresh oblique shows a low main ridge and the pointed corner turret." },
  "Vaughn House": { family: "F1", recipe: "vaughn-house", levels: 2, roof: "gable", parapet: false, parts: ["P03", "P21", "P34", "P31"], confidence: "medium" },
  "Vaughn Home": { family: "F1", recipe: "vaughn-house", levels: 2, roof: "gable", parapet: false, parts: ["P03", "P21", "P34", "P31"], confidence: "medium" },
  "Wyatt Center": { family: "F2", recipe: "wyatt", levels: 3, wall: "brick_peabody_plain", confidence: "high", needsPhoto: false },
  "Peabody Library": { family: "F2", wall: "brick_peabody", recipe: "peabody-library", levels: 2, parts: ["P01", "P07", "P10", "P11"], confidence: "high" },
  "Home Economics Building": { family: "F2", recipe: "home-economics", levels: 3, wall: "brick_peabody", parts: ["P01", "P07", "P10", "P12", "P31"], confidence: "medium" },
  "Mayborn Building": { family: "F2", recipe: "mayborn", levels: 2, wall: "brick_peabody", needsPhoto: true },
  "Peabody Administation Building": { family: "F2", wall: "brick_peabody", recipe: "peabody-generic", confidence: "medium" },
  "Payne Building": { family: "F2", recipe: "payne", levels: 3, wall: "brick_peabody", needsPhoto: true },
  "Jesup Psychology Building": { family: "F2", wall: "brick_peabody", recipe: "peabody-generic", levels: 3 },
  "Dean's Residence": { family: "F2", recipe: "commons-dean", levels: 2, wall: "brick_peabody", needsPhoto: true },
  "Hill Center": { family: "F4", recipe: "hill-center", levels: 2, wall: "brick_rect", needsPhoto: true },
  "Hobbs Laboratory": { family: "F4", recipe: "hobbs", levels: 4, wall: "brick_rothschild", needsPhoto: true },
  "Cohen Memorial Hall": { family: "F2", wall: "brick_peabody", recipe: "cohen", levels: 3, parts: ["P01", "P07", "P11", "P10"], confidence: "medium" },
  "Crawford House": { family: "F2", recipe: "peabody-dorm", levels: 6, floorHeight: 3.42, wall: "brick_peabody", confidence: "medium", needsPhoto: true },
  "East House": { family: "F2", recipe: "peabody-dorm", levels: 3, floorHeight: 4.15, wall: "brick_peabody", confidence: "medium", needsPhoto: true },
  "Gillette House": { family: "F2", recipe: "peabody-dorm", levels: 6, floorHeight: 3.14, wall: "brick_peabody", confidence: "medium", needsPhoto: false },
  "Hank Ingram House": { family: "F2", recipe: "peabody-dorm", levels: 7, floorHeight: 3.31, wall: "brick_peabody", confidence: "medium", needsPhoto: true },
  "Memorial House": { family: "F2", recipe: "peabody-dorm", levels: 5, floorHeight: 3.50, wall: "brick_peabody", confidence: "medium", needsPhoto: true },
  "Murray House": { family: "F2", recipe: "peabody-dorm", levels: 6, floorHeight: 3.49, wall: "brick_peabody", confidence: "medium", needsPhoto: true },
  "North House": { family: "F2", recipe: "peabody-dorm", levels: 6, floorHeight: 3.33, wall: "brick_peabody", confidence: "medium", needsPhoto: true },
  "Stambaugh House": { family: "F2", recipe: "peabody-dorm", levels: 5, floorHeight: 3.53, wall: "brick_peabody", confidence: "medium", needsPhoto: true },
  "Sutherland House": { family: "F2", recipe: "peabody-dorm", levels: 5, floorHeight: 3.46, wall: "brick_peabody", confidence: "medium", needsPhoto: true },
  "West House": { family: "F2", recipe: "peabody-dorm", levels: 4, floorHeight: 4.35, wall: "brick_peabody", confidence: "medium", needsPhoto: false },
  "Commons Center": { family: "F2", recipe: "commons-center", levels: 3, floorHeight: 5.75, parts: ["P07", "P30", "P31"], wall: "brick_peabody", confidence: "medium", needsPhoto: true },
  "Rand Hall": { family: "F4", recipe: "rand", levels: 3, wall: "brick_rect", confidence: "medium", needsPhoto: true },
  "Sarratt Student Center": { family: "F4", recipe: "sarratt", levels: 3, wall: "brick_warm", confidence: "medium", needsPhoto: true },
  "Featheringill / Jacobs Hall": { family: "F3", recipe: "featheringill", levels: 3, wall: "brick_fgh", confidence: "medium", needsPhoto: false, massing: FEATHERINGILL }, // Commons photos: red brick, grouped punched windows with stone sills, arched ground floor
  "Owen Graduate School of Management": { family: "F4", recipe: "owen", levels: 3, parts: ["P01", "P14", "P30", "P32"], confidence: "medium" },
  "Jean & Alexander Heard Library": { family: "F3", recipe: "central-library", levels: 4, parapet: true, confidence: "medium", notes: "Parapet stepped. Check the photo is this building." },
  "Eskind Biomedical Library": { family: "F3", recipe: "eskind", confidence: "low", needsPhoto: true },
  "Langford Auditorium": { family: "F3", recipe: "langford", levels: 2, confidence: "low", needsPhoto: true },
  "Light Hall": { family: "F3", recipe: "light-hall", levels: 5, confidence: "low", needsPhoto: true },
  "Stevenson Center Complex": { family: "F3", recipe: "stevenson", levels: 8, wall: "brick_stevenson", confidence: "low", needsPhoto: true },
  "Stevenson Center for Mathematics": { family: "F3", recipe: "stevenson", levels: 3, wall: "brick_stevenson_math", confidence: "low", needsPhoto: true },
  "Blair School of Music": { family: "F1", recipe: "blair", levels: 3, confidence: "low", needsPhoto: true },
  "Martha River Ingram Center for the Performing Arts": { family: "F1", recipe: "ingram-center", levels: 3, confidence: "low", needsPhoto: true },
  "Wilson Music Building": { family: "F3", recipe: "wilson-music", levels: 3, confidence: "low", needsPhoto: true },
  "Kissam Center": { family: "F3", recipe: "kissam", levels: 2, floorHeight: 5, wall: "brick_ebi", confidence: "medium", needsPhoto: false, massing: KISSAM },
  "Memorial Gymnasium": { family: "F3", recipe: "memorial-gym", levels: 2, parts: ["P01", "P30", "P33"], confidence: "low", needsPhoto: true },
  "Vanderbilt Recreation and Wellness Center": { family: "F8", recipe: "rec-center", levels: 3, floorHeight: 5.0, parts: ["P30", "P32", "P33"], confidence: "low", needsPhoto: true },
  "Medical Center East North Tower": { family: "F6", recipe: "med-center-tower", levels: 12, confidence: "low", needsPhoto: true },
  "Medical Center East South Tower": { family: "F6", recipe: "med-center-tower", levels: 12, confidence: "low", needsPhoto: true },
  "VA Medical Center": { family: "F6", recipe: "va-medical", levels: 8, confidence: "low", needsPhoto: true },
  "Moore College": { family: "F5", recipe: "warren-moore", levels: 6, floorHeight: 3.9, wall: "brick_ebi", confidence: "medium", needsPhoto: false, massing: MOORE },
  "Warren College": { family: "F5", recipe: "warren-moore", levels: 5, floorHeight: 4.25, wall: "brick_ebi", confidence: "medium", needsPhoto: false, massing: WARREN },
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

function highlandLodge(id: string): Override | undefined {
  const chaffin = CHAFFIN_FITS[id];
  const massing = chaffin ?? MAYFIELD_FITS[id];
  if (!massing) return undefined;
  const chaffinFlats = id === "way/544413649" || id === "way/544413651";
  return {
    family: "F3", recipe: chaffin ? "chaffin-place" : "mayfield-place",
    levels: chaffinFlats ? 3 : 2, floorHeight: 3,
    wall: chaffin ? "brick_rothschild" : "brick_mayfield", trim: "concrete", roof: "flat",
    parts: [], confidence: "medium", needsPhoto: false, massing,
  };
}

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
  const lm = HIGHLAND_TOWERS[b.id] ?? highlandLodge(b.id) ?? (b.name ? LANDMARKS[b.name] : undefined);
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
