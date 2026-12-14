import type { Fence, FeatureWindow, FittedDoor, FittedSign, Massing, Pavement, Ramp, Slab, Stair, Volume } from "./buildingSpecs";

// McGugin Center, OSM way/544597210. References: data/reference/mcgugin-center (Google Earth 3D 10/2025 wins on the current
// state, Street View 2022 to 2025, a 2013 photo of the north ramp). Grid 6.1 degrees like the lidar draft: u runs north (a
// little east), w runs east. Plan from the OSM footprint, zones from the Earth top view laid over it. Heights from the lidar
// draft (public/world/lidar-massing.json): west end 4.8, west range 5.6, NW block 8.5, north hall 8.7 with a rooftop unit
// to 11.5, dark centre block 9.1 to 9.5 with its north tower 11.6, south wing 9.0 and its low south strip 4.9, east block
// 8.6, entrance bay 8.9, east annexes 5.6 to 6.5. Values marked "estimate" are read from the photos.
// The building base is the lowest footprint ground (the north-east corner); the floors and the north walk sit about 0.8 m
// above it, the street on the north side about 2 m below it, and the practice fields on the south-west about 2.4 m above it.
// The V above the entrance and the V on the south roof panel are modelled at the user's request. Banner marks and the
// fascia lettering on the south strip are left out.
const GRID = 6.1;
const FLOOR = 0.8; // ground floor above the building base (terrain inside the footprint)
const WALK = 0.6; // north walk along the facade
const DARK = "stadiumCharcoal" as const;
const BROWN = "mcguginRust" as const; // rust brown membrane roofs (Earth top, SE)
const RAMP_W: [number, number] = [-545, -492], RAMP_Y: [number, number] = [-1.4, WALK]; // north ramp, low end at the west (north-ramp photo, estimate)

const box = (u: [number, number], w: [number, number], eave: number, o: Partial<Volume> = {}): Volume => ({ u, w, eave, roof: "flat", ...o });
type Corner = "sw" | "nw" | "ne" | "se";
/** Box outline with the named corners rounded at radius r, walking sw, nw, ne, se like the other outlines. */
const roundedOutline = ([u0, u1]: [number, number], [w0, w1]: [number, number], r: number, round: Corner[]): [number, number][] => {
  const corners: [Corner, number, number, number, number][] = [["sw", u0, w0, 1, 1], ["nw", u1, w0, -1, 1], ["ne", u1, w1, -1, -1], ["se", u0, w1, 1, -1]];
  return corners.flatMap(([name, u, w, du, dw], k): [number, number][] => {
    if (!round.includes(name)) return [[u, w]];
    const cu = u + du * r, cw = w + dw * r, start = Math.PI + (k * Math.PI) / 2; // angle 0 points +u, a quarter turn points +w
    return Array.from({ length: 5 }, (_, i): [number, number] => {
      const a = start + ((i / 4) * Math.PI) / 2;
      return [cu + r * Math.cos(a), cw + r * Math.sin(a)];
    });
  });
};
const plain = { facade: "brick_mcgugin_plain", floors: 1 } as const;
const punched = (floors: number) => ({ facade: "brick_mcgugin", floors, bayWidth: 4.4 }) as const;

// North hall (the banner wing): blank brick lower storey, one wide four-light window per pilaster bay above (Street View N,
// north-ramp photo). Eight equal bays between w -534.2 and -489.8.
const HALL_W0 = -534.2, HALL_W1 = -489.8, HALL_N = -655.9, HALL_S = -691.5, HALL_EAVE = 8.7, HALL_SPLIT = 4.9; // split estimate
const HALL_BAY = (HALL_W1 - HALL_W0) / 8;

// Dark centre block: outline from the OSM north steps, the south line at the roof colour change (Earth top).
const CORE_S = -689.0;
const CORE: [number, number][] = [
  [CORE_S, HALL_W1], [-672.6, HALL_W1], [-672.6, -486.3], [-665.1, -486.3], [-665.1, -480.1], [-665.1, -464.6], [-664.9, -464.6],
  [-664.9, -459.2], [-672.5, -459.2], [-672.5, -452.6], [CORE_S, -452.6],
];
// North tower of the dark block: three charcoal panel bays between four brick piers, 11.6 m (lidar).
const TOWER_N = -659.1, TOWER_W0 = -480.1, TOWER_W1 = -464.6, TOWER_TOP = 11.6;

