import type { Massing, Slab, Volume } from "./buildingSpecs";
import {
  arcPicketRail, faceBox, garageBox, grade, ironGrille, layeredWall, picketRail, roofLights, roofStripesAcross,
  type ArcFace, type GarageRun, type Span, type WallLayer, type WallOpening,
} from "./garageKit";

// Unnamed brick parking garage, OpenStreetMap way/823263997 (no OSM name, registered by id in shared/offcampus/garages.ts),
// on the 7.8 degree lidar grid (u about north, w about east). Slug garage-823263997.
// Footprint from OSM: south face u -853.36, north face u -809.76 (1.3 m short of the stone retaining wall way/823263996,
// which is not modelled here), west face w 727.24, east face (the alley) w 751.51; at the south-east the face steps in to
// w 746.62 with the south-east stair tower standing out to w 749.94.
// References: data/reference/garage-823263997 (Earth 2026-12-16, imagery 2025; Street View sv-se and sv-e, 2025-01).
// No plans: bay counts, opening sizes and the roof ramp are estimates read from the photos.
//
// Levels: the 2025 Street View photos show a tall ground storey closed by iron grilles, one open parking level and the
// roof deck (three parking levels counting the roof). Heights: lidar sets the parapet (10.3 m above the base) and the
// two stair towers (13.8 and 13.7 m with their hip caps); the ground storey head, the deck line and the window sills
// are photo estimates scaled against that parapet.
// The ground falls about 2.7 m from the south to the north end of the alley and 4.8 m from the south-west corner to the
// north face (baked terrain), so the base sits at the north-east corner and the ground storey openings shorten to the south.

const S = -853.36;
const N = -809.76;
const W = 727.24;
const E = 751.51;
const ES = 746.62; // east face of the short stretch south of the south-east tower

const DECK1 = 5.5; // level 2 floor (estimate: a short tan band over the grille heads in sv-e)
const ROOF = 9.3; // roof deck (estimate: one parapet height under the lidar top)
const TOP = 10.3; // parapet top (lidar)
const HEAD = 5.0; // ground storey opening head (sv-e: the grilles are about as tall as the wide bay is wide, from the camera pitch)
const UP_SILL = 5.9; // level 2 opening sill, a low upstand over the deck with a picket rail on it (sv-se)
const UP_HEAD = 8.6; // level 2 opening head under the roof spandrel (sv-se, sv-e)
const RED_TOP = 2.9; // red brick base up to the limestone cap (sv-e, sv-se)
const CAP_TOP = 3.2; // chunky cap course, about 0.3 m (sv-e)

// Ground above the base along each face (baked terrain samples).
const eastGrade = grade([[-853, 2.73], [-848, 2.52], [-843, 2.3], [-838, 2.08], [-833, 1.73], [-828, 1.32], [-823, 0.85], [-818, 0.32], [-814, 0], [-810, -0.1]]);
const westGrade = grade([[-853, 4.84], [-843, 4.72], [-833, 3.67], [-823, 2.59], [-813, 1.23], [-810, 0.48]]);
const southGrade = grade([[728, 4.75], [733, 4.37], [738, 3.94], [743, 3.53], [747, 3.21]]);

// Wall materials, bottom up: red brick base, limestone cap course (proud), tan brick to the coping, limestone coping.
const LAYERS: WallLayer[] = [
  { bottom: 0, top: RED_TOP, tone: "brick", facade: "brick_blair_plain" },
  { bottom: RED_TOP, top: CAP_TOP, tone: "limestone", proud: 0.1 },
  { bottom: CAP_TOP, top: TOP - 0.15, tone: "stadiumTan", facade: "brick_garage_tan" },
  { bottom: TOP - 0.15, top: TOP, tone: "limestone", proud: 0.05 },
];
// Earth se, ne and sw: south of the tall bays the ground storey is a white painted band (no red base or cap there),
// with the tan brick above it. Street View does not reach that stretch, so the band height is an estimate.
const WHITE_LAYERS: WallLayer[] = [
  { bottom: 0, top: HEAD + 0.2, tone: "white", facade: "brick_garage_paint" },
  { bottom: HEAD + 0.2, top: TOP - 0.15, tone: "stadiumTan", facade: "brick_garage_tan" },
  { bottom: TOP - 0.15, top: TOP, tone: "limestone", proud: 0.05 },
];
const CREAM_TOP = HEAD; // narrow piers are cream brick from the cap to the grille heads (sv-e middle pier, sv-se corner pier)

