import type { Override, Slab, Volume } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// West End / Midtown restaurant strip along Division St between 20th and 19th Ave S, Nashville.
// References: data/reference/westend-strip (Street View Jan 2025). No Google Earth captures, so volumes and heights come
// from the lidar massing in public/world/lidar-massing.json. Sign bands are plain, no names or logos.
// Each massing uses its own lidar grid bearing, so u and w differ per building. Round 2 follows docs/fit-reports/westend-strip.md.

const post = (u: number, w: number, h: number, tone: Slab["tone"], size = 0.25): Slab => ({ u: [u - size / 2, u + size / 2], w: [w - size / 2, w + size / 2], h, tone });

/** Open rail or mullion row: a top bar plus thin uprights every `step` m along u (along "u") or w (along "w"), at the fixed line `at`. */
function rail(along: "u" | "w", from: number, to: number, at: number, y0: number, h: number, tone: Slab["tone"], step = 1.5, bar = 0.08): Slab[] {
  const span = (a: number, b: number, c0: number, c1: number): Pick<Slab, "u" | "w"> => along === "u" ? { u: [a, b], w: [c0, c1] } : { u: [c0, c1], w: [a, b] };
  const n = Math.max(1, Math.round((to - from) / step));
  const out: Slab[] = [{ ...span(from, to, at - bar / 2, at + bar / 2), y0: y0 + h - bar, h: bar, tone }];
  for (let i = 0; i <= n; i++) { const d = from + ((to - from) * i) / n; out.push({ ...span(d - bar / 2, d + bar / 2, at - bar / 2, at + bar / 2), y0, h: h - bar, tone }); }
  return out;
}

/** Diamond outline drawn with small squares on a wall face at fixed w (for windows on a +-w face). Center u, y; half sizes du, dy. */
function diamond(u: number, y: number, du: number, dy: number, w: number, tone: Slab["tone"], n = 6, s = 0.1): Slab[] {
  const out: Slab[] = [];
  for (let i = 0; i < 4 * n; i++) {
    const t = (i % n) / n, q = Math.floor(i / n), su = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1;
    const a = q % 2 === 0 ? t : 1 - t; // walk the four edges
    out.push({ u: [u + su * du * (1 - a) - s / 2, u + su * du * (1 - a) + s / 2], w: [w - 0.04, w], y0: y + sy * dy * a - s / 2, h: s, tone });
  }
  return out;
}

/** Open stair: thin treads (no risers) climbing from (`from`, y0) to (`to`, y1) along u or w, between across0 and across1.
 * Pair it with a Ramp that has canopyThickness and rails for the sloped stringer and handrails. */
function treads(along: "u" | "w", from: number, to: number, across0: number, across1: number, y0: number, y1: number, tone: Slab["tone"]): Slab[] {
  const n = Math.max(2, Math.round((y1 - y0) / 0.18)), run = (to - from) / n, out: Slab[] = [];
  for (let i = 1; i <= n; i++) {
    const a = from + run * (i - 1), b = from + run * i;
    const span: [number, number] = [Math.min(a, b), Math.max(a, b)];
    out.push({ ...(along === "u" ? { u: span, w: [across0, across1] as [number, number] } : { u: [across0, across1] as [number, number], w: span }), y0: y0 + ((y1 - y0) * i) / n - 0.06, h: 0.06, tone });
  }
  return out;
}

