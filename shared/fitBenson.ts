import type { FeatureWindow, FittedDoor, MansardDormer, Massing, Pavement, Portico, Slab, SlabTone, Stair, TurretRoof, Volume } from "./buildingSpecs";

// Benson Science Hall (1880, Second Empire) and Old Central (1859) as one connected pair: Google Earth labels them "Benson Old
// Central" and Old Central's north-east side meets Benson's west end. Plans from the OSM rings (way/544413708, way/544413709);
// heights from the class 6 lidar grids in data/lidar/out/building-chm.json, sampled on each building's grid at 0.5 m; the look
// from the Google Earth frames in data/reference/benson (README there). Lidar heights win over photo reads. Each building keeps
// its own grid and base: Old Central's base sits 1.9 m above Benson's (lidar 1.82), so the pair is two massings that touch.
//
// Benson, grid 64.4: u runs east-north-east, w south-south-east. Two masses:
// - main block (west wing) u -9.5..6.8, w 132.7..145.9. The OSM ring gives w 132.3..144.6, but the lidar mansard is symmetric
//   about w 139.5 (slope cells from 132.5 to 134.8 and from 144.2 to 146.3), so the south wall moves out to 145.9.
// - cross block u 6.8..20.8, w 125.4..153.0 with the tower centred on its east front (lidar tower body u 13.2..19.9,
//   w 136.3..142.6; the OSM ring ends at u 20.15, the lidar eave at 21.3, so the wall sits at 20.8).
// Lidar (over the CHM base): eave 14.8 on every face, mansard deck 18.1 to 18.5, tower cornice 26 to 27, spire cells 32.2 over the
// middle 2 m (thin; the tip is an estimate), west chimney 23.9, end chimney breasts 19 at u 13..15, front stair 2.8 at the door
// falling to 0.8 at u 26. Photos: two tall storeys over a raised basement (window rows at about 4.6 and 10.6 m on the south end,
// low-h315), the front door at the stair top (2.6 m).
//
// Facade zones (Google Earth frames) and the tile each uses:
// - main block and cross block, both storeys: orange-red brick, tall narrow round-headed windows in pale surrounds, one a bay
//   (brick_benson, bensonArch); main block bays 3.26 m (five on the 16.3 m south face, low-h315), cross block 3.45 m
// - IMG_5557 supersedes the earlier Earth read on the cross block: light stone basement and grouped sash on the east.
// - west end wall against Old Central and the plain bays either side of the end chimney breasts: no windows (brick_benson_plain)
// - tower bay on the east front: the same tile at 3.1 m bays (two windows a storey, low-h225), the stage in front of the tower
//   above the eave two round-headed windows (oldcentral-h270)
// - tower belfry: three tall round-headed openings a face (fitted feature windows); spire lucarnes and mansard dormers fitted
// - Old Central: deeper red brick, tall white-trimmed sash windows (brick_oldcentral, sash); white two-storey porch to the west

const B = 64.4, OC = 70.8;
const MAIN_U: [number, number] = [-9.5, 6.8], MAIN_W: [number, number] = [132.7, 145.9];
const CROSS_U: [number, number] = [6.8, 20.8], CROSS_W: [number, number] = [125.4, 153.0];
const FLOOR = 2.6; // raised first floor: the front stair tops out at 2.6 (lidar 2.8 with the cheek walls)
const EAVE = 14.8, RISE = 3.4, DECK = EAVE + RISE; // lidar eave 14.8 and deck 18.1 to 18.5
const RUN = 2.4; // plan depth of the steep slope from the cornice edge (lidar deck edge 2.1 m in from the wall, plus the 0.35 overhang)
const TOWER_U: [number, number] = [13.6, 19.8], TOWER_W: [number, number] = [136.4, 142.6], TOWER_TOP = 25.8; // lidar edges 26 to 27 include the cornice
const TC: [number, number] = [(TOWER_U[0] + TOWER_U[1]) / 2, (TOWER_W[0] + TOWER_W[1]) / 2];
const BAY_W: [number, number] = [136.4, 142.6], BAY_FRONT = 21.3; // tower bay, a little proud of the east front
const MANSARD: Partial<Volume> = { roof: "hip", ridge: RISE, roofColor: "bensonSlate", bands: [] };