// Towers (lidar volumes): the north-east stair tower in the corner by the retaining wall, the south-east one out from
// the stepped east face. Tan brick with narrow windows, a red base and a grey hip cap (Earth se and ne).
const NE_TOWER = { u: [-814.2, N] as Span, w: [747.0, E] as Span };
const SE_TOWER = { u: [-851.35, -847.62] as Span, w: [745.6, 749.94] as Span };
const TOWER_EAVE = 12.6; // hip cap rises 1.2 m to the lidar 13.8

const run = (axis: "u" | "w", face: number, outer: -1 | 1, along: Span): GarageRun => ({ axis, face, outer, along, knee: () => 0, bays: 1 });
const SPLIT = -826.0; // where the white band stops and the red base tall bays start on the east face (Earth ne, se)
const eastS = run("w", E, 1, [-847.62, SPLIT]);
const eastN = run("w", E, 1, [SPLIT, NE_TOWER.u[0]]);
const north = run("u", N, 1, [W, NE_TOWER.w[0]]);
const west = run("w", W, -1, [S, N]);
const south = run("u", S, -1, [W, ES]);
const eastStub = run("w", ES, 1, [S, SE_TOWER.u[0]]);
const notch = run("u", SE_TOWER.u[1], -1, [SE_TOWER.w[1], E]);

/** Evenly spaced openings `width` wide between `from` and `to`, `count` of them. */
function evenly(from: number, to: number, count: number, width: number): Span[] {
  const pitch = (to - from) / count;
  return Array.from({ length: count }, (_, i): Span => {
    const mid = from + pitch * (i + 0.5);
    return [mid - width / 2, mid + width / 2];
  });
}

/** Short ground openings where the ground is high (south part of the east face, west and south faces): grille closed. */
function lowOpenings(spans: Span[], ground: (at: number) => number): WallOpening[] {
  return spans.map((span) => ({ span, sill: Math.max(0, ground((span[0] + span[1]) / 2) + 0.4), head: HEAD })).filter((o) => o.head - o.sill > 0.9);
}

interface FaceOpenings { ground: WallOpening[]; upper: WallOpening[]; balcony?: WallOpening }

// East face (sv-e, sv-se, Earth se and ne). South of the tall bays: a row of narrow grille openings, eleven of them
// (Earth se and ne count about a dozen), under four wide open bays. North end: two tall grille bays, the wide one under an
// open bay and the narrow one under the bowed balcony bay with a curved steel rail.
const BAY_A: Span = [-824.8, -820.2];
const BAY_B: Span = [-818.6, -815.6];
const eastFace: FaceOpenings = {
  ground: [...lowOpenings(evenly(-847.0, -826.6, 11, 1.15), eastGrade), { span: BAY_A, sill: 0, head: HEAD }, { span: BAY_B, sill: 0, head: HEAD }],
  upper: [...evenly(-847.2, -826.4, 4, 4.4).map((span) => ({ span, sill: UP_SILL, head: UP_HEAD })), { span: [-824.6, -820.4], sill: UP_SILL, head: UP_HEAD }],
  balcony: { span: [-818.3, -815.9], sill: UP_SILL, head: UP_HEAD },
};
// North face (Earth ne and nw): four tall grille bays between tan piers, open bays over them.
const northSpans = evenly(W, NE_TOWER.w[0], 4, 3.6);
const northFace: FaceOpenings = {
  ground: northSpans.map((span) => ({ span, sill: 0, head: HEAD })),
  upper: northSpans.map((span) => ({ span, sill: UP_SILL, head: UP_HEAD })),
};
// West face (hidden behind the houses on 21st Ave S in every photo; estimate, same rhythm as the east face).
const westFace: FaceOpenings = {
  ground: lowOpenings(evenly(S + 1, N - 1, 22, 1.15), westGrade),
  upper: evenly(S + 0.6, N - 0.6, 8, 4.4).map((span) => ({ span, sill: UP_SILL, head: UP_HEAD })),
};
// South face (Earth sw, partly behind trees): four open bays; the ground storey is mostly below the grade here.
const southFace: FaceOpenings = {
  ground: lowOpenings(evenly(W + 0.6, ES - 0.6, 10, 1.15), southGrade),
  upper: evenly(W + 0.3, ES - 0.3, 4, 3.9).map((span) => ({ span, sill: UP_SILL, head: UP_HEAD })),
};