// East block and its north front: the brick V block with the name band and the glass curtain bay (Street View NE).
const EAST_W0 = -452.6, EAST_W1 = -425.1, EAST_S = -722.9, EAST_N = -664.9;
const VBLOCK_N = -662.6, GLASS_N = -661.5, SPLIT_W = -440.5; // the V block face and the glass bay face, estimate from the NE photo

const DRUM_R = 3.2;
const drum = (r: number): [number, number][] => Array.from({ length: 16 }, (_, i): [number, number] => [-668 + r * Math.cos((i * Math.PI) / 8), -456 + r * Math.sin((i * Math.PI) / 8)]);

const volumes: Volume[] = [
  // West end: low brick ranges with dark roofs wrapping the white membrane roof on the north and west (Earth top, NW).
  box([-674.5, -664], [-584.5, -576], 4.8, { ...punched(1), roofColor: DARK }),
  box([-688.9, -659.1], [-576, -572.6], 5.2, { ...plain, roofColor: DARK }), // lidar 5.6 over the whole range; Earth NW shows this strip a step under the white roof
  box([-665, HALL_N], [-572.6, -545], 5.2, { ...plain, roofColor: DARK }), // two tall slots only (Street View NW), fitted below
  box([-687, -665], [-572.6, HALL_W0], 5.6, { ...plain, roofColor: "recWhite" }),
  box([-697.2, -687], [-572.6, -546], 5.6, { ...plain, roofColor: "recWhite" }),
  box([-696.6, -687], [-546, HALL_W0], 5.0, { ...plain, roofColor: DARK }), // dark panel bay at the south-east corner (Earth SW), height estimate
  // North-west block beside the hall: brick, dark roof, the west entrance under a canopy (Street View NW).
  box([-667.5, HALL_N], [-545, HALL_W0], 8.5, { ...plain, roofColor: DARK }),
  // North hall: brown membrane roof with a white strip on its north edge (slab below).
  box([HALL_S, HALL_N], [HALL_W0, HALL_W1], HALL_SPLIT, { ...plain, roofColor: BROWN }),
  box([HALL_S, HALL_N], [HALL_W0, HALL_W1], HALL_EAVE, { y0: HALL_SPLIT, facade: "brick_mcgugin_hall", floors: 1, bayWidth: HALL_BAY, roofColor: BROWN }),
  // Two brick stair towers on the hall's south face (OSM), a little over the hall roof, estimate.
  box([-696.5, HALL_S + 0.2], [-532.3, -526.8], 9.2, { ...plain, roofColor: BROWN }),
  box([-696.3, HALL_S + 0.2], [-496.8, -493.6], 9.2, { ...plain, roofColor: BROWN }),
  // Sloped glazed strip along the hall's south roof edge, rising to the north (Earth SW, top), estimate.
  box([-690.2, -686.2], [-529.5, -495.5], 8.75, { y0: HALL_EAVE - 0.2, slopeU: 1.1, solidWall: "stadiumGlass", roofColor: "mcguginOlive" }), // grey olive on Earth top
  // Dark centre block (lidar 9.4), its north tower and the pale penthouse behind it (Earth SE, NW; north-ramp photo).
  { u: [CORE_S, -659.1], w: [HALL_W1, -452.6], outline: CORE, eave: 9.4, roof: "flat", ...plain, roofColor: DARK },
  box([-668.5, TOWER_N], [TOWER_W0, TOWER_W1], TOWER_TOP - 0.6, { solidWall: DARK, roofColor: DARK }), // three parapet boxes above, slabs
  box([-678.3, -668.5], [-479, -465.6], 11.8, { y0: 9.3, solidWall: "white", roofColor: "slate" }), // penthouse, lidar 11.6 at its edge; shows over the tower from the north (north-ramp photo)
  // Round brick stair tower in the court east of the tower with a pale stone band (Street View NE), size estimate.
  { u: [-671.2, -664.8], w: [-459.2, -452.8], outline: drum(DRUM_R), eave: 9.0, roof: "flat", ...plain, roofColor: BROWN },
  { u: [-671.3, -664.7], w: [-459.3, -452.7], outline: drum(DRUM_R + 0.08), y0: 4.2, eave: 4.6, roof: "flat", solidWall: "stone", roofColor: BROWN },
  // South wing behind the dark block (lidar 9.0) and its low south strip (lidar 4.9) with a small raised unit (lidar 6.5).
  box([-714, CORE_S], [-491.5, EAST_W0], 9.0, { ...punched(2), roofColor: BROWN }),
  box([-722.3, -714], [-491.1, -462], 4.9, { ...punched(1), roofColor: BROWN }),
  box([-722.3, -714], [-462, EAST_W0], 4.9, { ...punched(1), roofColor: BROWN }),
  // East block: two storeys of small dark-framed windows on the south and east (Earth SE).
  box([EAST_S, EAST_N], [EAST_W0, EAST_W1], 8.6, { ...punched(2), roofColor: BROWN }),
  // North front: V block (brick, glass ground storey, name band) and the two-storey curtain wall bay (Street View NE).
  box([EAST_N - 0.3, VBLOCK_N], [EAST_W0, SPLIT_W], 8.6, { ...plain, roofColor: BROWN }),
  box([EAST_N - 0.3, GLASS_N], [SPLIT_W, EAST_W1], 8.9, { facade: "glass_mcgugin", floors: 4, bayWidth: 1.6, roofColor: BROWN }),
  // East annexes: low brick plant rooms with dark roofs, and the rounded brick east wing (Earth SE, top).
  box([-714.3, -674.8], [EAST_W1, -419.9], 5.6, { ...plain, roofColor: DARK }),
  box([-714.3, -694.2], [-419.9, -414.5], 5.9, { ...plain, roofColor: DARK }),
  box([-694.2, -678.3], [-419.9, -416.4], 5.6, { ...plain, roofColor: DARK }),
  // Rounded east corners (Earth top, SE), radius estimate.
  { u: [-714.3, -687.5], w: [-414.5, -397.4], outline: roundedOutline([-714.3, -687.5], [-414.5, -397.4], 3, ["ne"]), eave: 6.5, roof: "flat", ...punched(1), roofColor: BROWN },
  { u: [-714.3, -693], w: [-397.4, -394.2], outline: roundedOutline([-714.3, -693], [-397.5, -394.2], 2.5, ["ne", "se"]), eave: 6.2, roof: "flat", ...plain, roofColor: BROWN },
  box([-720, -714.3], [-415.2, -403.5], 5.8, { ...plain, roofColor: DARK }),
];