type Face = { axis: "u" | "w"; face: number; out: 1 | -1 };
const box = (u: [number, number], w: [number, number], y0: number, h: number, tone: SlabTone): Slab => ({ u, w, y0, h, tone });
const onFace = (f: Face, across: [number, number], y0: number, h: number, depth: number, tone: SlabTone, from = 0): Slab => {
  const d: [number, number] = f.out > 0 ? [f.face + from, f.face + from + depth] : [f.face - from - depth, f.face - from];
  return f.axis === "u" ? box(d, across, y0, h, tone) : box(across, d, y0, h, tone);
};
// Plain brick plate over a face that the volume tiles with windows.
const plate = (f: Face, across: [number, number], y0: number, h: number): Slab => {
  const d: [number, number] = f.out > 0 ? [f.face, f.face + 0.08] : [f.face - 0.08, f.face];
  return f.axis === "u" ? { u: d, w: across, y0, h, facade: "brick_benson_plain" } : { u: across, w: d, y0, h, facade: "brick_benson_plain" };
};

const slabs: Slab[] = [];
const WEST: Face = { axis: "u", face: MAIN_U[0], out: -1 };
const SOUTH_END: Face = { axis: "w", face: CROSS_W[1], out: 1 }, NORTH_END: Face = { axis: "w", face: CROSS_W[0], out: -1 };
// West end wall: blank brick to the eave (benson-h090, link-h060); the mansard ends in a brick trapezoid above it.
slabs.push(plate(WEST, MAIN_W, 0, EAVE));
// West chimney on the end wall, centred. Lidar reads one flat top at 23.8 to 23.9 (no separate flues) over u -9.0..-6.0 and
// w 138.5..141.0 in 0.5 m cells, so about 2.5 x 2.0 m once the half cell of blur each side is taken off; benson-h000 shows
// about 1.8 m across u. Modelled 2.4 x 2.0 m with a corbelled cap, top at the lidar 23.9.
slabs.push(box([-9.1, -6.7], [138.6, 140.6], EAVE - 1, 23.9 - EAVE + 1, "bensonBrick"));
slabs.push(box([-9.25, -6.55], [138.45, 140.75], 23.5, 0.3, "bensonBrick"));
// Chimney breasts in the middle of both cross block ends, rising through the mansard to about 19.4 (lidar 18.6 to 19 at u 13..15,
// so they stay below 20; the frames show them a little proud of the deck,
// a brick stack in the south end mansard in low-h315). The bays either side are plain brick (the south end shows one window
// near each corner).
for (const [f, inner] of [[SOUTH_END, CROSS_W[1] - RUN - 0.2], [NORTH_END, CROSS_W[0] + RUN + 0.2]] as [Face, number][]) {
  slabs.push(plate(f, [10.3, 17.3], FLOOR, EAVE - FLOOR));
  const w: [number, number] = f.out > 0 ? [inner, f.face + 0.3] : [f.face - 0.3, inner];
  slabs.push({ ...box([13.1, 14.9], w, FLOOR, 19.4 - FLOOR, "bensonBrick"), facade: "brick_benson_plain" });
  slabs.push(box([13.02, 14.98], w, 18.48, 0.12, "bensonBase"));
  slabs.push(box([12.9, 15.1], [w[0] - 0.17, w[1] + 0.17], 19.4, 0.14, "bensonTrim"));
  slabs.push(box([12.95, 15.05], f.out > 0 ? [w[1] - 0.6, w[1] + 0.15] : [w[0] - 0.15, w[0] + 0.6], 19.1, 0.3, "bensonBrick"));
}
// Stone water table over the raised basement on the fronts that show (pale line under the first floor windows), estimate. It is
// a cream band 0.3 m tall and 0.18 m proud over the stone base.
for (const [f, across] of [[{ axis: "w", face: MAIN_W[1], out: 1 }, MAIN_U], [{ axis: "w", face: MAIN_W[0], out: -1 }, MAIN_U],
  [{ axis: "u", face: CROSS_U[1], out: 1 }, CROSS_W], [SOUTH_END, CROSS_U], [NORTH_END, CROSS_U]] as [Face, [number, number]][]) {
  slabs.push(onFace(f, across, FLOOR - 0.3, 0.3, 0.18, "bensonTrim"));
}
// Tower: string course under the belfry, cornice and the deck skylights (pale frames on the copper in oldcentral-h270).
slabs.push(box([TOWER_U[0] - 0.15, TOWER_U[1] + 0.15], [TOWER_W[0] - 0.15, TOWER_W[1] + 0.15], 20.5, 0.3, "bensonTrim"));
slabs.push(box([TOWER_U[0] - 0.35, TOWER_U[1] + 0.35], [TOWER_W[0] - 0.35, TOWER_W[1] + 0.35], TOWER_TOP - 0.2, 0.5, "bensonTrim"));
slabs.push(box([19.6, BAY_FRONT + 0.3], [BAY_W[0] - 0.2, BAY_W[1] + 0.2], DECK - 0.35, 0.45, "bensonTrim")); // cornice on the stage in front of the tower
slabs.push(box([-1.8, 0.2], [134.9, 136.5], DECK - 0.05, 0.45, "glass"), box([-1.95, 0.35], [134.75, 136.65], DECK - 0.05, 0.25, "bensonTrim"));
slabs.push(box([10.4, 12.4], [131.2, 132.8], DECK - 0.05, 0.45, "glass"), box([10.25, 12.55], [131.05, 132.95], DECK - 0.05, 0.25, "bensonTrim"));

