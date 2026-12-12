import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

// Memorial Gymnasium (way/544597209), rebuilt from 2026 Google Maps 3D, Jan 2025 Street View
// (25th Ave S, NE corner, SE Hawkins Field approach), Jan 2021 Street View (NW access drive),
// OSM footprint, and 2022 USGS LiDAR CHM. Grid 60.7 (+u = N60.7E toward 25th Ave S, +w = SSE toward Hawkins Field).
// Heights are meters above baseY (-6.356 m).
const GRID = 60.7;

const polyCircle = (cu: number, cw: number, r: number, sides = 14): [number, number][] =>
  Array.from({ length: sides }, (_, i): [number, number] => {
    const a = (2 * Math.PI * i) / sides;
    return [+(cu + r * Math.cos(a)).toFixed(2), +(cw + r * Math.sin(a)).toFixed(2)];
  });

const bbox = (pts: readonly [number, number][]): { u: [number, number]; w: [number, number] } => ({
  u: [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))],
  w: [Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))],
});

const BRICK = "brick_garland_plain";

// Curved NE and SW end outlines matching the OSM footprint arcs.
const NE_DRUM_OUTLINE: [number, number][] = [
  [-513.0, 129.5], [-505.3, 129.5], [-503.3, 139.0], [-502.5, 149.2],
  [-503.5, 163.6], [-504.5, 169.2], [-513.0, 169.2],
];
const SW_DRUM_OUTLINE: [number, number][] = [
  [-610.1, 130.1], [-612.2, 140.7], [-612.7, 150.5], [-611.8, 161.0],
  [-609.3, 171.1], [-602.5, 170.8], [-602.5, 130.0],
];

// NE brick wing outline matching OSM steps along 25th Ave S / Kensington Pl.
const NE_WING_OUTLINE: [number, number][] = [
  [-535.5, 99.5], [-525.3, 99.5], [-525.1, 110.3], [-522.3, 110.3],
  [-521.7, 116.3], [-516.1, 115.1], [-513.5, 121.0], [-513.5, 129.5], [-535.5, 129.5],
];

// Rounded SW white-roofed Hawkins Field pavilion outline (OSM vertices 0..27).
const SW_PAVILION_OUTLINE: [number, number][] = [
  [-614.3, 172.6], [-611.8, 180.0], [-619.6, 182.4], [-616.9, 191.1],
  [-613.3, 195.6], [-608.7, 201.0], [-603.5, 204.8], [-597.0, 207.8],
  [-588.6, 209.5], [-582.8, 208.6], [-582.9, 170.0], [-614.3, 170.0],
];

// Dark-roofed SE basketball practice wing outline (OSM vertices 51..56).
const SE_PRACTICE_OUTLINE: [number, number][] = [
  [-543.0, 169.0], [-511.5, 169.0], [-502.3, 180.2], [-501.3, 199.7],
  [-504.0, 214.5], [-533.0, 214.5], [-543.0, 200.5],
];

// SE street wing along 25th Ave S (OSM vertices 43..51).
const SE_STREET_OUTLINE: [number, number][] = [
  [-535.7, 222.8], [-536.3, 226.8], [-530.1, 229.0], [-530.7, 230.6],
  [-516.9, 235.6], [-511.1, 235.5], [-506.5, 231.3], [-504.0, 214.5], [-533.0, 214.5],
];

const ROTUNDA_DRUM = polyCircle(-600.0, 122.0, 7.2, 12);
const ROTUNDA_CAP = polyCircle(-600.0, 122.0, 7.6, 12);
const SE_SKYLIGHT_DRUM = polyCircle(-521.0, 201.0, 4.2, 14);

// Concrete coping segments along the curved NE and SW arena parapet rims.
const curvedCoping = (pts: readonly [number, number][], yAtU: (u: number) => number, tone: Slab["tone"]): Slab[] => {
  const out: Slab[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [u0, w0] = pts[i]!, [u1, w1] = pts[i + 1]!;
    const cu = (u0 + u1) / 2, cw = (w0 + w1) / 2;
    const len = Math.hypot(u1 - u0, w1 - w0);
    const turn = +(Math.atan2(w1 - w0, u1 - u0) * 180 / Math.PI).toFixed(1);
    const y = +yAtU(cu).toFixed(2);
    out.push({ u: [+(cu - len / 2).toFixed(2), +(cu + len / 2).toFixed(2)], w: [+(cw - 0.35).toFixed(2), +(cw + 0.35).toFixed(2)], y0: y - 0.15, h: 0.45, turn, tone });
  }
  return out;
};