const unit = (u: [number, number], w: [number, number], y0: number, h: number, tone: Slab["tone"] = "recUnit"): Slab => ({ u, w, y0, h, tone });

/** Pale coping strip round the edge of a flat brick roof (Earth SE shows white edges on the brown roofs), size estimate. */
const coping = ([u0, u1]: [number, number], [w0, w1]: [number, number], y: number, t = 0.35): Slab[] => [
  { u: [u0 - 0.05, u0 + t], w: [w0 - 0.05, w1 + 0.05], y0: y, h: 0.22, tone: "limestone" },
  { u: [u1 - t, u1 + 0.05], w: [w0 - 0.05, w1 + 0.05], y0: y, h: 0.22, tone: "limestone" },
  { u: [u0, u1], w: [w0 - 0.05, w0 + t], y0: y, h: 0.22, tone: "limestone" },
  { u: [u0, u1], w: [w1 - t, w1 + 0.05], y0: y, h: 0.22, tone: "limestone" },
];

/** Lamp post with a pale globe, 4 m. On the walk deck when y is given, else on the ground. */
const lamp = (u: number, w: number, y?: number): Slab[] => ([[0, 0.5, 0.22, "iron"], [0.5, 3.0, 0.07, "iron"], [3.5, 0.5, 0.2, "recLamp"]] as const).map(([y0, h, r, tone]): Slab => ({
  u: [u - r, u + r], w: [w - r, w + r], h, tone, ...(y === undefined ? { onGround: true, rise: y0 } : { y0: y + y0 }),
}));

