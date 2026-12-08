// One Mayfield lodge as simple parts, read off the Mayfield C plans: level 1 lodge 109 and level 2 lodge 209.
// Every lodge is this same plan. The plan draws lodge 108 as its mirror image, so mirrored lodges flip a.
// Lodge-local meters: a runs east and b runs north as the plan is drawn. The origin is the south end of the hall's west wall.
// Plan pixels became meters at 39.1 px per meter (level 1) and 36.6 (level 2): a 12 by 8 foot bedroom reads 143 by 95 px and 134 by 89 px.
// Walls are straight lines with openings cut in. Measured room edges are the wall center lines here, so rooms are a little tighter than on paper.

export type Span = readonly [number, number];
export interface LodgeRect { a: Span; b: Span }
export type OpeningKind = "door" | "open" | "window" | "exit";
export interface LodgeOpening { kind: OpeningKind; from: number; to: number; sill?: number; head?: number; /** Lights across, divided by mullions. Default: one per 0.9 m. */ panes?: number }
/** dir "a" runs east-west at b = at; dir "b" runs north-south at a = at. from and to, and the openings, are along the wall. */
export interface LodgeWall { dir: "a" | "b"; at: number; from: number; to: number; t: number; openings?: LodgeOpening[] }
export type RoomKind = "bedroom" | "living" | "hall" | "bath" | "closet" | "utility";
export interface LodgeRoom { id: string; floor: 1 | 2; kind: RoomKind; name: string; a: number; b: number }
export interface Bedroom extends LodgeRect { id: string; floor: 1 | 2; doorWall: "E" | "W"; doorSide: "N" | "S" }

const THICK = 0.2;
const THIN = 0.1;

/** Column and row lines. Level 2 stacks exactly on level 1. */
export const X = { west: -3.78, hallW: 0, hallE: 1.2, bathW: 1.89, bath: 4.94, chase: 5.6, living: 6.17, east: 9.87 } as const;
export const Y = {
  south: 0.06, closetN: 1.45, bedroom13N: 2.62, bedroom14S: 3.79, partition: 4.03, livingS: 4.4, kitchenOpenN: 5.47, gallery: 5.55,
  centerN: 6.57, partition14: 6.3, closet28N: 7.7, stripN: 8.0, bedroom15N: 8.85, livingN: 10.25,
} as const;

const door = (from: number, to: number): LodgeOpening => ({ kind: "door", from, to });
const win = (from: number, to: number, sill = 0.9, head = 2.1): LodgeOpening => ({ kind: "window", from, to, sill, head });
const line = (dir: "a" | "b", at: number, from: number, to: number, t: number, openings?: LodgeOpening[]): LodgeWall => ({ dir, at, from, to, t, openings });

export const EXIT_OPENING = { from: 6.8, to: 7.8 } as const;

/**
 * The big living room window in the bay's front wall, sized like the exterior one: 2.65 m wide, three lights,
 * 1.35 m tall with a transom bar low in the sash, centered on the living room. The sill height is an estimate.
 */
export const LIVING_WINDOW = { from: 3.685 - 1.325, to: 3.685 + 1.325, sill: 0.9, head: 0.9 + 1.35, panes: 3 } as const;