// The Stillery (grid 43.4: u runs NE, w runs SE). The -w face is the 20th Ave side with the raised porch on a board-formed
// concrete wall; the +w face is Division St with a dark enclosed patio, a wood sign band and a glazed upper room.
// Lidar: hip 9.4 + 2.9 over the middle, flats 6.6 to 9.8. The 17.5 m cell at the north corner is a tree and is dropped.
const STILLERY: Override = {
  family: "F9", recipe: "westend-strip-stillery", levels: 2, wall: "brick_warm", parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 43.4, baseH: 0,
    volumes: [
      // Brick end block with the diamond window, roof deck on top (photo sv-stillery-w-h110). Lidar 9.8 includes the deck rail.
      { u: [410.4, 415], w: [214.7, 233.7], eave: 7.2, roof: "flat", coping: true, solidWall: "brick" },
      // Ground and mezzanine under the bar (lidar 6.6).
      { u: [415, 429.3], w: [218.2, 233.7], eave: 6.6, roof: "flat", floors: 2 },
      // Glazed upper room with a low hip roof (lidar eave 9.4, ridge 2.9; span shifted toward the porch from the photos, estimate).
      { u: [415.5, 426], w: [219, 231.5], y0: 6.6, eave: 9.4, roof: "hip", ridge: 2.9, ridgeAlong: "w", solidWall: "garlandGlass", roofColor: "slate" },
      // Brick upper box at the north corner (lidar 9.6).
      { u: [426, 429.3], w: [222, 233.7], y0: 6.6, eave: 9.6, roof: "flat", coping: true },
    ],
    slabs: [
      // End block on 20th Ave: one diamond lattice window (glass with white sill and lintel, sill about 3.8 m) and a dark service door.
      { u: [411.8, 413.6], w: [214.55, 214.7], y0: 3.8, h: 2.4, tone: "glass" },
      { u: [411.6, 413.8], w: [214.5, 214.7], y0: 3.65, h: 0.15, tone: "white" },
      { u: [411.6, 413.8], w: [214.5, 214.7], y0: 6.2, h: 0.2, tone: "white" },
      ...rail("u", 411.8, 413.6, 214.52, 3.8, 2.4, "white", 0.6, 0.05),
      ...diamond(412.7, 5.0, 0.8, 1.1, 214.5, "white", 12, 0.12),
      { u: [410.9, 412.1], w: [214.55, 214.7], h: 2.2, tone: "iron" },
      // 20th Ave porch: planter curb, board-formed concrete wall, wood deck, plank front with one glass panel, dark porch roof on posts.
      { u: [415, 429.3], w: [213.9, 214.7], h: 0.3, tone: "ribConcrete" },
      { u: [415, 429.3], w: [214.7, 215.1], h: 2.4, tone: "paving" },
      { u: [415, 429.3], w: [214.7, 218.2], y0: 2.3, h: 0.1, tone: "door" },
      // Plank front: 0.2 m boards with 0.03 m gaps, a 3 m glass panel near the middle.
      ...[0, 1, 2, 3, 4].flatMap((i): Slab[] => [[415, 420.5], [423.5, 429.3]].map(([a, b]): Slab => ({ u: [a!, b!], w: [214.7, 214.95], y0: 2.4 + i * 0.23, h: 0.2, tone: "door" }))),
      { u: [420.5, 423.5], w: [214.75, 214.85], y0: 2.4, h: 1.1, tone: "glass" },
      { u: [415, 429.3], w: [214.6, 218.2], y0: 5.3, h: 0.25, tone: "iron" },
      ...[416, 420.5, 425, 429].map((u): Slab => ({ ...post(u, 214.85, 2.9, "iron", 0.2), y0: 2.4 })),
      // Division St: dark patio enclosure behind a 1.6 m wood fence, plain wood sign band, mezzanine glass, glass rail at the upper deck edge.
      { u: [415, 429.3], w: [233.7, 233.85], y0: 0.4, h: 3.2, tone: "iron" },
      { u: [415, 426], w: [234.6, 234.75], h: 1.6, tone: "door" },
      { u: [413, 429.3], w: [233.7, 234.2], y0: 3.6, h: 1.1, tone: "woodOrange" },
      { u: [415, 429.3], w: [233.7, 233.85], y0: 4.7, h: 1.9, tone: "towerGlassPale" }, // pale curtains behind the mezzanine glass
      ...rail("u", 415, 429.3, 233.9, 4.7, 1.9, "iron", 1.5, 0.08),
      ...rail("u", 415, 426, 232.7, 6.6, 1.1, "glass", 1.5, 0.06),
      // Upper room mullions every 1.5 m on the long faces and ends.
      ...rail("u", 415.5, 426, 218.95, 6.6, 2.8, "iron", 1.5, 0.08),
      ...rail("u", 415.5, 426, 231.55, 6.6, 2.8, "iron", 1.5, 0.08),
      ...rail("w", 219, 231.5, 415.45, 6.6, 2.8, "iron", 1.5, 0.08),
      // Wood slat rail on the end block roof deck.
      ...rail("u", 410.4, 415, 214.85, 7.2, 1.1, "door", 0.3, 0.06),
      ...rail("w", 214.7, 233.7, 410.55, 7.2, 1.1, "door", 0.3, 0.06),
    ],
    stairs: [{ u: 427.5, w: 233.7, width: 2, axis: "w", rise: 1.0, rails: true, light: true }], // Division St entry, about 6 risers (estimate)
    doors: [{ u: 422, w: 233.7, y: 0, width: 2, height: 2.8, axis: "w", glazed: true, storefront: true }],
  },
};