// Five tall recessed vertical window/louver slots on the curved NE brick facade (sv-east-25th.png),
// and three matching vertical slots on the south half of the curved SW facade (gmaps-3d-sw.png).
const NE_SLOTS: readonly { u: number; w: number; turn: number }[] = [
  { u: -504.4, w: 134.5, turn: -16 },
  { u: -503.1, w: 141.8, turn: -9 },
  { u: -502.5, w: 149.2, turn: 0 },
  { u: -503.1, w: 156.8, turn: 8 },
  { u: -504.1, w: 164.2, turn: 12 },
];
const SW_SLOTS: readonly { u: number; w: number; turn: number }[] = [
  { u: -612.6, w: 151.0, turn: -4 },
  { u: -611.9, w: 159.0, turn: -11 },
  { u: -610.3, w: 166.5, turn: -16 },
];

const slotSlabs = (u: number, w: number, turn: number, outSign: 1 | -1, y0: number, h: number): Slab[] => [
  // Outer dark frame / reveal
  { u: [+(u - 0.12).toFixed(2), +(u + 0.24).toFixed(2)], w: [+(w - 0.90).toFixed(2), +(w + 0.90).toFixed(2)], y0, h, turn, tone: "stadiumCharcoal" },
  // Glazed lower portion
  { u: [+(u + outSign * 0.10 - 0.08).toFixed(2), +(u + outSign * 0.10 + 0.16).toFixed(2)], w: [+(w - 0.68).toFixed(2), +(w + 0.68).toFixed(2)], y0: +(y0 + 0.15).toFixed(2), h: +(h * 0.72).toFixed(2), turn, tone: "stadiumGlass" },
  // Upper dark louver panel
  { u: [+(u + outSign * 0.10 - 0.08).toFixed(2), +(u + outSign * 0.10 + 0.16).toFixed(2)], w: [+(w - 0.68).toFixed(2), +(w + 0.68).toFixed(2)], y0: +(y0 + h * 0.72 + 0.20).toFixed(2), h: +(h * 0.28 - 0.35).toFixed(2), turn, tone: "iron" },
  // Concrete sill block
  { u: [+(u - 0.16).toFixed(2), +(u + 0.28).toFixed(2)], w: [+(w - 0.96).toFixed(2), +(w + 0.96).toFixed(2)], y0: +(y0 - 0.22).toFixed(2), h: 0.22, turn, tone: "limestone" },
];