/** Walls that stand on both floors: the outline and the bedroom rows. */
const SHELL: LodgeWall[] = [
  line("a", Y.centerN, X.west, X.hallW, THICK, [win(-3.65, -2.75)]), // bedroom 11 north window, near the lodge boundary
  line("b", X.living, Y.bedroom15N, Y.livingN, THICK),
  line("a", Y.bedroom15N, X.living, X.east, THICK),
  line("b", X.east, Y.bedroom14S, Y.bedroom15N, THICK, [win(4.6, 5.5), win(7.2, 8.1)]),
  line("a", Y.bedroom14S, X.living, X.east, THICK),
  line("b", X.living, Y.bedroom13N, Y.bedroom14S, THICK),
  line("a", Y.bedroom13N, X.bath, X.living, THICK),
  line("b", X.bath, Y.south, Y.bedroom13N, THICK, [win(0.95, 1.85)]),
  line("a", Y.south, X.hallW, X.bath, THICK),
  line("b", X.hallW, Y.south, Y.closetN, THICK),
  line("a", Y.closetN, X.west, X.hallW, THICK, [win(-3.65, -2.75)]), // bedroom 12 south window
  line("b", X.west, Y.closetN, Y.centerN, THICK),
  // Interior walls on both floors.
  line("b", X.hallW, Y.closetN, Y.centerN, THIN, [door(3.04, 3.91), door(4.14, 4.99)]), // bedrooms 12 and 11 open on the hall
  line("a", Y.partition, X.west, X.hallW, THIN),
  line("b", X.hallE, Y.south, Y.bedroom13N, THIN, [door(1.6, 2.5)]), // bedroom 13, and the closet behind it
  line("a", Y.closetN, X.hallW, X.hallE, THIN, [door(0.15, 1.05)]), // the closet opens off the south end of the hall
  line("a", Y.bedroom13N, X.hallE, X.bath, THIN),
  line("b", X.living, Y.bedroom14S, Y.bedroom15N, THIN, [door(5.32, 6.16), door(6.42, 7.27)]), // bedrooms 14 and 15 open on the living room
  line("a", Y.partition14, X.living, X.east, THIN),
];

export const LEVEL1_WALLS: readonly LodgeWall[] = [
  ...SHELL,
  line("a", Y.centerN, X.hallW, X.hallE, THICK), // the hall's north end, outside
  line("b", X.hallE, Y.centerN, Y.livingN, THICK, [{ kind: "exit", ...EXIT_OPENING }]), // the front door, west face of the living room
  line("a", Y.livingN, X.hallE, X.living, THICK, [{ kind: "window", ...LIVING_WINDOW }]), // the bay's front wall, with the big window
  line("b", X.hallE, Y.kitchenOpenN, Y.centerN, THIN), // the stub that closes the north end of the hall, where the fridge stands
  line("a", Y.livingS, X.hallE, X.living, THIN, [door(2.97, 3.86), door(5.12, 5.99)]), // bath and utility doors open on the living room
  line("b", X.bath, Y.bedroom13N, Y.livingS, THIN),
];

export const LEVEL2_WALLS: readonly LodgeWall[] = [
  ...SHELL,
  line("b", X.hallE, Y.centerN, Y.livingN, THICK),
  line("a", Y.livingN, X.hallE, X.living, THICK),
  line("b", X.hallE, Y.bedroom13N, Y.livingS, THIN), // the bath's west wall
  line("b", X.hallW, Y.centerN, Y.closet28N, THICK), // closet 28 stands over the front door
  line("a", Y.closet28N, X.hallW, X.hallE, THICK),
  line("a", Y.centerN, X.hallW, X.hallE, THIN, [door(0.15, 1.05)]), // the closet opens off the hall
  line("a", Y.livingS, X.hallE, X.chase, THIN, [door(3.3, 4.2)]), // the bath opens on the gallery
  line("b", X.chase, Y.bedroom13N, Y.livingS, THIN),
];

// Level 2 bath chase: a solid box east of the bath, and the half walls that guard the stair opening.
export const CHASE: LodgeRect = { a: [X.chase, X.living], b: [Y.bedroom13N, Y.livingS] };

// ---------------------------------------------------------------------------------------------------------------------------
// Vertical layout (meters above the lodge's level 1 floor).
export const LODGE = {
  storey: 3.0, // floor to floor; the exterior fit uses 3
  slab: 0.2,
  ceiling1: 2.8, // level 1 ceiling is the underside of the level 2 slab
  ceiling2: 5.6, // level 2 flat ceiling
  ceilingThickness: 0.2,
  doorHeight: 2.1,
  exitHeight: 2.12,
  exitWidth: 1.0,
  rail: 1.05,
  front: 3.5, // sloped living room ceiling height at the window wall
  slopeBack: 6.5, // b where the slope reaches the flat ceiling; the bay's shed roof is 3.85 m deep
} as const;