// Belfry: three tall narrow round-headed openings on every face (oldcentral-h270, low-h225, low-h315), running from just over the
// string course nearly to the cornice (0.65 x 3.9 m from 20.95), in cream surrounds with dark louvres behind.
const TOWER_FACES: Face[] = [
  { axis: "u", face: TOWER_U[1], out: 1 }, { axis: "u", face: TOWER_U[0], out: -1 },
  { axis: "w", face: TOWER_W[1], out: 1 }, { axis: "w", face: TOWER_W[0], out: -1 },
];
const featureWindows: FeatureWindow[] = TOWER_FACES.flatMap((f) => [-1.55, 0, 1.55].map((d): FeatureWindow => ({
  u: f.axis === "u" ? f.face : TC[0] + d, w: f.axis === "w" ? f.face : TC[1] + d, axis: f.axis, flip: f.out < 0,
  y: 20.95, width: 0.65, height: 3.9, arch: 0.33, depth: 0.35, trimTone: "bensonTrim", glassTone: "bensonDark",
})));

// IMG_5557: the roof flares out around the large dormers, tapers to a square neck and ends
// in stacked dark mouldings and a little metal finial. Scale relative to the 6.2 m shaft.
// Keep the former 38.1 m tip and the 2.9 m width around the highest lidar returns.
const SPIRE_HALF = 2.9;
const towerRoof: TurretRoof = [
  [0.3, 1, "bensonDark"], [0.42, 1.04, "bensonDark"], [0.58, 0.97, "bensonSpire"],
  [3.5, 0.59, "bensonSpire"], [6.4, 0.465, "bensonSlate"], [10.3, 0.15, "bensonSlate"],
  [10.43, 0.215, "bensonDark"], [10.53, 0.215, "bensonSpire"], [10.65, 0.15, "bensonDark"],
  [10.97, 0.15, "bensonSpire"], [11.16, 0.23, "bensonDark"], [11.28, 0.23, "bensonSpire"],
  [11.43, 0.055, "bensonDark"], [11.75, 0.055, "bensonTrim"], [11.85, 0.1, "bensonDark"],
  [12.3, 0, "bensonTrim"],
];