const volumes: Volume[] = [
  // Central arena span with subtle barrel camber across w and standing-seam membrane roof.
  { u: [-580.0, -535.5], w: [130.5, 169.5], eave: 23.8, roof: "flat", facade: BRICK, bands: [], floors: 5, roofColor: "membrane" },
  { u: [-580.0, -535.5], w: [109.5, 130.5], eave: 23.2, slopeW: 0.6, roof: "flat", facade: BRICK, bands: [], floors: 5, roofColor: "membrane" },
  { u: [-580.0, -535.5], w: [169.5, 188.8], eave: 23.8, slopeW: -0.6, roof: "flat", facade: BRICK, bands: [], floors: 5, roofColor: "membrane" },

  // East Main Entrance recessed pale limestone loggia under the curved brick drum.
  { u: [-535.5, -504.8], w: [129.0, 169.5], y0: -0.5, eave: 8.6, roof: "flat", solidWall: "stadiumTan", roofColor: "stadiumCharcoal" },

  // NE sweeping arena wing rising from 23.4 m to 28.6 m with curved 25th Ave S drum above the loggia.
  { u: [-535.5, -523.0], w: [129.5, 169.2], y0: 8.6, eave: 23.4, slopeU: 0.8, roof: "flat", facade: BRICK, bands: [], floors: 4, roofColor: "membrane" },
  { u: [-523.0, -513.0], w: [129.5, 169.2], y0: 8.6, eave: 24.2, slopeU: 1.9, roof: "flat", facade: BRICK, bands: [], floors: 4, roofColor: "membrane" },
  { ...bbox(NE_DRUM_OUTLINE), outline: NE_DRUM_OUTLINE, y0: 8.6, eave: 26.1, slopeU: 2.5, roof: "flat", facade: BRICK, bands: [], floors: 4, roofColor: "membrane" },

  // SW sweeping arena wing rising from 23.4 m to 28.6 m toward FirstBank Stadium.
  { u: [-592.5, -580.0], w: [130.0, 170.5], eave: 24.2, slopeU: -0.8, roof: "flat", facade: BRICK, bands: [], floors: 5, roofColor: "membrane" },
  { u: [-602.5, -592.5], w: [130.0, 170.5], eave: 26.1, slopeU: -1.9, roof: "flat", facade: BRICK, bands: [], floors: 5, roofColor: "membrane" },
  { ...bbox(SW_DRUM_OUTLINE), outline: SW_DRUM_OUTLINE, eave: 28.6, slopeU: -2.5, roof: "flat", facade: BRICK, bands: [], floors: 5, roofColor: "membrane" },

  // North cross-arm (with multi-pane window grid), stepped brick wing, and NE Student Entrance wing.
  { u: [-576.0, -542.4], w: [94.6, 109.5], eave: 18.2, roof: "flat", facade: BRICK, bands: [], floors: 4, coping: true, roofColor: "membrane" },
  { u: [-543.0, -533.0], w: [99.5, 109.5], eave: 14.5, roof: "flat", facade: BRICK, bands: [], floors: 3, coping: true, roofColor: "membrane" },
  { ...bbox(NE_WING_OUTLINE), outline: NE_WING_OUTLINE, eave: 12.1, roof: "flat", facade: BRICK, bands: [], floors: 3, coping: true, roofColor: "membrane" },
  // Glazed clerestory above the NE Student Entrance canopy (sv-ne-corner.png).
  { u: [-513.5, -509.0], w: [115.4, 127.0], y0: 8.25, eave: 11.4, roof: "flat", facade: "stadium_glass", floors: 1, bayWidth: 3.0, roofColor: "stadiumCharcoal" },

  // NW brick wing along Kensington Pl access drive (sv-nw-kensington.png) + cylindrical rotunda.
  { u: [-594.7, -576.0], w: [101.5, 131.0], eave: 12.0, roof: "flat", facade: BRICK, bands: [], floors: 3, coping: true, roofColor: "membrane" },
  { u: [-582.0, -576.0], w: [101.2, 109.5], eave: 14.1, roof: "flat", facade: BRICK, bands: [], floors: 3, coping: true, roofColor: "membrane" },
  { ...bbox(ROTUNDA_DRUM), outline: ROTUNDA_DRUM, y0: -0.5, eave: 4.4, roof: "flat", facade: BRICK, bands: [], floors: 1, roofColor: "membrane" },
  { ...bbox(ROTUNDA_CAP), outline: ROTUNDA_CAP, y0: 4.4, eave: 5.7, roof: "flat", solidWall: "towerConcrete", roofColor: "membrane" },

  // SW rounded white-roofed pavilion overlooking Hawkins Field: brick base, curved curtain wall, overhanging white fascia.
  { ...bbox(SW_PAVILION_OUTLINE), outline: SW_PAVILION_OUTLINE, y0: -0.5, eave: 4.8, roof: "flat", facade: BRICK, bands: [], floors: 1, roofColor: "stadiumCharcoal" },
  { ...bbox(SW_PAVILION_OUTLINE), outline: SW_PAVILION_OUTLINE, y0: 4.8, eave: 10.6, roof: "flat", facade: "stadium_glass", floors: 2, bayWidth: 3.8, roofColor: "stadiumCharcoal" },
  { ...bbox(SW_PAVILION_OUTLINE), outline: SW_PAVILION_OUTLINE, y0: 10.6, eave: 12.1, roof: "flat", solidWall: "stadiumWhite", roofColor: "stadiumWhite" },
  { u: [-592.5, -588.4], w: [173.0, 184.3], y0: 12.1, eave: 14.7, roof: "flat", solidWall: "stadiumWhite", roofColor: "stadiumWhite" },

  // East-South Entrance black-mullioned curtain-wall tower on 25th Ave S (sv-east-25th.png).
  { u: [-512.0, -500.2], w: [169.2, 180.5], y0: -0.5, eave: 20.7, roof: "flat", facade: "stadium_glass", floors: 5, bayWidth: 3.5, roofColor: "stadiumCharcoal" },

  // Main dark-roofed SE basketball practice wing + circular skylight drum + rooftop penthouses.
  { ...bbox(SE_PRACTICE_OUTLINE), outline: SE_PRACTICE_OUTLINE, y0: -0.5, eave: 20.5, roof: "flat", facade: BRICK, bands: [], floors: 5, coping: true, roofColor: "stadiumCharcoal" },
  { u: [-514.5, -506.0], w: [186.0, 197.0], y0: 20.5, eave: 23.7, roof: "flat", solidWall: "stadiumCharcoal", roofColor: "stadiumCharcoal" },
  { ...bbox(SE_SKYLIGHT_DRUM), outline: SE_SKYLIGHT_DRUM, y0: 20.5, eave: 22.0, roof: "flat", solidWall: "stadiumCharcoal", roofColor: "stadiumCharcoal" },
  { u: [-538.0, -520.0], w: [199.0, 211.5], y0: 20.5, eave: 22.0, roof: "flat", solidWall: "stadiumCharcoal", roofColor: "membrane" },

  // SE street wing along 25th Ave S (sv-se-hawkins.png) + glazed connector tower + Hawkins gallery wing.
  { ...bbox(SE_STREET_OUTLINE), outline: SE_STREET_OUTLINE, y0: -0.5, eave: 16.0, roof: "flat", facade: BRICK, bands: [], floors: 4, coping: true, roofColor: "stadiumCharcoal" },
  { u: [-543.0, -533.0], w: [200.0, 215.5], y0: -0.5, eave: 21.0, roof: "flat", facade: "stadium_glass", floors: 5, bayWidth: 3.5, roofColor: "stadiumCharcoal" },
  { u: [-572.2, -542.4], w: [188.8, 202.0], y0: -0.5, eave: 18.0, roof: "flat", facade: BRICK, bands: [], floors: 4, coping: true, roofColor: "gravel" },
];

