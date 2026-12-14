import type { Fence, FeatureWindow, FittedDoor, FittedSign, Massing, Pavement, Ramp, Slab, Stair, Volume } from "./buildingSpecs";

// Student Life Center, OSM way/544597207. References: data/reference/student-life-center (Google Earth 3D 10/2025, Street View
// 2023 and 2025, three architect photos from 2005). Grid 60.4 degrees like the lidar draft: u runs east-north-east, w runs
// south-south-east, so the -u face is the west front on 25th Ave, +w the south front, -w the north side by the parking lot.
// Plan from the OSM footprint. Heights from the lidar canopy grid (data/lidar/out/building-chm.json) over the building base,
// which is the lowest footprint ground at the north garage: main roof 12.6 (12 to 13), a brick parapet ring of 15.0 round the
// south range, the roof monitor 15.6 (15 to 16), the north brick wing 8.0, the north-east porch 4.7, the east gallery 10.8, the
// south canopy 8, the projecting metal bay 13. Values marked "estimate" are read from the photos.
// Ground is about 0.2 at the garage, 1.4 along the west front, 3.3 along the south front and 2 to 3 in the east court.
// The south side was a construction site in the 2025 captures; the entrance stair, ramp, terrace and planter follow the 2005
// photos (gmca-1, gmca-4), which may not match what is rebuilt. The east gallery side is inferred (gmca-5).
const GRID = 60.4;
const FLOOR = 4.3; // main floor: south terrace and colonnade, about 1 m over the south sidewalk (gmca-1), estimate
const UPPER = 8.5; // second floor, estimate
const ROOF = 12.6; // main roof (lidar)
const PARAPET = 15.0; // south range parapet ring (lidar)
const MONITOR = 15.6; // roof monitor top (lidar)

// Faces.
const WEST = -474.8; // west front (OSM)
const NORTH = 211.5; // main block north face (OSM)
const SOUTH = 255.8; // brick south range face (lidar parapet line, OSM)
const STONE_S = 256.8; // limestone south-west block, proud of the brick range (gmca-1), estimate
const STONE_E = -471.0; // east end of the limestone block on the south front: one bay with a sunshade before the brick (gmca-1, Street View S)
const EAST_S = 254.6; // south face of the east end, a little behind the range (OSM)
const RANGE_E = -416.3; // east end of the south range (OSM)
const STEP_U = -428.7; // where the east end steps back (OSM)
const GALLERY_W = -437; // main block east wall behind the gallery (lidar step 13 to 10)
const GALLERY_E = -430.9; // gallery glass face (OSM)
const BAY_W0 = -434.5, BAY_W1 = -430.3; // projecting metal bay over the canopy end (lidar 13, gmca-4)
const BAYS = 10, BAY = (BAY_W0 - STONE_E) / BAYS; // brick bays with sunshades between the limestone block and the metal bay (gmca-1, Earth SE)
// South-west entrance (gmca-1, Street View SW, S, OSM steps and ramp ways): a raised loggia deck under the west canopy with the
// main door on the west face, a stair climbing east along its south edge from the corner sidewalk, and the ramp beside it.
const LOGGIA_U = -478.8, LOGGIA_N = 246.0; // deck front and north end under the canopy
const STAIR_TOP = -477.7, STAIR_W = 257.3, STAIR_WIDTH = 3.4, STAIR_FOOT_Y = 2.55; // OSM steps way, ground at the foot (terrain)
const STAIR_N = STAIR_W - STAIR_WIDTH / 2;
const TERRACE_S = 259.1; // south edge of the terrace under the canopy, behind its parapet
// Slanted north-east wall of the south range, facing the gallery court (OSM).
const NE_A: [number, number] = [-430.1, 239], NE_B: [number, number] = [RANGE_E, 241.9];
const neW = (u: number): number => NE_A[1] + ((u - NE_A[0]) * (NE_B[1] - NE_A[1])) / (NE_B[0] - NE_A[0]);

// Garage mouth on the north wing wall, straight ahead of the parking lot drive (OSM way/665704239, Street View N).
const GARAGE_U = -446, GARAGE_W = 203.4;