// Each wing beside the entrance has three separate sash below a four-light group.
// The photo shows a common stone head and sill, small square ornaments on each pier,
// narrow dark muntins and a second, stepped sill under the entire upper group.
const east: Face = { axis: "u", face: CROSS_U[1], out: 1 };
for (const [left, right] of [[CROSS_W[0], BAY_W[0]], [BAY_W[1], CROSS_W[1]]] as const) {
  const center = (left + right) / 2;
  slabs.push(plate(east, [left, right], FLOOR, EAVE - FLOOR),
    { ...plate(east, [left, right], -0.5, FLOOR + 0.5), facade: "stone_kirkland_plain" });
  const inset = (c: number, width: number, y: number, h: number, depth: number, tone: SlabTone) =>
    slabs.push(onFace(east, [c - width / 2, c + width / 2], y, h, depth, tone, 0.065));
  for (const [count, pitch, bottom, height] of [[3, 3.07, 3.32, 4.05], [4, 2.05, 8.99, 3.94]] as const) {
    for (let i = 0; i < count; i++) {
      const c = center + (i - (count - 1) / 2) * pitch;
      if (count === 3) featureWindows.push({ u: east.face, w: c, y: 0.23, height: 1.98, width: 1.35,
        arch: 0.24, depth: 0.105, trimTone: "stone", glassTone: "olinGlass" });
      inset(c, 1.54, bottom, height, 0.105, "bensonTrim");
      inset(c, 1.25, bottom + 0.13, height - 0.31, 0.125, "bensonDark");
      inset(c, 1.11, bottom + 0.21, height - 0.47, 0.148, "glass");
      inset(c, 0.045, bottom + 0.2, height - 0.45, 0.165, "bensonDark");
      for (const y of [0.32, 0.51, 0.78]) inset(c, 1.12, bottom + y * height, 0.057, 0.175, "bensonDark");
      if (count === 3) {
        inset(c, 1.78, bottom + height - 0.29, 0.42, 0.19, "stone");
        inset(c, 1.72, bottom - 0.09, 0.17, 0.21, "limestone");
      }
    }
  }
  inset(center, 8.65, 12.86, 0.36, 0.18, "stone");
  inset(center, 8.8, 13.22, 0.095, 0.24, "bensonTrim");
  inset(center, 8.65, 8.77, 0.26, 0.22, "bensonTrim");
  inset(center, 8.84, 8.7, 0.095, 0.275, "stone");
  for (let i = -2; i <= 2; i++) {
    const c = center + i * 2.05;
    inset(c, 0.42, 12.46, 0.48, 0.15, "bensonTrim");
    inset(c, 0.29, 12.56, 0.29, 0.195, "stone");
    inset(c, 0.26, 8.51, 0.24, 0.17, "bensonTrim");
  }
}

// Cream brackets tucked under the cornice and the light edging along the slate deck.
for (const [f, lo, hi] of [[east, CROSS_W[0], BAY_W[0]], [east, BAY_W[1], CROSS_W[1]],
  [SOUTH_END, CROSS_U[0], CROSS_U[1]], [NORTH_END, CROSS_U[0], CROSS_U[1]]] as const) {
  slabs.push(onFace(f, [lo, hi], EAVE - 0.99, 0.46, 0.14, "bensonTrim"));
  slabs.push(onFace(f, [lo, hi], EAVE - 0.54, 0.13, 0.45, "limestone"));
  slabs.push(onFace(f, [lo + 2, hi - 2], DECK - 0.08, 0.16, 0.19, "bensonTrim", -2.15));
  const count = Math.round((hi - lo) / 0.92);
  for (let i = 0; i < count; i++) {
    const c = lo + (hi - lo) * (i + 0.5) / count;
    slabs.push(onFace(f, [c - 0.095, c + 0.095], EAVE - 0.82, 0.28, 0.325, "limestone"));
  }
}
// Keep the existing corner bays on both short ends and beside the returning main wing.
for (const end of [SOUTH_END, NORTH_END]) {
  slabs.push({ ...plate(end, CROSS_U, -0.5, FLOOR + 0.5), facade: "stone_kirkland_plain" });
  for (const u of [8.54, 19.06]) featureWindows.push({ u, w: end.face, axis: "w", flip: end.out < 0,
    y: 0.21, width: 1.35, height: 2, arch: 0.24, depth: 0.1, trimTone: "stone", glassTone: "olinGlass" });
}
for (const w of [127.12, 130.57, 147.83, 151.28]) featureWindows.push({ u: CROSS_U[0], w, flip: true,
  y: 0.6, width: 1.35, height: 1.6, arch: 0.24, depth: 0.1, trimTone: "stone", glassTone: "olinGlass" });