const featureWindows: FeatureWindow[] = [
  // North cross-arm multi-pane window grid (gmaps-3d-nw.png, sv-ne-corner.png).
  { u: -559.0, w: 94.6, axis: "w", flip: true, y: 10.4, width: 16.0, height: 6.2, columns: 5, profile: "sash", clearGlass: true },
  // NW wing 3 ground-level glass-block window bays (sv-nw-kensington.png).
  { u: -591.2, w: 101.5, axis: "w", flip: true, y: 0.9, width: 4.4, height: 2.1, columns: 4, profile: "sash", clearGlass: true },
  { u: -585.8, w: 101.5, axis: "w", flip: true, y: 0.9, width: 4.4, height: 2.1, columns: 4, profile: "sash", clearGlass: true },
  { u: -580.4, w: 101.5, axis: "w", flip: true, y: 0.9, width: 4.4, height: 2.1, columns: 4, profile: "sash", clearGlass: true },
  // Hawkins Field gallery 5x3 white-framed window grid (sv-se-hawkins.png, gmaps-3d-se.png).
  { u: -557.3, w: 202.0, axis: "w", y: 6.8, width: 16.5, height: 7.6, columns: 5, profile: "sash", clearGlass: true },
];

const arenaSeams: Slab[] = [
  // Standing seams along u on the level central roof span.
  ...[132.5, 136.5, 140.5, 144.5, 149.2, 154.0, 158.5, 163.0, 167.5].map((w): Slab => ({
    u: [-580.0, -535.5], w: [+(w - 0.10).toFixed(2), +(w + 0.10).toFixed(2)], y0: 23.8, h: 0.07, tone: "cobble2",
  })),
  // Small rooftop HVAC boxes on the central arena roof.
  { u: [-554.0, -549.0], w: [139.0, 144.0], y0: 23.8, h: 1.1, tone: "patio" },
  { u: [-532.0, -529.0], w: [152.0, 155.0], y0: 23.6, h: 0.8, tone: "patio" },
];