const slabs: Slab[] = [
  ...coping([EAST_S, EAST_N], [EAST_W0, EAST_W1], 8.6),
  ...coping([-714, CORE_S], [-491.5, EAST_W0], 9.0),
  ...coping([-722.3, -714], [-491.1, EAST_W0], 4.9),
  // Roof colour zones and roof furniture.
  unit([-660.6, HALL_N + 0.05], [HALL_W0 + 0.1, HALL_W1 - 0.1], HALL_EAVE, 0.05, "white"), // white membrane strip on the hall's north edge (Earth top)
  unit([-684.6, -677.4], [-507.6, -497.8], HALL_EAVE, 2.8), // hall rooftop unit in a railed well (lidar 11.5)
  unit([-680.5, -675.5], [-528.6, -521.4], HALL_EAVE, 1.4), // second hall unit (Earth top), estimate
  unit([-667.5, -665.8], [-523, -521.4], HALL_EAVE, 0.5, "white"), // small skylight
  unit([-681, -677], [-472, -467], 9.4, 0.9), // units on the dark block (Earth SE), estimate
  unit([-712, -707], [-479.5, -476], 4.9, 1.6), // raised unit on the low south strip (lidar 6.5)
  unit([-702, -699], [-474, -471], 9.0, 0.6),
  unit([-688, -685.5], [-444, -441.5], 8.6, 0.5), unit([-700, -698], [-436, -434], 8.6, 0.4), unit([-676, -674], [-438, -436], 8.6, 0.4), // vents, east block
  unit([-683, -677], [-424.5, -420.5], 5.6, 1.4), unit([-700, -696], [-419, -415.2], 5.9, 1.2, "white"), unit([-711, -706], [-424.5, -420.8], 5.6, 1.0), // east plant
  // Dark fascia bands on the low west ranges (Street View W, NW) and the dark south panel of the white roof range (Earth SW).
  { u: [-697.5, -697.1], w: [-572.6, -546], y0: 1.5, h: 4.15, tone: DARK },
  { u: [-674.6, -664], w: [-584.8, -584.4], y0: 4.0, h: 0.85, tone: DARK },
  { u: [-688.9, -674.5], w: [-576.3, -575.9], y0: 4.4, h: 0.85, tone: DARK },
  { u: [-655.8, -655.4], w: [-572.6, -545], y0: 4.4, h: 0.85, tone: DARK },
  // NW block: canopy over its entrance and a dark frame round the recess (Street View NW), estimate.
  { u: [-655.9, -653.9], w: [-542.2, -536.6], y0: FLOOR + 2.9, h: 0.25, tone: DARK },
  { u: [-656.0, -655.8], w: [-542.4, -536.4], y0: FLOOR, h: 3.2, tone: DARK },
  // North hall: brick pilasters at the bay lines and a soldier course at the split (Street View N, north-ramp photo).
  ...Array.from({ length: 9 }, (_, i): Slab => ({ u: [HALL_N, HALL_N + 0.3], w: [HALL_W0 + i * HALL_BAY - 0.35, HALL_W0 + i * HALL_BAY + 0.35], y0: 0, h: HALL_EAVE - 0.1, facade: "brick_mcgugin_plain" })),
  { u: [HALL_N, HALL_N + 0.12], w: [HALL_W0, HALL_W1], y0: HALL_SPLIT - 0.3, h: 0.3, tone: "brick" },
  { u: [HALL_N, HALL_N + 0.15], w: [HALL_W0 - 0.1, HALL_W1 + 0.1], y0: HALL_EAVE - 0.3, h: 0.35, tone: DARK }, // dark metal coping
  // Black panel round the east-end door of the hall (north-ramp photo; Street View 2022 shows a banner over it).
  { u: [HALL_N, HALL_N + 0.1], w: [HALL_W1 - 4.6, HALL_W1 - 0.8], y0: WALK, h: 5.0, tone: DARK },
  // Dark tower: brick piers proud of the charcoal panels, stopping under the top (north-ramp photo).
  ...[TOWER_W0 + 0.7, -474.9, -469.8, TOWER_W1 - 0.7].map((w): Slab => ({ u: [TOWER_N, TOWER_N + 0.6], w: [w - 0.75, w + 0.75], y0: 0, h: 10.2, facade: "brick_mcgugin_plain" })),
  ...[TOWER_W0 + 0.7, -474.9, -469.8, TOWER_W1 - 0.7].map((w): Slab => ({ u: [TOWER_N - 0.05, TOWER_N + 0.7], w: [w - 0.85, w + 0.85], y0: 10.2, h: 0.2, tone: "limestone" })),
  // Three separate dark parapet boxes with notches over the inner piers, no pale cap (north-ramp photo, Street View N).
  ...([[TOWER_W0, -475.3], [-474.5, -470.2], [-469.4, TOWER_W1]] as const).map(([w0, w1]): Slab => ({ u: [-668.5, TOWER_N], w: [w0, w1], y0: TOWER_TOP - 0.6, h: 0.6, tone: DARK })),
  // Link between the tower and the hall: blank brick with a dark recessed panel each side, the west one the ramp door recess (Street View N).
  { u: [-665.1, -665.07], w: [-482.1, -480.1], y0: 0, h: 9.1, tone: DARK },
  { u: [-672.6, -672.57], w: [-489.7, -486.4], y0: 0, h: 9.1, tone: DARK },
  // Pale stone band across the court wall beside the round stair (Street View NE).
  { u: [-664.9, -664.7], w: [-464.6, -459.2], y0: 4.2, h: 0.4, tone: "limestone" },
  // V block: stone name band over the glass ground storey and stone coping; the curtain bay's stone head (Street View NE).
  { u: [VBLOCK_N, VBLOCK_N + 0.3], w: [EAST_W0 - 0.1, SPLIT_W], y0: FLOOR + 3.35, h: 0.95, tone: "limestone" },
  { u: [VBLOCK_N, VBLOCK_N + 0.3], w: [EAST_W0 - 0.1, SPLIT_W], y0: 7.75, h: 0.85, tone: "limestone" },
  { u: [GLASS_N, GLASS_N + 0.3], w: [SPLIT_W, EAST_W1 + 0.1], y0: 7.9, h: 1.0, tone: "limestone" },
  { u: [EAST_N - 0.3, GLASS_N + 0.3], w: [EAST_W1, EAST_W1 + 0.3], y0: 7.9, h: 1.0, tone: "limestone" },
  // Dark retaining wall on the building side of the north ramp, holding the upper lawn at walk level (north-ramp photo, Street View N).
  { u: [-654.2, -653.8], w: [RAMP_W[0], RAMP_W[1]], y0: -2.5, h: WALK + 0.15 + 2.5, tone: DARK },
  // Site furniture: lamp posts at the steps and by the ramp, the blue phone post and two bins (Street View NE, north-ramp photo).
  ...lamp(-652.6, -451.6, WALK), ...lamp(-652.6, -447.4, WALK), ...lamp(-651, -520),
  { u: [-651.68, -651.32], w: [-453.68, -453.32], onGround: true, rise: 0, h: 2.7, tone: "signBlue" },
  { u: [-660.8, -660.2], w: [-443.3, -442.7], y0: WALK, h: 1.1, tone: "recPole" },
  { u: [-660.8, -660.2], w: [-436.3, -435.7], y0: WALK, h: 1.1, tone: "helipad" },
  // White V painted on the dark roof panel by the practice field, reading upright from the south (Earth top, SW):
  // two splayed arms with a serif across the top of each.
  ...([-1, 1] as const).flatMap((side): Slab[] => [
    { u: [-693.5, -690.1], w: [-540 + side * 0.85, -539 + side * 0.85], y0: 5.0, h: 0.06, turn: side * 22, tone: "white" },
    { u: [-690.4, -689.9], w: [-540.3 + side * 1.5, -538.7 + side * 1.5], y0: 5.0, h: 0.07, tone: "white" },
  ]),
  // Black screen fence along Natchez Trace with one gate gap (Street View W, Feb 2025), in short runs that follow the ground.
  ...([[-697, -673.5], [-670.5, -655]] as const).flatMap(([a, b]) => {
    const n = Math.ceil((b - a) / 6);
    return Array.from({ length: n }, (_, i): Slab => ({ u: [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n], w: [-587.2, -587.0], onGround: true, h: 2.5, tone: "iron" }));
  }),
];