// Mansard dormers, cream pedimented fronts against the slate. Main block sides: three a side, one per bay over the middle three
// window bays (low-h315 and benson-h000 show the long south slope mostly plain with two or three dormers, not one a bay; the
// north side is hidden and assumed the same). Cross block east front: one wide three-light dormer over each half
// (low-h225, oldcentral-h270). Cross block ends: two dormers either side of the chimney breast (low-h315). Spire: a lucarne on
// each face at its foot. Sizes by eye, estimates.
const small = (u: number, w: number, axis: "u" | "w", flip: boolean): MansardDormer => ({ u, w, axis, flip, y: EAVE + 0.2, width: 1.7, height: 2.1, depth: 1.8, rise: 0.9 });
// The cross block end dormers are a little wider and start 0.3 m lower, breaking through the cornice (low-h315).
const endDormer = (u: number, w: number, flip: boolean): MansardDormer => ({ ...small(u, w, "w", flip), y: EAVE - 0.1, width: 1.9 });
const dormers: MansardDormer[] = [
  ...[-4.61, -1.35, 1.91].flatMap((u) => [small(u, MAIN_W[1], "w", false), small(u, MAIN_W[0], "w", true)]),
  ...[130.9, 147.9].map((w): MansardDormer => ({ u: CROSS_U[1], w, y: EAVE + 0.2, width: 3.0, height: 2.1, depth: 1.8, rise: 1.0, lights: 3 })),
  small(CROSS_U[0], 128.9, "u", true), small(CROSS_U[0], 149.6, "u", true),
  ...[9.4, 18.3].flatMap((u) => [endDormer(u, CROSS_W[1], false), endDormer(u, CROSS_W[0], true)]),
  ...TOWER_FACES.map((f): MansardDormer => ({ u: f.axis === "u" ? TC[0] + f.out * (SPIRE_HALF - 0.1) : TC[0], w: f.axis === "w" ? TC[1] + f.out * (SPIRE_HALF - 0.1) : TC[1],
    axis: f.axis, flip: f.out < 0, y: TOWER_TOP + 0.4, width: 2.15, height: 2.48, depth: 1.55, rise: 1.14, tone: "bensonTrim", roofTone: "bensonSlate" })),
];