// Velvet Taco (grid 46: +w faces Division St). White stucco box with a grey coping and a green base band, glass storefront,
// and a yellow and green pergola over the street patio (photo sv-velvettaco-division-h0). Lidar 5.3 to 6.5, roofs hidden by the parapet.
const VT_PATIO_W = 235.5; // pergola front line, estimate from the photo (about 6 m deep)
const VELVET_TACO: Override = {
  family: "F9", recipe: "westend-strip-velvet-taco", levels: 1, parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 46, baseH: 0,
    volumes: [
      { u: [500.5, 514.5], w: [202, 229.7], eave: 5.6, roof: "flat", coping: true, solidWall: "white" },
      { u: [501, 505], w: [207, 213], eave: 6.5, roof: "flat", coping: true, solidWall: "white" },
    ],
    slabs: [
      { u: [500.5, 514.5], w: [229.7, 229.9], h: 0.9, tone: "umbrellaGreen" },
      { u: [502, 513], w: [229.7, 229.85], y0: 0.9, h: 2.6, tone: "glass" },
      ...rail("u", 502, 513, 229.88, 0.9, 2.6, "iron", 1.2, 0.07),
      // Corner entry on the -u side face, with a canopy at 3.2 m.
      { u: [500.35, 500.5], w: [224, 228], h: 2.8, tone: "glass" },
      ...rail("w", 224, 228, 500.33, 0, 2.8, "iron", 1.2, 0.07),
      { u: [499, 500.5], w: [223.5, 228.5], y0: 3.2, h: 0.2, tone: "iron" },
      // Pergola: green posts, pale yellow beams, 0.9 m pale patio wall with an entry gap.
      ...[500, 504, 508, 512, 516].map((u) => post(u, VT_PATIO_W, 3.6, "umbrellaGreen", 0.3)),
      { u: [499.6, 516.4], w: [VT_PATIO_W - 0.2, VT_PATIO_W + 0.2], y0: 3.6, h: 0.35, tone: "pergolaYellow" },
      ...[500, 504, 508, 512, 516].map((u): Slab => ({ u: [u - 0.12, u + 0.12], w: [229.9, VT_PATIO_W + 0.2], y0: 3.75, h: 0.3, tone: "pergolaYellow" })),
      { u: [499.6, 516.4], w: [229.9, VT_PATIO_W + 0.2], h: 0.12, tone: "patio" },
      { u: [499.6, 507], w: [VT_PATIO_W - 0.1, VT_PATIO_W + 0.15], h: 0.9, tone: "stone" },
      { u: [509, 516.4], w: [VT_PATIO_W - 0.1, VT_PATIO_W + 0.15], h: 0.9, tone: "stone" },
      { u: [499.5, 499.75], w: [229.9, VT_PATIO_W], h: 0.9, tone: "stone" },
      { u: [516.25, 516.5], w: [229.9, VT_PATIO_W], h: 0.9, tone: "stone" },
    ],
    doors: [{ u: 508, w: 229.7, y: 0, width: 2, height: 2.7, axis: "w", glazed: true, storefront: true }],
  },
};