// Glazing the wall tiles cannot draw.
const north = { axis: "u" as const, trimTone: "iron" as const, glassTone: "stadiumGlass" as const };
const featureWindows: FeatureWindow[] = [
  // V block glass ground storey either side of the doors, and the narrow lights flanking the V (Street View NE).
  { ...north, u: VBLOCK_N, w: -450.2, y: FLOOR, width: 4.4, height: 3.3, columns: 3 },
  { ...north, u: VBLOCK_N, w: -442.6, y: FLOOR, width: 3.6, height: 3.3, columns: 2 },
  { ...north, u: VBLOCK_N, w: -451.3, y: 5.3, width: 0.9, height: 2.2 },
  { ...north, u: VBLOCK_N, w: -441.8, y: 5.3, width: 0.9, height: 2.2 },
  // A narrow window high in each charcoal bay of the tower (north-ramp photo).
  ...[-477.5, -472.35, -467.2].map((w): FeatureWindow => ({ ...north, u: TOWER_N, w, y: 7.6, width: 1.1, height: 1.9 })),
  // A small upper window in each dark recess beside the tower (Street View N), a window over the NW canopy (Street View NW).
  { ...north, u: -665.1, w: -481.1, y: 5.0, width: 1.2, height: 1.8 },
  { ...north, u: -672.6, w: -488.0, y: 5.0, width: 1.2, height: 1.8 },
  // Two tall narrow slots in the plain brick west of the NW block (Street View NW, backlit, positions estimate).
  { ...north, u: HALL_N, w: -566, y: 0.8, width: 1.1, height: 3.4 },
  { ...north, u: HALL_N, w: -558, y: 0.8, width: 1.1, height: 3.4 },
  // Upper window on the court wall beside the round stair (Street View NE).
  { ...north, u: -664.9, w: -462.0, y: 5.2, width: 1.0, height: 1.6 },
  { ...north, u: HALL_N, w: -539.4, y: 5.0, width: 1.1, height: 2.2 },
];