// Front door at the stair top in the tower bay (the stair and a dark doorway in low-h225), round headed, estimate 1.8 x 3.3 m.
const doors: FittedDoor[] = [
  { name: "front", u: BAY_FRONT, w: TC[1], y: FLOOR, width: 1.8, height: 3.3, arch: 0.9, fanlight: true },
];
// Front stair: lidar 2.5 to 2.8 on the landing (u 21..22), falling to 0.7 at u 25 and gone by u 25.5, with cheek walls 0.3 to
// 0.5 m above the treads at w 135.5 and 142.0 (so about 5.6 m between them). Nine risers of 0.28 m and 0.27 m treads after the
// 2 m landing end at u 25.5. No lidar or photo support for a retaining step on the lawn beyond the foot (u 26..28), so none.
const stairs: Stair[] = [
  { u: BAY_FRONT, w: TC[1], width: 5.6, y0: 0.05, rise: FLOOR - 0.05, risers: 9, tread: 0.27, light: true, brickCheeks: true, cheekTone: "limestone", rails: true, railSpacing: 0.46,
    cheekWidth: 0.5, cheekHeight: 0.6, slopedCheeks: true },
];
// Walk from the stair foot east along the door axis to the campus walk 13 m out (paths.json sidewalk at x 97, z -110).
const walks = [{ points: [[25.4, TC[1]], [39.0, TC[1]]] as [number, number][], width: 2.4 }];
// Old Central's floor stands 1.9 m above Benson's base (terrain 1.9 above it north of the join, 1.35 five metres east). A level
// lawn terrace at that height runs east from Old Central's north-east side, held by a brick retaining wall 6 m long, 0.4 m thick
// with a 0.3 m cream cap, facing east at u -5.4 where the terrain has dropped to 0.24 to 1.35 (so 0.5 to 1.6 m of it stands
// above grade), and a short return along the terrace's south edge to the link (estimate: the ground is under trees in every frame).
const pavements: Pavement[] = [
  { points: [[-11.6, 123.5], [-5.4, 123.5], [-5.4, 129.5], [-11.49, 129.5]], y: 1.9, tone: "lawn", foundation: true },
];
for (const [u, w] of [[[-5.4, -5.0], [123.5, 129.9]], [[-9.5, -5.0], [129.5, 129.9]]] as [[number, number], [number, number]][]) {
  slabs.push(box(u, w, 0, 1.6, "bensonBrick"), box([u[0] - 0.05, u[1] + 0.05], [w[0] - 0.05, w[1] + 0.05], 1.6, 0.3, "bensonTrim"));
}

const upper = (u: [number, number], w: [number, number], bay: number, extra: Partial<Volume> = {}): Volume =>
  ({ u, w, y0: FLOOR, eave: EAVE, roof: "flat", floors: 2, facade: "brick_benson", bayWidth: bay, bands: [], ...extra });
const basement = (u: [number, number], w: [number, number], bay: number): Volume =>
  ({ u, w, eave: FLOOR, roof: "flat", floors: 1, facade: "brick_benson_base", bayWidth: bay, bands: [] });

export const BENSON: Massing = {
  grid: B,
  baseH: 0, // separate basement volumes carry the low windows
  closedEaves: true,
  featureWindows,
  dormers,
  doors,
  stairs,
  walks,
  pavements,
  volumes: [
    basement(MAIN_U, MAIN_W, 3.26),
    upper(MAIN_U, MAIN_W, 3.26, { ...MANSARD, ridgeAlong: "u", mansard: { run: RUN, ends: false } }),
    { ...basement(CROSS_U, CROSS_W, 3.45), facade: "stone_kirkland_plain" },
    upper(CROSS_U, CROSS_W, 3.45, { ...MANSARD, ridgeAlong: "w", mansard: { run: RUN } }),
    // Tower bay: two windows a storey, then the stage in front of the tower above the eave (two round-headed windows).
    { ...basement([CROSS_U[1], BAY_FRONT], BAY_W, 3.1), facade: "stone_kirkland_plain" },
    upper([CROSS_U[1], BAY_FRONT], BAY_W, 3.1),
    { u: [19.7, BAY_FRONT], w: BAY_W, y0: EAVE, eave: DECK, roof: "flat", floors: 1, facade: "brick_benson", bayWidth: 3.1, bands: [], roofColor: "verdigris" },
    // Tower shaft over the roof: plain brick, belfry openings fitted.
    { u: TOWER_U, w: TOWER_W, y0: EAVE, eave: TOWER_TOP, roof: "flat", turretRoof: towerRoof, floors: 1, facade: "brick_benson_plain", bands: [], roofColor: "bensonSlate" },
    // Low link at the join with Old Central: lidar 3.3 to 3.6 over the base between Benson's west end and Old Central's east wall,
    // reaching a little past both ends of the join (u -12..-9.5, w 130..146). Its west side follows Old Central's wall.
    { u: [-12.85, MAIN_U[0]], w: [129.5, 146.3], outline: [[-11.49, 129.5], [MAIN_U[0], 129.5], [MAIN_U[0], 146.3], [-12.4, 146.3], [-12.4, 141.9], [-12.85, 141.83]],
      eave: 3.4, roof: "flat", facade: "brick_benson_plain", bands: [], roofColor: "membrane" },
  ],
  slabs,
};