/** Ceiling height over the double-height part of the living room, from the window wall back. */
export function livingCeilingAt(b: number): number {
  if (b >= Y.livingN) return LODGE.front;
  if (b <= LODGE.slopeBack) return LODGE.ceiling2;
  return LODGE.ceiling2 - ((b - LODGE.slopeBack) / (Y.livingN - LODGE.slopeBack)) * (LODGE.ceiling2 - LODGE.front);
}

// ---------------------------------------------------------------------------------------------------------------------------
// Floors. Level 1 is the ground slab; level 2 is a slab with the living room opened up.
export const FLOOR1: readonly LodgeRect[] = [
  { a: [X.west, X.hallW], b: [Y.closetN, Y.centerN] },
  { a: [X.hallW, X.hallE], b: [Y.south, Y.centerN] },
  { a: [X.hallE, X.bath], b: [Y.south, Y.bedroom13N] },
  { a: [X.hallE, X.living], b: [Y.bedroom13N, Y.livingS] },
  { a: [X.hallE, X.living], b: [Y.livingS, Y.livingN] },
  { a: [X.living, X.east], b: [Y.bedroom14S, Y.bedroom15N] },
];
/** Wet rooms on level 1, so they read as tile. */
export const WET1: LodgeRect = { a: [X.bathW, X.living], b: [Y.bedroom13N, Y.livingS] };

export const FLOOR2: readonly LodgeRect[] = [
  { a: [X.west, X.hallW], b: [Y.closetN, Y.centerN] },
  { a: [X.hallW, X.hallE], b: [Y.south, Y.closet28N] },
  { a: [X.hallE, X.bath], b: [Y.south, Y.bedroom13N] },
  { a: [X.hallE, X.living], b: [Y.bedroom13N, Y.livingS] }, // the bath and its chase
  { a: [X.hallE, X.living], b: [Y.livingS, Y.gallery] }, // the gallery above the living room's south end
  { a: [4.97, X.living], b: [Y.gallery, Y.stripN] }, // the strip down the east side of the opening
  { a: [X.living, X.east], b: [Y.bedroom14S, Y.bedroom15N] },
];
export const WET2: LodgeRect = { a: [X.hallE, X.chase], b: [Y.bedroom13N, Y.livingS] };

/** The opening in the level 2 floor over the living room, split into the two rectangles that make it. */
export const VOID: readonly LodgeRect[] = [
  { a: [X.hallE, 4.97], b: [Y.gallery, Y.livingN] },
  { a: [4.97, X.living], b: [Y.stripN, Y.livingN] },
];

/** Half walls around the opening, on level 2, capped in oak. Each is a rectangle seen from above. */
export const GUARDS: readonly LodgeRect[] = [
  { a: [1.45, 4.97 + 0.05], b: [Y.gallery - 0.05, Y.gallery + 0.05] }, // along the gallery, the stair's south side
  { a: [4.97 - 0.05, 4.97 + 0.05], b: [Y.gallery, Y.stripN + 0.05] },
  { a: [4.97, X.living], b: [Y.stripN - 0.05, Y.stripN + 0.05] },
];

// ---------------------------------------------------------------------------------------------------------------------------
// The stair rises west from the living room floor to the hall. Plan: 3.55 m long and a little over a meter wide.
export const STAIR = {
  foot: 4.83, // a at the bottom step
  top: 1.28, // a where the flight meets the level 2 hall
  across: [5.6, 6.6] as Span, // b
  risers: 14,
} as const;