const LIME = "limestone_calhoun"; // pale coursed ashlar, no tile windows: every opening is fitted below
const BRICK = "brick_mcgugin_plain"; // plain red brick, fitted openings only
const box = (u: [number, number], w: [number, number], eave: number, o: Partial<Volume> = {}): Volume => ({ u, w, eave, roof: "flat", roofColor: "recWhite", ...o });

const RANGE: [number, number][] = [[STONE_E, 239], [-430.1, 239], [RANGE_E, 241.9], [RANGE_E, EAST_S], [STEP_U, EAST_S], [STEP_U, SOUTH], [STONE_E, SOUTH]];

const volumes: Volume[] = [
  // Main block: limestone west front and north top storey, white membrane roof (lidar 12 to 13).
  box([WEST, GALLERY_W], [NORTH, 239.5], ROOF, { facade: LIME }),
  // Limestone south-west block round the entrance canopy (gmca-1, Street View SW, S).
  box([WEST, STONE_E], [239, STONE_S], ROOF, { facade: LIME }),
  // Brick south range, roof at the main roof level inside a 15 m parapet ring (slabs below).
  { u: [STONE_E, RANGE_E], w: [239, SOUTH], outline: RANGE, eave: ROOF, roof: "flat", roofColor: "recWhite", facade: BRICK },
  // Roof monitor with a row of clerestory windows on its long faces (Earth SE, NE, NW). Lidar 15 to 16.
  box([-462, -442], [237.5, 245.5], MONITOR, { y0: ROOF - 0.2, facade: LIME }),
  // North brick wing: two brick storeys under the limestone top storey (Street View N, W), lidar 8.
  box([-471, -450], [206.6, NORTH + 0.1], 8.0, { facade: BRICK }),
  box([-450, -437], [203.4, NORTH + 0.1], 8.0, { facade: BRICK }),
  box([-440, -427.3], [200, NORTH + 0.1], 8.0, { facade: BRICK }),
  box([-432, -427.3], [196.5, 200.1], 8.0, { facade: BRICK }),
  // Low porch at parking level east of the garage (Earth top), lidar 4.7.
  box([-440, -432], [196.8, 200.1], 4.7, { facade: BRICK }),
  // East gallery: limestone plinth, then two storeys of glass on a mullion grid over the court terrace (gmca-5, Earth NE).
  box([GALLERY_W - 0.1, GALLERY_E], [NORTH + 0.2, 239], FLOOR, { facade: LIME }),
  box([GALLERY_W - 0.1, GALLERY_E], [NORTH + 0.2, 239], 10.8, { y0: FLOOR, facade: "glass_owen", floors: 2, bayWidth: 2.5 }),
  // Projecting metal bay at the east end of the canopy (gmca-4). The real bay is canted; this is a straight box, estimate.
  box([BAY_W0, BAY_W1], [SOUTH - 0.1, 258.2], 13.0, { y0: UPPER - 0.3, solidWall: "ingramMetal", roofColor: "slate" }),
];

const bayCentre = (i: number): number => STONE_E + (i + 0.5) * BAY;

/** Lamp post with a pale globe on the ground, about 4 m. */
const lamp = (u: number, w: number): Slab[] => [
  { u: [u - 0.1, u + 0.1], w: [w - 0.1, w + 0.1], h: 3.8, tone: "iron", onGround: true },
  { u: [u - 0.22, u + 0.22], w: [w - 0.22, w + 0.22], h: 0.45, rise: 3.8, tone: "recLamp", onGround: true },
];

// The NE parapet runs along the range's slanted north-east wall.
const NE_LEN = Math.hypot(RANGE_E - -430.1, 241.9 - 239), NE_TURN = (Math.atan2(241.9 - 239, RANGE_E - -430.1) * 180) / Math.PI;
const NE_U = (RANGE_E + -430.1) / 2, NE_W = (241.9 + 239) / 2;