const slabs: Slab[] = [
  ...arenaSeams,
  // Curved concrete parapet coping along the NE and SW sweeping end faces.
  ...curvedCoping(NE_DRUM_OUTLINE.slice(1, 6), (u) => 28.6 - 0.23 * (-502.5 - u), "towerConcrete"),
  ...curvedCoping(SW_DRUM_OUTLINE.slice(0, 5), (u) => 28.6 - 0.23 * (u - (-612.7)), "towerConcrete"),
  // Five vertical window/louver slots on the curved NE wall and three on the curved SW wall.
  ...NE_SLOTS.flatMap((s) => slotSlabs(s.u, s.w, s.turn, 1, 10.2, 14.5)),
  ...SW_SLOTS.flatMap((s) => slotSlabs(s.u, s.w, s.turn, -1, 11.0, 13.5)),

  // East Main Entrance limestone landing, 4 concrete columns, glazed storefront infill, and brick planter wall.
  { u: [-505.0, -502.4], w: [136.0, 166.0], y0: 3.8, h: 1.5, tone: "patio", foundation: true, facadeGrade: true },
  { u: [-504.95, -504.75], w: [137.0, 164.5], y0: 5.3, h: 3.0, tone: "stadiumGlass" },
  ...[135.0, 144.0, 155.0, 164.0].map((w): Slab => ({
    u: [-504.3, -503.1], w: [+(w - 0.5).toFixed(2), +(w + 0.5).toFixed(2)], y0: 3.8, h: 4.9, tone: "limestone",
  })),
  { u: [-503.5, -499.5], w: [127.0, 136.0], h: 1.0, brick: true, cap: true },
  { u: [-499.5, -498.7], w: [128.0, 131.0], h: 0.48, tone: "patio" },
  { u: [-499.5, -498.7], w: [132.2, 135.2], h: 0.48, tone: "patio" },

  // NE Student Entrance landing, flat concrete canopy, 4 concrete columns, and corner brick retaining walls.
  { u: [-513.5, -508.5], w: [115.0, 127.0], y0: 3.4, h: 1.1, tone: "patio", foundation: true, facadeGrade: true },
  { u: [-513.5, -508.2], w: [114.8, 127.6], y0: 7.7, h: 0.55, tone: "limestone" },
  ...[115.8, 119.5, 123.3, 126.8].map((w): Slab => ({
    u: [-509.2, -508.5], w: [+(w - 0.35).toFixed(2), +(w + 0.35).toFixed(2)], y0: 4.3, h: 3.4, tone: "limestone",
  })),
  { u: [-524.0, -523.4], w: [99.0, 113.0], h: 0.8, brick: true, cap: true },
  { u: [-523.4, -503.0], w: [99.0, 99.6], h: 0.8, brick: true, cap: true },

  // SE dark roof diagonal skylight monitor (gmaps-top-memorial.png).
  { u: [-528.0, -514.0], w: [188.5, 191.5], y0: 20.5, h: 0.9, turn: -40, tone: "stadiumCharcoal" },

  // SE street wing horizontal louver/window band & corner slot (sv-se-hawkins.png), flush to edge (-530.7,230.6)..(-516.9,235.6).
  { u: [-530.1, -517.5], w: [233.08, 233.30], y0: 8.8, h: 1.0, turn: 19.9, tone: "stadiumCharcoal" },
  { u: [-530.1, -517.5], w: [233.08, 233.30], y0: 10.4, h: 1.0, turn: 19.9, tone: "stadiumGlass" },
  { u: [-530.1, -517.5], w: [233.08, 233.30], y0: 12.0, h: 1.0, turn: 19.9, tone: "stadiumCharcoal" },
  { u: [-515.5, -512.5], w: [235.48, 235.72], y0: 7.2, h: 7.4, turn: -1.0, tone: "stadiumGlass" },
  // 25th Ave S side glazing ribbon on the SE wing, flush to edge (-506.5,231.3)..(-504.0,214.5).
  { u: [-505.26, -505.04], w: [216.9, 228.9], y0: 8.8, h: 2.6, turn: 8.5, tone: "stadiumGlass" },

  // SE elevated brick/stone terrace overlooking Hawkins Field and capped parapet walls.
  { u: [-574.0, -535.0], w: [202.0, 214.0], y0: 4.3, h: 0.9, tone: "patio", foundation: true, facadeGrade: true },
  { u: [-574.0, -565.5], w: [214.0, 214.6], y0: 4.3, h: 1.0, tone: "brick" },
  { u: [-574.0, -565.5], w: [213.9, 214.7], y0: 5.3, h: 0.15, tone: "stone" },
  { u: [-558.5, -535.0], w: [214.0, 214.6], y0: 4.3, h: 1.0, tone: "brick" },
  { u: [-558.5, -535.0], w: [213.9, 214.7], y0: 5.3, h: 0.15, tone: "stone" },
];