// ---- Old Central, grid 70.8: u east-north-east, w south-south-east, its own base (1.9 m above Benson's) ----
// Lidar: eaves 10 (9.6 to 10.4), ridges 12 (11.6 to 12.4): one ridge along w at u -1.5..0 over the east block (u -6..3,
// w 126.8..142.4), one along w at u -9..-6.5 over the west block (u -12..-4.8, w 131.3..146.5), and a ridge along u at
// w 136.5..139 joining them; chimneys 14 at u -9..-6.5, w 139.5..141 and u -1..0.5, w 129..130.5. The roof is pale grey
// standing-seam metal with hips (oblique-h000, link-h060). A two-storey white porch on the west front: lidar 8.1 to 8.9 over
// u -15..-12.5, w 134..137.5, a pediment toward the west and white posts (oldcentral-h090).
const OC_EAVE = 10.0, OC_RIDGE = 2.0;
const OC_ROOF: Partial<Volume> = { roof: "hip", ridge: OC_RIDGE, roofColor: "oldCentralTin", seamedHip: true, fineSeams: true, facade: "brick_oldcentral", floors: 2, bayWidth: 3.0, bands: [] };
const OC_PORCH_W = 136.0, OC_FRONT = -12.04, OC_PORCH_D = 2.9;
// Slim ridge caps (0.3 m wide, a shade darker than the tin) along the cross ridge and the two gable ridges, so the ridge lines
// read in top.png and the oldcentral frames.
const ridgeCap = (u: [number, number], w: [number, number], y: number): Slab => box(u, w, y - 0.08, 0.16, "oldCentralRidge");
const ocSlabs: Slab[] = [
  ridgeCap([-8.49, -0.52], [137.95, 138.25], OC_EAVE - 0.02 + OC_RIDGE),
  ridgeCap([-1.0, -0.7], [126.7, 138.1], OC_EAVE + 1.9),
  ridgeCap([-8.5, -8.2], [138.1, 146.6], OC_EAVE + 1.9),
  // Brick skirt round every face with a 0.3 m cream cap projecting 0.32 m (so it throws a shadow line), its top at 1.0 m, just
  // under the ground floor sash sills (1.03 m: the sash sill of 0.82 in the 4 m cell, scaled to the 5 m storey). The corners stand
  // 0 to 0.64 m above the building base (terrain), so 0.35 to 1.0 m of it shows.
  ...([[[-6.06, 3.03], [126.8, 142.4]], [[-12.04, -4.82], [131.3, 146.5]], [[-4.82, -0.6], [142.4, 146.5]]] as [[number, number], [number, number]][])
    .flatMap(([u, w]): Slab[] => [box([u[0] - 0.12, u[1] + 0.12], [w[0] - 0.12, w[1] + 0.12], 0, 0.7, "bensonBase"),
      box([u[0] - 0.32, u[1] + 0.32], [w[0] - 0.32, w[1] + 0.32], 0.7, 0.3, "bensonTrim")]),
  box([-8.6, -7.0], [139.6, 141.0], 8.5, 5.5, "oldCentralBrick"),
  box([-1.0, 0.4], [128.9, 130.3], 8.5, 5.5, "oldCentralBrick"),
  // Pale cornice frieze under the eaves (the white eave line in oblique-h090), estimate 0.4 m.
  ...([[[-6.06, 3.03], [126.8, 142.4]], [[-12.04, -4.82], [131.3, 146.5]]] as [[number, number], [number, number]][]).flatMap(([u, w]): Slab[] => [
    box([u[0] - 0.1, u[1] + 0.1], [w[0] - 0.1, w[1] + 0.1], OC_EAVE - 0.4, 0.4, "white"),
  ]),
  // Porch floor and the upper porch deck (two storeys of posts, oldcentral-h090), estimates.
  { u: [OC_FRONT - OC_PORCH_D, OC_FRONT], w: [OC_PORCH_W - 1.9, OC_PORCH_W + 1.9], y0: 0, h: 0.9, tone: "patio", foundation: true },
  box([OC_FRONT - OC_PORCH_D + 0.1, OC_FRONT], [OC_PORCH_W - 1.8, OC_PORCH_W + 1.8], 4.6, 0.25, "white"),
  box([OC_FRONT - OC_PORCH_D + 0.15, OC_FRONT - OC_PORCH_D + 0.25], [OC_PORCH_W - 1.75, OC_PORCH_W + 1.75], 4.85, 0.9, "white"), // upper rail
];
const porticos: Portico[] = [
  { u: OC_FRONT, w: OC_PORCH_W, flip: true, width: 3.8, depth: OC_PORCH_D, base: 0.9, eave: 7.8, ridge: 1.1, columns: 2, roofColor: "oldCentralTin", cornice: true, gableTone: "white" },
];