const slabs: Slab[] = [
  // South range parapet ring to 15 m with a limestone coping (lidar ring, Earth SE, top): brick outside, the pale membrane turned
  // up its inner face. The west run over the limestone block is limestone outside (Street View SW). No parapet on the north side
  // of the range, where its roof meets the main roof (lidar).
  { u: [STONE_E, RANGE_E], w: [SOUTH - 0.25, SOUTH], y0: ROOF - 0.2, h: PARAPET - ROOF + 0.2, facade: BRICK },
  { u: [STEP_U, RANGE_E], w: [EAST_S - 0.25, EAST_S], y0: ROOF - 0.2, h: PARAPET - ROOF + 0.2, facade: BRICK },
  { u: [RANGE_E - 0.25, RANGE_E], w: [241.9, EAST_S], y0: ROOF - 0.2, h: PARAPET - ROOF + 0.2, facade: BRICK },
  { u: [STONE_E - 0.25, STONE_E], w: [239, SOUTH], y0: ROOF - 0.2, h: PARAPET - ROOF + 0.2, facade: BRICK },
  { u: [NE_U - NE_LEN / 2, NE_U + NE_LEN / 2], w: [NE_W - 0.12, NE_W + 0.12], turn: NE_TURN, y0: ROOF - 0.2, h: PARAPET - ROOF + 0.2, tone: "recBrick" }, // a turned slab takes a tone, not the brick tile
  { u: [STONE_E, STEP_U], w: [SOUTH - 0.4, SOUTH - 0.25], y0: ROOF, h: PARAPET - ROOF, tone: "white" },
  { u: [STEP_U, RANGE_E - 0.25], w: [EAST_S - 0.4, EAST_S - 0.25], y0: ROOF, h: PARAPET - ROOF, tone: "white" },
  { u: [RANGE_E - 0.4, RANGE_E - 0.25], w: [242.1, EAST_S - 0.25], y0: ROOF, h: PARAPET - ROOF, tone: "white" },
  { u: [STONE_E, STONE_E + 0.15], w: [239, SOUTH - 0.25], y0: ROOF, h: PARAPET - ROOF, tone: "white" },
  { u: [NE_U - NE_LEN / 2, NE_U + NE_LEN / 2], w: [NE_W + 0.12, NE_W + 0.27], turn: NE_TURN, y0: ROOF, h: PARAPET - ROOF, tone: "white" },
  { u: [STONE_E - 0.3, RANGE_E + 0.05], w: [SOUTH - 0.45, SOUTH + 0.05], y0: PARAPET, h: 0.15, tone: "limestone" },
  { u: [STONE_E - 0.3, STONE_E + 0.05], w: [239, SOUTH], y0: PARAPET, h: 0.15, tone: "limestone" },
  // Limestone coping on the main block and the south-west block (Street View W, SW).
  { u: [WEST - 0.05, GALLERY_W], w: [NORTH - 0.05, NORTH + 0.3], y0: ROOF, h: 0.2, tone: "limestone" },
  { u: [WEST - 0.05, WEST + 0.3], w: [NORTH - 0.05, STONE_S + 0.05], y0: ROOF, h: 0.2, tone: "limestone" },
  { u: [WEST - 0.05, STONE_E], w: [STONE_S - 0.3, STONE_S + 0.05], y0: ROOF, h: 0.2, tone: "limestone" },
  // West front: five tall limestone piers north of the tall glazing, standing proud of the wall. In the plan they are sawtooth
  // fins with the glass canted toward the north; here straight piers with flush glass (OSM, Street View W, gmca-1).
  ...[0, 1, 2, 3, 4].map((i): Slab => ({ u: [WEST - 1.3, WEST], w: [217.5 + i * 3.6, 218.3 + i * 3.6], y0: 0, h: 10.9, facade: LIME })),
  // Each pier carries a small lamp bracket over the low windows (Street View W).
  ...[0, 1, 2, 3, 4].map((i): Slab => ({ u: [WEST - 1.5, WEST - 1.3], w: [217.75 + i * 3.6, 218.05 + i * 3.6], y0: 3.3, h: 0.25, tone: "iron" })),
  // Pale head panel over the glazing in each bay between the piers (Street View W).
  ...[0, 1, 2, 3, 4].map((i): Slab => ({ u: [WEST - 0.06, WEST], w: [216.15 + i * 3.6 - 1.35, 216.15 + i * 3.6 + 1.35], y0: 9.85, h: 0.75, tone: "stadiumWhite" })),
  // North-west brick wing: limestone surround round the service door and the tall window over it (Street View W).
  { u: [-471.25, -471], w: [207.7, 208.0], y0: 1.2, h: 6.6, tone: "limestone" },
  { u: [-471.25, -471], w: [210.2, 210.5], y0: 1.2, h: 6.6, tone: "limestone" },
  { u: [-471.25, -471], w: [207.7, 210.5], y0: 7.5, h: 0.3, tone: "limestone" },
  { u: [-471.25, -471], w: [207.7, 210.5], y0: 3.9, h: 0.3, tone: "limestone" },
  // South front, brick bays: brick piers proud of the wall, a pale panel over each upper window and a metal sunshade at its
  // head (gmca-1, gmca-4, Street View S, Earth SE). Ten bays, spacing from the photos, estimate.
  ...Array.from({ length: BAYS + 1 }, (_, i): Slab => ({ u: [STONE_E + i * BAY - 0.3, STONE_E + i * BAY + 0.3], w: [SOUTH, SOUTH + 0.35], y0: 2.5, h: PARAPET - 2.5, facade: BRICK })),
  ...Array.from({ length: BAYS }, (_, i): Slab => ({ u: [bayCentre(i) - 1.2, bayCentre(i) + 1.2], w: [SOUTH, SOUTH + 0.06], y0: 11.85, h: 1.9, tone: "limestone" })),
  ...Array.from({ length: BAYS }, (_, i): Slab => ({ u: [bayCentre(i) - 1.2, bayCentre(i) + 1.2], w: [SOUTH + 0.1, SOUTH + 1.15], y0: 11.6, h: 0.1, tone: "ingramMetal" })),
  ...Array.from({ length: BAYS }, (_, i): Slab => ({ u: [bayCentre(i) - 1.2, bayCentre(i) + 1.2], w: [SOUTH + 1.05, SOUTH + 1.15], y0: 11.35, h: 0.25, tone: "ingramMetal" })),
  // The same sunshade over the one upper window in the limestone end (gmca-1).
  { u: [-474.0, -471.8], w: [STONE_S + 0.1, STONE_S + 1.15], y0: 11.6, h: 0.1, tone: "ingramMetal" },
  { u: [-474.0, -471.8], w: [STONE_S + 1.05, STONE_S + 1.15], y0: 11.35, h: 0.25, tone: "ingramMetal" },
  // Continuous canopy along the south front, stopping under the metal bay (gmca-1, gmca-4, lidar 8 from w 256 to 259.5).
  { u: [STONE_E, BAY_W1], w: [SOUTH, 259.4], y0: 7.75, h: 0.3, tone: "olinConcrete" },
  // Deeper entrance canopy wrapping the south-west corner, with the name on its west front (lidar 8 to 9, Street View SW).
  { u: [LOGGIA_U, STONE_E + 0.6], w: [STONE_S, 260.3], y0: 7.5, h: 0.7, tone: "olinConcrete" },
  { u: [LOGGIA_U, WEST], w: [LOGGIA_N, STONE_S], y0: 7.5, h: 0.7, tone: "olinConcrete" },
  // Square limestone columns along the loggia front under the west canopy and one at the limestone corner on the south
  // (gmca-1, Street View SW, S), estimate.
  ...[247.0, 251.5, 255.0].map((w): Slab => ({ u: [-478.75, -477.85], w: [w - 0.45, w + 0.45], y0: FLOOR, h: 7.55 - FLOOR, facade: LIME })),
  { u: [STONE_E - 0.85, STONE_E + 0.05], w: [TERRACE_S - 0.9, TERRACE_S], y0: FLOOR, h: 7.55 - FLOOR, facade: LIME },
  // Limestone retaining walls round the raised loggia deck (gmca-1).
  { u: [LOGGIA_U - 0.3, LOGGIA_U], w: [LOGGIA_N - 0.3, STAIR_N], y0: 1.9, h: FLOOR + 0.05 - 1.9, facade: LIME },
  { u: [LOGGIA_U, WEST], w: [LOGGIA_N - 0.3, LOGGIA_N], y0: 1.9, h: FLOOR + 0.05 - 1.9, facade: LIME },
  // Garage: dark opening at the end of the parking lot drive with the building name over it (Street View N, Earth NE).
  { u: [GARAGE_U - 3.6, GARAGE_U + 3.6], w: [GARAGE_W - 0.12, GARAGE_W], y0: 0, h: 3.0, tone: "blairDark" },
  // Yellow bollard in the middle of the garage mouth (Street View N).
  { u: [GARAGE_U - 0.15, GARAGE_U + 0.15], w: [GARAGE_W - 1.45, GARAGE_W - 1.15], h: 1.0, tone: "recYellow", onGround: true },
  // Small metal canopy over the east end door (gmca-4), estimate.
  { u: [-426.2, -422.8], w: [EAST_S, EAST_S + 1.3], y0: FLOOR + 3.0, h: 0.2, tone: "ingramMetal" },
  // South terrace edge: limestone retaining wall with a low parapet between the terrace and the ramp, from the stair landing
  // east (gmca-1, Street View S), estimate.
  { u: [STAIR_TOP, -449], w: [TERRACE_S, TERRACE_S + 0.3], y0: 2.5, h: FLOOR + 0.55 - 2.5, facade: LIME },
  // Brick planter with a limestone cap between the ramp and the sidewalk, mulch bed inside (gmca-1, Street View S), estimate.
  { u: [-466, -446], w: [262.4, 262.7], h: 0.75, tone: "recBrick", cap: true, capTone: "limestone", onGround: true },
  { u: [-466, -446], w: [266.2, 266.5], h: 0.75, tone: "recBrick", cap: true, capTone: "limestone", onGround: true },
  { u: [-466.3, -466], w: [262.4, 266.5], h: 0.75, tone: "recBrick", cap: true, capTone: "limestone", onGround: true },
  { u: [-446, -445.7], w: [262.4, 266.5], h: 0.75, tone: "recBrick", cap: true, capTone: "limestone", onGround: true },
  { u: [-466, -446], w: [262.7, 266.2], h: 0.55, tone: "mulch", onGround: true },
  // East court: limestone retaining wall under the gallery terrace (gmca-5).
  { u: [-427.75, -427.45], w: [NORTH + 0.2, 236.7], y0: 1.0, h: FLOOR - 1.0 + 0.05, facade: LIME },
  // Roof: a unit on the east end (lidar 14) and small vents on the membrane (Earth top).
  { u: [-426.5, -423.5], w: [247.5, 250.5], y0: ROOF, h: 1.4, tone: "recUnit" },
  ...([[-466, 222], [-455, 216], [-446, 228], [-458, 232], [-440, 219], [-470, 247], [-436, 250]] as const).map(([u, w]): Slab => ({ u: [u - 0.3, u + 0.3], w: [w - 0.3, w + 0.3], y0: ROOF, h: 0.45, tone: "recUnit" })),
  // Lamp posts on the south plaza (gmca-1 shows three).
  ...lamp(-444, 263.5), ...lamp(-434, 263.5), ...lamp(-424, 263.5),
  // Rust steel sculpture of three rough slabs in the planter bed south of the entrance (Street View S, 2025), estimate.
  ...([[-453.6, 264.1, 3.5, 14], [-452.3, 264.6, 4.5, -9], [-451.0, 264.0, 4.0, 22]] as const).map(([u, w, h, turn]): Slab => ({ u: [u - 0.5, u + 0.5], w: [w - 0.2, w + 0.2], h, turn, tone: "calhounRust", onGround: true })),
  // Street lamp on the 25th Ave lawn edge south of the piers, with a banner on brackets (Street View W, SW), estimate.
  { u: [-483.6, -483.4], w: [231.9, 232.1], h: 7.6, tone: "iron", onGround: true },
  { u: [-484.3, -483.5], w: [231.93, 232.07], h: 0.1, rise: 7.4, tone: "iron", onGround: true },
  { u: [-484.5, -484.1], w: [231.8, 232.2], h: 0.5, rise: 6.9, tone: "recLamp", onGround: true },
  ...[3.0, 5.5].map((rise): Slab => ({ u: [-483.4, -482.6], w: [231.96, 232.04], h: 0.06, rise, tone: "iron", onGround: true })),
  // Gallery: olive grey band at the second floor line (gmca-5).
  { u: [GALLERY_E, GALLERY_E + 0.08], w: [NORTH + 0.2, 239], y0: 7.3, h: 0.5, tone: "calhounSoffit" },
];