export const MEMORIAL_MASSING: Massing = {
  grid: GRID,
  baseH: 0,
  volumes,
  featureWindows,
  slabs,
  doors: [
    // East Main Entrance on 25th Ave S (recessed limestone loggia).
    { name: "Memorial Gymnasium", u: -504.8, w: 149.5, axis: "u", y: 5.3, width: 3.6, height: 2.6, storefront: true },
    // NE Student Entrance under concrete canopy.
    { name: "Memorial Gymnasium", u: -513.5, w: 121.0, axis: "u", y: 4.5, width: 2.6, height: 2.5, storefront: true },
    // East-South Glass Tower entrance on 25th Ave S.
    { name: "Memorial Gymnasium", u: -500.2, w: 175.0, axis: "u", y: 4.8, width: 2.4, height: 2.5, storefront: true },
    // SE Hawkins Terrace entrance.
    { name: "Memorial Gymnasium", u: -543.0, w: 208.0, axis: "u", flip: true, y: 5.2, width: 2.2, height: 2.4, storefront: true },
  ],
  stairs: [
    // East Main Entrance two wide flights climbing from 25th Ave S sidewalk to the limestone loggia.
    { u: -502.4, w: 145.5, axis: "u", width: 6.0, y0: 3.85, rise: 1.45, rails: true, bare: true, tone: "patio" },
    { u: -502.4, w: 153.0, axis: "u", width: 6.0, y0: 3.85, rise: 1.45, rails: true, bare: true, tone: "patio" },
    // NE Student Entrance steps.
    { u: -508.5, w: 121.0, axis: "u", width: 6.0, y0: 3.4, rise: 1.1, rails: true, tone: "patio" },
    // SE Hawkins Terrace steps down to Hawkins Plaza.
    { u: -562.0, w: 214.0, axis: "w", width: 5.5, y0: 4.1, rise: 1.1, rails: true, tone: "patio" },
  ],
  pavements: [
    // East 25th Ave S plaza apron connecting main entrance steps & East-South door to sidewalk way/722828021.
    { points: [[-503.0, 134.0], [-496.5, 134.0], [-494.0, 182.0], [-502.5, 182.0]], tone: "promenade" },
    // NE corner plaza wrapping 25th Ave S to Kensington Pl sidewalk.
    { points: [[-526.0, 93.0], [-502.0, 95.0], [-496.5, 134.0], [-514.0, 134.0]], tone: "promenade" },
    // SE Hawkins Plaza & walkway connecting SE terrace steps to Hawkins Plaza (way/133565762) and 25th Ave S (way/1473701316).
    { points: [[-574.0, 214.0], [-534.0, 214.0], [-534.0, 232.0], [-512.0, 238.0], [-514.0, 244.0], [-544.0, 236.0], [-576.0, 224.0]], tone: "promenade" },
  ],
  umbrellas: [
    { u: -567.0, w: 205.5 },
    { u: -559.0, w: 205.5 },
    { u: -551.0, w: 205.5 },
  ],
  umbrellaY: 5.2,
  umbrellaTone: "stadiumCharcoal",
  patioTables: [
    { u: -567.0, w: 205.5, y: 5.2, tone: "patio" },
    { u: -559.0, w: 205.5, y: 5.2, tone: "patio" },
    { u: -551.0, w: 205.5, y: 5.2, tone: "patio" },
  ],
};