// ---------------------------------------------------------------------------------------------------------------------------
// Bedrooms are all 12 by 8 feet and share one layout (see mayfieldBedroom in the builder). The doors sit at one end of a short wall.
export const BEDROOM_SIZE = { len: 3.66, wid: 2.44 } as const;
const LEVEL1_BEDROOMS: readonly Bedroom[] = [
  { id: "11", floor: 1, doorWall: "E", doorSide: "S", a: [X.west, X.hallW], b: [Y.partition, Y.centerN] },
  { id: "12", floor: 1, doorWall: "E", doorSide: "N", a: [X.west, X.hallW], b: [Y.closetN, Y.partition] },
  { id: "13", floor: 1, doorWall: "W", doorSide: "N", a: [X.hallE, X.bath], b: [Y.south, Y.bedroom13N] },
  { id: "14", floor: 1, doorWall: "W", doorSide: "N", a: [X.living, X.east], b: [Y.bedroom14S, Y.partition14] },
  { id: "15", floor: 1, doorWall: "W", doorSide: "S", a: [X.living, X.east], b: [Y.partition14, Y.bedroom15N] },
];
/** Level 2 bedrooms 21 to 25 sit exactly over 11 to 15, with the same doors. */
export const BEDROOMS: readonly Bedroom[] = [
  ...LEVEL1_BEDROOMS,
  ...LEVEL1_BEDROOMS.map((r, i): Bedroom => ({ ...r, id: `2${i + 1}`, floor: 2 })),
];

// ---------------------------------------------------------------------------------------------------------------------------
// Room list: a point inside each room. Names are the plan's labels; the kitchen is the hallway, as the owner said.
export const ROOMS: readonly LodgeRoom[] = [
  { id: "00", floor: 1, kind: "living", name: "Living room", a: 3.7, b: 8.6 },
  { id: "11", floor: 1, kind: "bedroom", name: "Bedroom 11", a: -1.9, b: 5.3 },
  { id: "12", floor: 1, kind: "bedroom", name: "Bedroom 12", a: -1.9, b: 2.75 },
  { id: "13", floor: 1, kind: "bedroom", name: "Bedroom 13", a: 3.0, b: 1.35 },
  { id: "14", floor: 1, kind: "bedroom", name: "Bedroom 14", a: 8.0, b: 5.05 },
  { id: "15", floor: 1, kind: "bedroom", name: "Bedroom 15", a: 8.0, b: 7.6 },
  { id: "16", floor: 1, kind: "closet", name: "Closet", a: 0.6, b: 0.8 },
  { id: "17", floor: 1, kind: "bath", name: "Bath", a: 3.0, b: 3.5 },
  { id: "18", floor: 1, kind: "utility", name: "Utility", a: 5.55, b: 3.5 },
  { id: "19", floor: 1, kind: "hall", name: "Kitchen hall", a: 0.6, b: 5.0 },
  { id: "21", floor: 2, kind: "bedroom", name: "Bedroom 21", a: -1.9, b: 5.3 },
  { id: "22", floor: 2, kind: "bedroom", name: "Bedroom 22", a: -1.9, b: 2.75 },
  { id: "23", floor: 2, kind: "bedroom", name: "Bedroom 23", a: 3.0, b: 1.35 },
  { id: "24", floor: 2, kind: "bedroom", name: "Bedroom 24", a: 8.0, b: 5.05 },
  { id: "25", floor: 2, kind: "bedroom", name: "Bedroom 25", a: 8.0, b: 7.6 },
  { id: "26", floor: 2, kind: "closet", name: "Closet", a: 0.6, b: 0.8 },
  { id: "27", floor: 2, kind: "bath", name: "Bath", a: 3.0, b: 3.5 },
  { id: "28", floor: 2, kind: "closet", name: "Closet", a: 0.6, b: 7.1 },
  { id: "29", floor: 2, kind: "hall", name: "Upstairs hall", a: 0.6, b: 5.0 },
];

/** Where the lodge sits in its interior: the middle of the plan, so it lands near the world origin before the mirror. */
export const CENTER = { a: 3.05, b: 5.15 } as const;

/** Lodge-local (a, b) to interior grid (u, w). Mirrored lodges flip a about the lodge center. */
export function lodgeToGrid(a: number, b: number, mirrored: boolean): { u: number; w: number } {
  return { u: b - CENTER.b, w: mirrored ? CENTER.a - a : a - CENTER.a };
}