// Glazing. West face: axis u, flip. South: axis w. North: axis w, flip. East: axis u.
const west = { u: WEST, axis: "u" as const, flip: true, glassTone: "stadiumGlass" as const };
const south = { axis: "w" as const, glassTone: "stadiumGlass" as const };
const north = { axis: "w" as const, flip: true, glassTone: "stadiumGlass" as const };
const featureWindows: FeatureWindow[] = [
  // West front: tall two-storey glazing between the piers over a row of small low windows near the ground (Street View W).
  // Three-light frames with a green lower row (Street View W).
  ...[0, 1, 2, 3, 4].map((i): FeatureWindow => ({ ...west, w: 216.15 + i * 3.6, y: 6.0, width: 2.7, height: 3.7, columns: 3 })),
  ...[0, 1, 2, 3, 4].map((i): FeatureWindow => ({ ...west, w: 216.15 + i * 3.6, y: 4.6, width: 2.7, height: 1.15, columns: 3, glassTone: "recTeal" })),
  ...[0, 1, 2, 3, 4].flatMap((i): FeatureWindow[] => [-0.65, 0.65].map((d) => ({ ...west, w: 216.15 + i * 3.6 + d, y: 1.8, width: 1.05, height: 1.0 }))),
  // Tall green-glass slot, four narrow lower windows and a row of six small square windows south of the piers (gmca-1, Street View SW).
  { ...west, w: 234.2, y: 4.6, width: 1.4, height: 5.9, glassTone: "recTeal" },
  ...[238.0, 239.4, 240.8, 242.2].map((w): FeatureWindow => ({ ...west, w, y: 3.6, width: 0.7, height: 3.0 })),
  ...[0, 1, 2, 3, 4, 5].map((i): FeatureWindow => ({ ...west, w: 237.2 + i * 1.05, y: 9.3, width: 0.55, height: 0.9 })),
  // North-west brick wing: tall window over the service door (Street View W).
  { ...west, u: -471, w: 209.1, y: 4.3, width: 2.1, height: 3.1, columns: 2 },
  // Limestone block, west: three windows over the canopy, loggia glazing either side of the main door (gmca-1, Street View SW, S).
  ...[247.2, 250.7, 254.2].map((w): FeatureWindow => ({ ...west, w, y: 8.8, width: 2.2, height: 2.6, columns: 2 })),
  ...[247.7, 254.3].map((w): FeatureWindow => ({ ...west, w, y: FLOOR, width: 2.6, height: 3.0, columns: 2 })),
  // Limestone block, south: one bay, an upper window with a sunshade and glazing under the canopy (gmca-1).
  { ...south, u: -472.9, w: STONE_S, y: 8.8, width: 2.2, height: 2.6, columns: 2 },
  { ...south, u: -472.9, w: STONE_S, y: FLOOR, width: 2.4, height: 3.0, columns: 2 },
  // Brick bays: shopfront glazing under the canopy and one upper window per bay (gmca-1, gmca-4, Earth SE).
  ...Array.from({ length: BAYS }, (_, i): FeatureWindow => ({ ...south, u: bayCentre(i), w: SOUTH, y: 8.9, width: 2.2, height: 2.6, columns: 2 })),
  ...Array.from({ length: BAYS }, (_, i): FeatureWindow => ({ ...south, u: bayCentre(i), w: SOUTH, y: FLOOR + 0.05, width: 2.2, height: 3.0, columns: 2 })).filter((_, i) => i !== 4),
  // Metal bay: tall glass on its south face and a window in its east side (gmca-4).
  { ...south, u: (BAY_W0 + BAY_W1) / 2, w: 258.2, y: UPPER + 0.4, width: 2.4, height: 3.6, glassTone: "stadiumGlass" },
  { axis: "u", u: BAY_W1, w: 257.0, y: UPPER + 0.6, width: 1.4, height: 3.0, glassTone: "stadiumGlass" },
  // Slanted north-east wall over the court: a large upper window over three tall slots (gmca-5).
  { ...north, u: -426.5, w: neW(-426.5), turn: NE_TURN, y: 8.5, width: 2.4, height: 2.4, columns: 2 },
  ...[-428.3, -426.5, -424.7].map((u): FeatureWindow => ({ ...north, u, w: neW(u), turn: NE_TURN, y: 4.8, width: 0.6, height: 2.0 })),
  // East end: three upper windows and a ground window beside the door (Earth SE, gmca-4).
  ...[-426.6, -422.4, -418.6].map((u): FeatureWindow => ({ ...south, u, w: EAST_S, y: 9.3, width: 2.0, height: 2.2 })),
  { ...south, u: -419.2, w: EAST_S, y: FLOOR + 0.3, width: 2.2, height: 2.4 },
  { axis: "u", u: RANGE_E, w: 248.5, y: FLOOR + 0.3, width: 2.2, height: 2.4, glassTone: "stadiumGlass" },
  // Roof monitor: five clerestory windows on each long face (Earth SE, NE, NW).
  ...[0, 1, 2, 3, 4].flatMap((i): FeatureWindow[] => [
    { ...south, u: -459.6 + i * 4, w: 245.5, y: 13.55, width: 2.8, height: 1.3, columns: 2 },
    { ...north, u: -459.6 + i * 4, w: 237.5, y: 13.55, width: 2.8, height: 1.3, columns: 2 },
  ]),
  // North: a row of small windows in the limestone top storey and one row in the brick below (Street View N, Earth NW).
  ...[0, 1, 2, 3, 4, 5, 6].map((i): FeatureWindow => ({ ...north, u: -469.5 + i * 4.9, w: NORTH, y: 9.6, width: 1.5, height: 1.15 })),
  ...[-468, -464, -460, -456, -452.5].map((u): FeatureWindow => ({ ...north, u, w: 206.6, y: 5.3, width: 0.9, height: 1.3 })),
  ...[-447.5, -443.5].map((u): FeatureWindow => ({ ...north, u, w: 203.4, y: 5.3, width: 0.9, height: 1.3 })),
  { ...north, u: -429.6, w: 196.5, y: 5.3, width: 0.9, height: 1.3 },
];