// Winners (grid 55.4: -w faces Division St). Tan lap siding front with three bays of big black-framed windows, charcoal side
// returns, a steeple behind the front (photo sv-winners-division-h200). Lidar: front 6.4 flat, rear hip 6.7 + 2.9. The steeple is
// too thin for the lidar fit; its spot and the 16.5 m tip are estimates from the photo.
const WINNERS: Override = {
  family: "F9", recipe: "westend-strip-winners", levels: 2, wall: "siding_grey", parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 55.4, baseH: 0,
    volumes: [
      // Tan front skin (big gridded windows) over a charcoal body, so the side returns stay charcoal. The entry end is recessed 1.2 m.
      { u: [525.3, 535.7], w: [162, 163.2], eave: 6.4, roof: "flat", coping: true, floors: 2, bayWidth: 3.47, facade: "siding_tan_grid" },
      { u: [522, 525.3], w: [162, 163.2], y0: 2.9, eave: 6.4, roof: "flat", coping: true, floors: 1, bayWidth: 3.3, facade: "siding_tan_grid" },
      { u: [522, 535.7], w: [163.2, 172], eave: 6.4, roof: "flat", coping: true, floors: 2 },
      { u: [532.4, 535.7], w: [172, 175.2], eave: 6.4, roof: "flat", coping: true, floors: 2 },
      { u: [520.6, 532.4], w: [172, 191], eave: 6.7, roof: "hip", ridge: 2.9, ridgeAlong: "w", roofColor: "slate", floors: 2 },
      { u: [520.2, 522], w: [170.8, 176], eave: 6.4, roof: "flat", floors: 2 },
      // Steeple: square shaft then a pyramid spire.
      { u: [525, 528], w: [172.5, 175.5], y0: 6.7, eave: 11, roof: "hip", ridge: 5.5, solidWall: "white", roofColor: "slate" },
    ],
    slabs: [
      ...[522.1, 535.6].map((u): Slab => ({ u: [u - 0.1, u + 0.1], w: [161.85, 162], h: 6.4, tone: "paving" })),
      { u: [522, 535.7], w: [161.75, 162], y0: 3.0, h: 0.7, tone: "iron" }, // plain sign band
      { u: [522, 535.7], w: [161.7, 162], y0: 6.2, h: 0.35, tone: "paving" }, // cornice
      // 0.6 m concrete base wall with piers behind the sidewalk rail.
      { u: [525.3, 535.7], w: [160.9, 161.2], h: 0.6, tone: "patio" },
      ...[525.5, 529, 532.4, 535.5].map((u) => post(u, 161.05, 1.0, "patio", 0.4)),
    ],
    groundRails: [[[522, 159.5], [535.7, 159.5]]],
    doors: [{ u: 523.65, w: 163.2, y: 0, width: 1.8, height: 2.6, axis: "w", flip: true, glazed: true, storefront: true }],
  },
};

// Losers (grid 54.7: -w faces Division St). The street front is way/820346890 below; this is the deeper bar behind it.
// Pale tan clapboard, heights are the lidar flats and the 7.3 m gable.
const LOSERS: Override = {
  family: "F9", recipe: "westend-strip-losers", levels: 1, wall: "siding_tan", parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 54.7, baseH: 0,
    volumes: [
      { u: [534, 542.1], w: [168.2, 175.6], eave: 4.2, roof: "flat", floors: 1 },
      { u: [534, 544.2], w: [175.6, 181], eave: 5.5, roof: "flat", coping: true, floors: 1 },
      { u: [534, 546.4], w: [181, 186.1], eave: 5.5, roof: "flat", coping: true, floors: 1 },
      { u: [534, 545.4], w: [186.1, 196.6], eave: 7.3, roof: "gable", ridge: 1.1, ridgeAlong: "w", roofColor: "slate", floors: 2 },
      { u: [534, 540.8], w: [196.6, 209.9], eave: 4.9, roof: "flat", coping: true, floors: 1 },
    ],
    slabs: [
      { u: [534, 542.1], w: [167.95, 168.2], h: 1.2, tone: "patio" }, // concrete base wall
      ...rail("u", 534, 542.1, 168.3, 4.2, 1.05, "iron"),
    ],
  },
};