const doors: FittedDoor[] = [
  { name: "main", u: VBLOCK_N, w: -446.4, y: FLOOR, width: 2.8, height: 3.0, storefront: true }, // under the name band (Street View NE)
  { name: "north-ramp", u: -672.6, w: -488.0, y: FLOOR, width: 2.0, height: 2.6, glazed: true }, // in the recess beside the hall (north-ramp photo)
  { name: "hall-east", u: HALL_N, w: HALL_W1 - 2.7, y: WALK, width: 2.0, height: 2.6, glazed: true }, // in the black panel (north-ramp photo)
  { name: "north-west", u: HALL_N, w: -539.4, y: WALK, width: 2.2, height: 2.6, glazed: true }, // under the canopy (Street View NW)
  { name: "south-field", u: -697.2, w: -553, y: 2.4, width: 2.0, height: 2.5, flip: true, painted: true }, // field side, inferred from the paving (Earth SW)
  { name: "east-wing", u: -702, w: -394.2, axis: "w", y: FLOOR, width: 1.8, height: 2.4, painted: true }, // inferred, no photo of this face
];

const signs: FittedSign[] = [
  // Cream V with a navy outline between the two narrow lights, above the name band (Street View NE).
  { u: VBLOCK_N + 0.08, w: -446.5, y0: 5.35, width: 2.9, height: 2.1, text: "", motif: "vee", bg: "transparent", fg: "#dccb93", border: "#1d2433" },
  { u: VBLOCK_N + 0.32, w: (EAST_W0 + SPLIT_W) / 2, y0: FLOOR + 3.5, width: 9.4, height: 0.62, text: "McGUGIN CENTER", bg: "#d9d1bf", fg: "#1d2433" },
  // Vertical banners on the hall's lower storey, counted from the east: pairs in bays 4 and 5, one in bay 6, none in 2 and 3
  // (Street View N). Generic text, no marks.
  ...([[3, -0.7], [3, 0.7], [4, -0.7], [4, 0.7], [5, 0]] as const).map(([bay, d], i): FittedSign => ({
    u: HALL_N + 0.35, w: HALL_W1 - (bay + 0.5) * HALL_BAY + d, y0: 1.6, width: 1.2, height: 3.0, text: "CHAMPS", subtitle: String(2007 + i * 3), layout: "stacked", bg: "#1b1b1d", fg: "#c9a64a",
  })),
];