/** One face: the layered wall, grilles in the ground openings, picket rails in the open bays, cream on narrow piers. */
function face(r: GarageRun, f: FaceOpenings, layers: WallLayer[] = LAYERS): Slab[] {
  const inRun = (o: WallOpening) => o.span[0] >= r.along[0] - 0.01 && o.span[1] <= r.along[1] + 0.01;
  f = { ground: f.ground.filter(inRun), upper: f.upper.filter(inRun), balcony: f.balcony && inRun(f.balcony) ? f.balcony : undefined };
  const all = [...f.ground, ...f.upper, ...(f.balcony ? [f.balcony] : [])];
  const out = layeredWall(r, layers, all);
  for (const o of f.ground) out.push(...ironGrille(r, o.span, o.sill, o.head, 0.3, 5));
  for (const o of f.upper) out.push(...picketRail(r, o.span, o.sill, 1.1));
  // Cream brick on the narrow piers between neighbouring ground openings that rise above the cap.
  const tall = layers !== LAYERS ? [] : [...f.ground].filter((o) => o.sill < RED_TOP).sort((a, b) => a.span[0] - b.span[0]);
  for (let i = 1; i < tall.length; i++) {
    const gap: Span = [tall[i - 1]!.span[1], tall[i]!.span[0]];
    if (gap[1] - gap[0] > 0.3 && gap[1] - gap[0] < 2.0) out.push({ ...faceBox(r, gap, 0, 0.02, CAP_TOP, CREAM_TOP, "stadiumTan"), facade: "brick_ingram_buff" });
  }
  return out;
}

// The bowed balcony over the narrow bay (sv-e, sv-se): a slab lip bowing about 0.6 m out of the face with a curved
// picket rail on it. Bow depth is an estimate.
function balcony(): Slab[] {
  const [a, b] = eastFace.balcony!.span, out: Slab[] = [];
  const pts: [number, number][] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    pts.push([a + (b - a) * t, E + 0.6 * Math.sin(Math.PI * t)]);
  }
  const bow: ArcFace = { points: pts, inside: [(a + b) / 2, E - 3] };
  out.push(garageBox([a, b], [E - 0.3, E + 0.45], UP_SILL - 0.25, UP_SILL, "limestone"));
  out.push(...arcPicketRail(bow, UP_SILL, 1.1, 0.13));
  return out;
}

/** Tan brick tower volume with a red base, limestone cap course, eave band and narrow windows on the given faces. */
function tower(box: { u: Span; w: Span }): Volume {
  return { u: box.u, w: box.w, eave: TOWER_EAVE, roof: "hip", ridge: 1.2, roofColor: "slate", facade: "brick_garage_tan", blankFacade: "brick_garage_tan", floors: 4 };
}
function towerDress(box: { u: Span; w: Span }, windows: { run: GarageRun; at: number }[], door?: { run: GarageRun; at: number }): Slab[] {
  const out: Slab[] = [];
  const grow = 0.06;
  out.push({ ...garageBox([box.u[0] - grow, box.u[1] + grow], [box.w[0] - grow, box.w[1] + grow], 0, RED_TOP, "brick"), facade: "brick_blair_plain", foundation: true });
  out.push(garageBox([box.u[0] - 0.12, box.u[1] + 0.12], [box.w[0] - 0.12, box.w[1] + 0.12], RED_TOP, CAP_TOP, "limestone"));
  out.push(garageBox([box.u[0] - 0.1, box.u[1] + 0.1], [box.w[0] - 0.1, box.w[1] + 0.1], TOWER_EAVE - 0.35, TOWER_EAVE, "limestone")); // eave band
  for (const { run: r, at } of windows) {
    // Narrow windows (sv-se, sv-e): about 0.6 by 1.3 m, one per stair landing, a stone sill under each.
    for (const [sill, h] of [[3.7, 1.3], [6.4, 1.3], [9.1, 1.3], [11.2, 0.8]] as [number, number][]) {
      out.push(faceBox(r, [at - 0.3, at + 0.3], -0.04, 0.03, sill, sill + h, "olinGlass"));
      out.push(faceBox(r, [at - 0.38, at + 0.38], 0, 0.08, sill - 0.08, sill, "limestone"));
    }
  }
  if (door) {
    out.push(faceBox(door.run, [door.at - 0.5, door.at + 0.5], -0.04, 0.03, Math.max(0, eastGrade(door.at)), 2.3, "slate"));
    // Red-brown canopy over the stair door (sv-e, sv-se), about 1.4 m deep.
    out.push(faceBox(door.run, [door.at - 1.1, door.at + 1.1], 0, 1.4, 2.65, 2.95, "terracotta"));
  }
  return out;
}
const neEast = run("w", E, 1, NE_TOWER.u);
const neNorth = run("u", N, 1, NE_TOWER.w);
const seEast = run("w", SE_TOWER.w[1], 1, SE_TOWER.u);
const seSouth = run("u", SE_TOWER.u[0], -1, SE_TOWER.w);