// Losers street front, way/820346890 (unnamed in OSM; it carries the bar's sign in sv-losers-division-h210). Same grid as Losers.
// Two storeys of tan clapboard: a row of short black-framed windows above the 1.2 m concrete base, big windows upstairs, a black
// balcony rail at mid level over the far half, a plain roof edge, and an open steel stair at the northeast end up to a landing
// on a tan clapboard enclosure with an upper door. Eave 7 m from the OSM height; window count, balcony and stair are photo estimates.
const LF_LANDING = 3.5;
const LOSERS_FRONT: Override = {
  family: "F9", recipe: "westend-strip-losers-front", levels: 2, wall: "siding_tan_black", parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 54.7, baseH: 0,
    volumes: [
      { u: [543.3, 561.3], w: [169.1, 175.6], eave: 7, roof: "flat", coping: true, floors: 2, bayWidth: 4.5, groundFacade: "siding_tan_band" },
      { u: [561.3, 563.8], w: [171.6, 175.6], eave: LF_LANDING, roof: "flat", facade: "siding_tan", floors: 1 }, // stair enclosure, landing on top
    ],
    slabs: [
      { u: [543.3, 561.3], w: [168.85, 169.1], h: 1.2, tone: "patio" }, // concrete base wall
      // Mid-level balcony over the far half of the street face.
      { u: [543.3, 552], w: [167.9, 169.1], y0: LF_LANDING, h: 0.15, tone: "iron" },
      ...rail("u", 543.3, 552, 167.95, LF_LANDING + 0.15, 1.05, "iron", 1.2, 0.06),
      ...rail("w", 167.9, 169.1, 543.35, LF_LANDING + 0.15, 1.05, "iron", 1.2, 0.06),
      ...rail("w", 167.9, 169.1, 551.95, LF_LANDING + 0.15, 1.05, "iron", 1.2, 0.06),
      // Open stair treads from the sidewalk up to the landing, and the landing rail.
      ...treads("w", 166.5, 171.6, 561.5, 562.8, 0.15, LF_LANDING, "iron"),
      ...rail("u", 561.3, 563.8, 175.5, LF_LANDING, 1.05, "iron", 1.2, 0.06),
      ...rail("w", 171.6, 175.6, 563.7, LF_LANDING, 1.05, "iron", 1.2, 0.06),
    ],
    ramps: [{ u: [561.5, 562.8], w: [166.5, 171.6], y: [0.15, LF_LANDING], axis: "w", rails: true, tone: "iron", canopyThickness: 0.12 }], // stringer and handrails
    doors: [{ u: 561.3, w: 173.6, y: LF_LANDING, width: 1.0, height: 2.2, glazed: true, storefront: true }],
  },
};

// The Baked Bear (grid 58.4: -u faces 19th Ave S). Red board siding with a band of windows, a low hip roof, a long flat wing
// on the -w side with deck rails and an open red stair at its 19th Ave end, and a front block with an open roof deck under red
// pergola rafters (photo sv-bakedbear-19th-h90). Lidar 5.4 to 5.6, hip ridge 2.3.
const BB_DECK = 5.4;
const BAKED_BEAR: Override = {
  family: "F9", recipe: "westend-strip-baked-bear", levels: 1, wall: "siding_red", parts: [], confidence: "medium", needsPhoto: false,
  massing: {
    grid: 58.4, baseH: 0,
    volumes: [
      { u: [667, 680.8], w: [84.8, 106], eave: 5.6, roof: "hip", ridge: 2.3, ridgeAlong: "w", roofColor: "slate", floors: 1 },
      { u: [659, 667], w: [92.9, 106.1], eave: BB_DECK, roof: "flat", solidWall: "garlandPanel" }, // vertical red boards, one small window
      { u: [666.9, 679.3], w: [79.1, 84.8], eave: 5.5, roof: "flat", floors: 1 },
    ],
    slabs: [
      // Front block roof deck: open rails and red rafters about 2.8 m above the deck on corner posts.
      ...rail("w", 92.9, 106.1, 659.1, BB_DECK, 1.1, "iron"),
      ...rail("u", 659, 667, 93.0, BB_DECK, 1.1, "iron"),
      ...rail("u", 659, 667, 106.0, BB_DECK, 1.1, "iron"),
      ...[[659.2, 93.1], [659.2, 105.9], [666.8, 93.1], [666.8, 105.9]].map(([u, w]): Slab => ({ ...post(u!, w!, 2.8, "terracotta", 0.2), y0: BB_DECK })),
      ...[93.1, 96.4, 99.7, 103, 105.9].map((w): Slab => ({ u: [659, 667], w: [w - 0.08, w + 0.08], y0: BB_DECK + 2.8, h: 0.2, tone: "terracotta" })),
      { u: [658.85, 659], w: [102.5, 103.5], y0: 1.5, h: 1.0, tone: "glass" },
      // Open red stair facing 19th Ave at the -u end of the wing, up to the wing deck.
      ...treads("u", 661.2, 666.9, 79.4, 80.7, 0.15, 5.5, "terracotta"),
      // Wing deck rails.
      ...rail("u", 666.9, 679.3, 79.2, 5.5, 1.0, "iron"),
      ...rail("w", 79.1, 84.8, 679.2, 5.5, 1.0, "iron"),
    ],
    ramps: [{ u: [661.2, 666.9], w: [79.4, 80.7], y: [0.15, 5.5], rails: true, tone: "terracotta", canopyThickness: 0.12 }], // stringer and handrails
    doors: [{ u: 659, w: 99.5, y: 0, width: 1.8, height: 2.6, flip: true, glazed: true, storefront: true }],
  },
};