const doors: FittedDoor[] = [
  { name: "main", u: WEST, w: 251.0, flip: true, y: FLOOR, width: 2.6, height: 2.8, storefront: true }, // loggia under the name canopy (gmca-1, Street View SW)
  { name: "colonnade", u: bayCentre(4), w: SOUTH, axis: "w", y: FLOOR, width: 2.2, height: 2.7, storefront: true }, // mid colonnade, estimate
  { name: "east-end", u: -424.5, w: EAST_S, axis: "w", y: FLOOR, width: 1.9, height: 2.6, glazed: true }, // under the small canopy (gmca-4)
  ...[218.5, 224.5, 230.5].map((w, i): FittedDoor => ({ name: i === 1 ? "gallery" : `gallery-${i}`, u: GALLERY_E, w, y: FLOOR, width: 2.0, height: 2.7, glazed: true })), // gallery doors onto the court terrace (gmca-5)
  { name: "service", u: -471, w: 209.1, flip: true, y: 1.35, width: 2.0, height: 2.5, painted: true }, // north-west wing (Street View W)
];

const signs: FittedSign[] = [
  // Metal letters on the west front of the entrance canopy. In the photos they stand on top of its edge against the sky; here
  // they are set on the fascia in the canopy colour, since a sign needs a backing face (gmca-1, Street View S, SW).
  { u: LOGGIA_U - 0.02, w: 252.6, axis: "u", flip: true, y0: 7.53, width: 10.5, height: 0.64, text: "STUDENT LIFE CENTER", bg: "#a9a69f", fg: "#fbfbf8", fontScale: 1.05 },
  // Name band over the garage entrance (Street View N).
  { u: GARAGE_U, w: GARAGE_W - 0.14, axis: "w", flip: true, y0: 3.1, width: 7.0, height: 0.42, text: "STUDENT LIFE CENTER", bg: "#2b2b2d", fg: "#f2f2f0", fontScale: 0.9 },
  // Street lamp banner (Street View W), generic campus slogan.
  { u: -483.0, w: 232.0, axis: "w", y0: 4.4, width: 0.8, height: 2.5, text: "DARE TO GROW", layout: "stacked", twoSided: true, bg: "#1d1d1f", fg: "#cfae6a", fontScale: 0.8 },
];