export const OLD_CENTRAL: Massing = {
  grid: OC,
  baseH: 0,
  porticos,
  doors: [{ name: "oldcentral", u: OC_FRONT, w: OC_PORCH_W, flip: true, y: 0.9, width: 1.3, height: 2.7, fanlight: true }],
  stairs: [{ u: OC_FRONT - OC_PORCH_D, w: OC_PORCH_W, flip: true, width: 2.4, y0: 0.35, rise: 0.55, light: true, bare: true }],
  volumes: [
    { u: [-6.06, 3.03], w: [126.8, 142.4], eave: OC_EAVE, ridgeAlong: "w", ...OC_ROOF } as Volume,
    { u: [-12.04, -4.82], w: [131.3, 146.5], eave: OC_EAVE, ridgeAlong: "w", ...OC_ROOF } as Volume,
    // North end of the east block is a gable, not a hip: lidar holds 11.7 to 11.8 right at the north wall (w 126.5..127) over
    // u -1..0.5, falling to 10 at u -4 and 2.5. A gable over the north part laid on the hip shows the break; its walls stay
    // under the eave frieze, and its south end meets the cross ridge at w 138.1, under that roof.
    { u: [-4.5, 2.8], w: [126.8, 138.1], y0: OC_EAVE - 0.05, eave: OC_EAVE, roof: "gable", ridge: 1.9, ridgeAlong: "w", roofColor: "oldCentralTin", gableTone: "white",
      facade: "brick_oldcentral", floors: 1, bands: [] } as Volume,
    // South end of the west block is a gable too: lidar keeps the 11.8 ridge (u -8..-7) right to the south wall (w 147.5) with no
    // hip fall. The same overlay from the cross ridge (w 138.1) south. No hip step at the south-west corner: the lidar there is
    // the plain slope (10.1 to 10.3) with only a 0.5 m step in the wall line.
    { u: [-11.8, -4.9], w: [138.1, 146.5], y0: OC_EAVE - 0.05, eave: OC_EAVE, roof: "gable", ridge: 1.9, ridgeAlong: "w", roofColor: "oldCentralTin", gableTone: "white",
      facade: "brick_oldcentral", floors: 1, bands: [] } as Volume,
    // Lower hip in the south-east inside corner: lidar 10 (eave level only) over u -4.5..-0.5, w 142.5..146.5.
    { u: [-4.82, -0.6], w: [142.4, 146.5], eave: 8.6, ridgeAlong: "u", ...OC_ROOF, ridge: 1.4, seamedHip: undefined } as Volume,
    // Ridge along u joining the two hips, set 5 cm inside the outer walls so its gable-free ends never share a plane with them.
    { u: [-11.99, 2.98], w: [134.6, 141.6], eave: OC_EAVE - 0.02, ridgeAlong: "u", ...OC_ROOF, seamedHip: undefined } as Volume, // plain: seams on both crossing roofs flicker
  ],
  slabs: ocSlabs,
};