// Chuy's (grid 51.9: -w faces Broadway). One storey salmon stucco with wide dark windows, a stepped salmon parapet outlined in blue-green,
// and a covered front patio with a blue fascia, tile base wall and green rail (photo sv-chuys-broadway-h140). The lidar fit was not
// trusted (coverage 0.71), so the blocks follow its main flats (5.2 to 5.7) inside the OSM ring; the rear is an estimate.
// The patio stays inside the OSM ring (its front edge runs w 119.6 to 116.1), so the sidewalk in front is kept.
const CHUY_FRONT = 122.3, CHUY_PATIO = 119.4;
const CHUY_BACK: Volume[] = [
  { u: [603, 624.5], w: [129, 143], eave: 5.7, roof: "flat", coping: true, floors: 1 },
  { u: [605, 621], w: [143, 163], eave: 5.4, roof: "flat", coping: true, floors: 1 },
  { u: [614.5, 621], w: [163, 180], eave: 5.2, roof: "flat", coping: true, floors: 1 },
];
// Stepped salmon parapet on the front wall, 1.4 m over the coping at its top, shifted toward -u (the right end from Broadway).
const CHUY_STEPS: [number, number, number][] = [[605, 617, 5.8], [607, 615, 6.2], [609, 613, 6.6]];
const CHUY_ROOF = 3.6;
const CHUYS: Override = {
  family: "F9", recipe: "westend-strip-chuys", levels: 1, wall: "stucco_salmon", parts: [], confidence: "low", needsPhoto: false,
  massing: {
    grid: 51.9, baseH: 0,
    volumes: [
      { u: [601.5, 624.5], w: [CHUY_FRONT, 129], eave: 5.2, roof: "flat", coping: true, floors: 1, bayWidth: 3.6 },
      ...CHUY_BACK,
    ],
    slabs: [
      ...CHUY_STEPS.flatMap(([u0, u1, top]): Slab[] => [
        { u: [u0, u1], w: [CHUY_FRONT, CHUY_FRONT + 0.35], y0: 5.2, h: top - 5.2, tone: "stuccoSalmon" },
        { u: [u0 - 0.06, u1 + 0.06], w: [CHUY_FRONT - 0.06, CHUY_FRONT + 0.41], y0: top, h: 0.12, tone: "copperGreen" },
      ]),
      { u: [601.5, 621], w: [CHUY_PATIO - 0.15, CHUY_PATIO + 0.05], y0: CHUY_ROOF - 0.2, h: 0.45, tone: "signBlue" }, // blue fascia on the patio roof
      { u: [601.5, 621], w: [CHUY_PATIO, CHUY_FRONT], y0: CHUY_ROOF, h: 0.25, tone: "white" }, // patio roof
      ...[602, 606.5, 611, 615.5, 620.5].map((u) => post(u, CHUY_PATIO + 0.2, CHUY_ROOF, "white")),
      { u: [601.5, 621], w: [CHUY_PATIO, CHUY_PATIO + 0.3], h: 0.9, tone: "terracotta" }, // tile base wall
      { u: [601.5, 621], w: [CHUY_PATIO + 0.05, CHUY_PATIO + 0.25], y0: 0.9, h: 0.8, tone: "umbrellaGreen" }, // green rail panels
    ],
    doors: [{ u: 612, w: CHUY_FRONT, y: 0, width: 2, height: 2.7, axis: "w", flip: true, glazed: true, storefront: true }],
  },
};

export const WESTEND_STRIP: Record<string, Override> = {
  "way/665475241": STILLERY,
  "way/683936772": VELVET_TACO,
  "way/683962459": WINNERS,
  "way/683962460": LOSERS,
  "way/820346890": LOSERS_FRONT,
  "way/683936783": BAKED_BEAR,
  "way/575898137": CHUYS,
};