// North approach (Street View N, NE, north-ramp photo): a paved walk along the facade at the top of the lawn, a black picket
// fence on its lawn edge, steps with rails down to the street sidewalk at the entrance and a railed ramp down to the west.
const pavements: Pavement[] = [
  // The walk stops at the ramp head; along the hall the upper lawn runs from the facade to the ramp wall (north-ramp photo).
  // Lawn coloured skirts so the raised decks read as the grass bank, not a grey curb.
  { y: WALK, tone: "paving", foundation: true, skirt: "lawn", points: [[-652.4, RAMP_W[1]], [-652.4, -424.5], [-664, -424.5], [-664, RAMP_W[1]]] },
  { y: WALK, tone: "lawn", foundation: true, skirt: "lawn", points: [[-654.2, RAMP_W[0]], [-654.2, RAMP_W[1]], [-664, RAMP_W[1]], [-664, RAMP_W[0]]] },
  { y: WALK, tone: "paving", foundation: true, skirt: "lawn", points: [[-664, -489.8], [-664, -486.3], [-672.6, -486.3], [-672.6, -489.8]] }, // recess before the ramp door
  // Field side (Earth top, SW): paving along the south of the west ranges, a path down the hall's south yard and along the south wing.
  { tone: "paving", points: [[-697, -584], [-697, -497], [-722.5, -497], [-722.5, -415], [-727, -415], [-727, -501], [-702.5, -501], [-702.5, -584]] },
  // North-east forecourt by the east annexes, following the ground (Earth NE), estimate.
  { tone: "paving", points: [[-652.4, -424.5], [-652.4, -414], [-674.5, -414], [-674.5, -424.5]] },
];
const ramps: Ramp[] = [{ u: [-653.8, -652.0], w: RAMP_W, axis: "w", y: RAMP_Y, rails: true, tone: "patio" }];
const stairs: Stair[] = [{ u: -652.3, w: -449.5, width: 2.4, y0: -1.5, rise: WALK + 1.5, rails: true, light: true, bare: true }]; // foot on the slope above the sidewalk, estimate
const fences: Fence[] = [
  { points: [[-652.5, -491.5], [-652.5, -451]], height: 1.0, pitch: 0.16, y: WALK, tone: "iron" },
  { points: [[-652.5, -448], [-652.5, -425]], height: 1.0, pitch: 0.16, y: WALK, tone: "iron" },
  { points: [[-654.35, RAMP_W[0]], [-654.35, RAMP_W[1]]], height: 1.0, pitch: 0.16, y: WALK + 0.15, tone: "iron" }, // on the ramp wall (north-ramp photo)
  // Black perimeter fence round the practice fields, south and east (Earth top, SE); gate gap position estimate.
  { points: [[-727.2, -497], [-727.2, -472]], height: 1.8, pitch: 0.14, tone: "iron" },
  { points: [[-727.2, -469], [-727.2, -415]], height: 1.8, pitch: 0.14, tone: "iron" },
  { points: [[-720, -393], [-690, -393]], height: 1.8, pitch: 0.14, tone: "iron" },
  // Railing round the hall's rooftop unit well (Earth top).
  { points: [[-685.2, -508.2], [-676.8, -508.2], [-676.8, -497.2], [-685.2, -497.2], [-685.2, -508.2]], height: 1.1, pitch: 0.2, y: HALL_EAVE, tone: "iron" },
];

export const MCGUGIN_CENTER: Massing = {
  grid: GRID, baseH: 0, closedEaves: true, volumes, slabs, featureWindows, doors, signs, pavements, ramps, stairs, fences,
};