// Roof. Earth top and sw: a lane along the west side behind a low wall, sloping gently down to a dark well (a stair or
// ramp opening) about two thirds of the way south; south of the well the lane is back at roof level behind a curb.
// The slope, the well and the wall heights are estimates.
const RAMP = { u: [-834.0, -815.0] as Span, w: [W + 0.3, 733.2] as Span };
const RAMP_LOW = 7.9;
const WELL: Span = [-837.0, RAMP.u[0]];
function roof(): Slab[] {
  const out: Slab[] = [
    garageBox([S + 0.3, N - 0.3], [RAMP.w[1], E - 0.3], ROOF - 0.35, ROOF, "stadiumTan"),
    garageBox([S + 0.3, WELL[0]], [W + 0.3, RAMP.w[1]], ROOF - 0.35, ROOF, "stadiumTan"),
    garageBox([RAMP.u[1], N - 0.3], [W + 0.3, RAMP.w[1]], ROOF - 0.35, ROOF, "stadiumTan"),
    garageBox(WELL, [W + 0.3, RAMP.w[1]], ROOF - 1.6, ROOF - 1.5, "iron"), // dark well
    garageBox([WELL[0], RAMP.u[1]], [RAMP.w[1], RAMP.w[1] + 0.3], RAMP_LOW - 0.4, ROOF + 0.9, "towerConcrete"), // lane wall
    garageBox([S + 0.3, WELL[0]], [RAMP.w[1], RAMP.w[1] + 0.3], ROOF, ROOF + 0.25, "towerConcrete"), // curb south of the well
    garageBox([WELL[0] - 0.3, WELL[0]], [W + 0.3, RAMP.w[1]], ROOF - 1.6, ROOF + 0.9, "towerConcrete"), // wall at the well
    // Level 2 floor and a dark interior: 3 m behind the open level 2 bays, 1 m behind the ground grilles so the ground
    // inside the footprint does not show through them.
    garageBox([S + 0.3, N - 0.3], [W + 0.3, E - 0.3], DECK1 - 0.35, DECK1, "deck"),
    garageBox([SE_TOWER.u[1] + 1, N - 1], [W + 1, E - 1], 0, DECK1 - 0.35, "iron"),
    garageBox([S + 1, SE_TOWER.u[1] + 1], [W + 1, ES - 1], 0, DECK1 - 0.35, "iron"),
    garageBox([S + 3, N - 3], [RAMP.w[1] + 0.3, E - 3], DECK1, ROOF - 0.35, "iron"),
  ];
  out.push(...roofLights([[-845, 749.6], [-836, 749.6], [-827, 749.6], [-818, 749.6], [-845, 734.2], [-826, 734.2]], ROOF, 4.5));
  out.push(...roofStripesAcross([-846.5, -816], [745.2, 750.6], ROOF)); // stalls along the east parapet (Earth top)
  out.push(...roofStripesAcross([-846.5, -816], [733.8, 739.2], ROOF)); // stalls along the ramp wall
  out.push(...roofStripesAcross([-851.5, -838.5], [728, 733], ROOF));
  return out;
}

export const BRICK_GARAGE_823263997: Massing = {
  grid: 7.8,
  baseH: 0,
  volumes: [tower(NE_TOWER), tower(SE_TOWER)],
  ramps: [{ u: RAMP.u, w: RAMP.w, y: [RAMP_LOW, ROOF], axis: "u", tone: "stadiumTan" }],
  slabs: [
    ...face(eastS, eastFace, WHITE_LAYERS),
    ...face(eastN, eastFace),
    ...face(north, northFace),
    ...face(west, westFace, WHITE_LAYERS),
    ...face(south, southFace, WHITE_LAYERS),
    ...layeredWall(eastStub, WHITE_LAYERS, []),
    ...layeredWall(notch, WHITE_LAYERS, []),
    ...balcony(),
    ...towerDress(NE_TOWER, [{ run: neEast, at: -812.2 }, { run: neNorth, at: 749.3 }], { run: neEast, at: -811.0 }),
    ...towerDress(SE_TOWER, [{ run: seEast, at: -849.5 }, { run: seSouth, at: 747.8 }]),
    ...roof(),
  ],
};