// South approach (2005 photos): a narrow terrace under the canopy along the limestone block and the west bays, a ramp along its
// front rising east from the stair foot, then a wider terrace with low steps down to the plaza. East court: the gallery
// terrace with a railing and a ramp down to the lawn beside the range (gmca-5). Positions estimate.
const pavements: Pavement[] = [
  { y: FLOOR, tone: "paving", foundation: true, points: [[LOGGIA_U, LOGGIA_N], [WEST, LOGGIA_N], [WEST, STONE_S], [STONE_E, STONE_S], [STONE_E, SOUTH], [-449, SOUTH], [-449, TERRACE_S], [STAIR_TOP, TERRACE_S], [STAIR_TOP, STAIR_N], [LOGGIA_U, STAIR_N]] },
  { y: FLOOR, tone: "paving", foundation: true, points: [[-449, SOUTH], [STEP_U, SOUTH], [STEP_U, EAST_S], [RANGE_E, EAST_S], [RANGE_E, 259.6], [-444, 259.6], [-444, 261.7], [-449, 261.7]] },
  { y: FLOOR, tone: "paving", foundation: true, points: [[GALLERY_E, NORTH + 0.2], [-427.45, NORTH + 0.2], [-427.45, 238.7], [GALLERY_E, 238.7]] },
];
const ramps: Ramp[] = [
  // Long ramp from beside the stair foot up to the east terrace (gmca-1, OSM ramp way).
  { u: [-481.5, -449], w: [TERRACE_S + 0.3, TERRACE_S + 2.1], y: [STAIR_FOOT_Y, FLOOR], rails: true, tone: "patio" },
  { u: [-427.45, -419], w: [236.9, 238.7], y: [FLOOR, 3.05], rails: true, tone: "patio" },
];
const stairs: Stair[] = [
  // Main stair climbing east between sloped limestone cheek walls from the corner sidewalk to the loggia (gmca-1, Street View S,
  // OSM steps way).
  { u: STAIR_TOP, w: STAIR_W, width: STAIR_WIDTH, flip: true, y0: STAIR_FOOT_Y, rise: FLOOR - STAIR_FOOT_Y, risers: 11, tread: 0.4, rails: true, light: true, slopedCheeks: true, cheekTone: "limestone" },
  // One broad run of low steps from the east terrace down to the plaza (gmca-4), estimate.
  { u: -432, w: 259.6, width: 18, axis: "w", y0: 3.4, rise: FLOOR - 3.4, risers: 5, light: true, bare: true },
];
const fences: Fence[] = [
  // Gallery terrace railing (gmca-5), with the ramp gap at its south end.
  { points: [[-427.6, 236.7], [-427.6, NORTH + 0.3], [GALLERY_E, NORTH + 0.3]], height: 1.07, pitch: 0.14, y: FLOOR, tone: "iron" },
  // Railing on the terrace parapet over the ramp (gmca-1).
  { points: [[STAIR_TOP + 0.2, TERRACE_S + 0.15], [-449.2, TERRACE_S + 0.15]], height: 0.75, pitch: 0.3, y: FLOOR + 0.55, tone: "iron" },
  // Loggia railing between the columns under the west canopy (gmca-1).
  { points: [[LOGGIA_U + 0.15, STAIR_N - 0.1], [LOGGIA_U + 0.15, LOGGIA_N + 0.15], [WEST - 0.1, LOGGIA_N + 0.15]], height: 1.0, pitch: 0.14, y: FLOOR, tone: "iron" },
];

export const STUDENT_LIFE_CENTER: Massing = {
  grid: GRID, baseH: 0, closedEaves: true, volumes, slabs, featureWindows, doors, signs, pavements, ramps, stairs, fences,
};
