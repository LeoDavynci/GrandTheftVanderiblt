import type { ArchHood, FeatureWindow, Fence, FittedDoor, FittedSign, Massing, ParapetGable, Pavement, Ramp, Slab, SlabTone, Stair, Volume } from "./buildingSpecs";

// Buttrick Hall (way/180245096). Grid 5.7 deg: u runs north, w runs east. Plan registered to the OSM ring.
// References: data/reference/buttrick-hall (Google Earth 3D 2025, Street View 2013 and 2026, two web photos).
// Heights follow the lidar fit (west eave 17.8, east eave 17, flat deck 18.5, glazed box 21.6). Estimates are marked "est".
// Ground: the base is the low west side. The terrain bins put the east lawn, the courtyard front and the north walk 1.1 to 1.7 m
// higher, so the east and north entrances, the courtyard and the stone base course are set from those grades, not from 0.
// Layout: a long west wing with a dark standing seam roof and round dormers, a flat deck with a glazed rooftop box over the
// middle, a sloped east range with two crow-stepped gables on its east face, a gabled north block, and on the south east a
// flat roofed block with big windows facing a raised stone courtyard. The courtyard holds the gable with the pointed arch
// hood and the glass roofed bay window, and the two pointed arched doors.

const BRICK = "brick_buttrick_plain"; // plain orange red brick everywhere; every opening is fitted below
const GABLE_BRICK: SlabTone = "buttrickBrick";
// Cream limestone for every base, sill, hood and surround, west face included (web/east-entrance.jpg, web/south-courtyard.jpg).
const STONE: SlabTone = "buttrickStone";
const ROOF = { roofColor: "bensonSpire", smoothRoof: true, fineSeams: true } as const; // blue grey standing seam (ge-se, ge-top)
// blankFacade: bays behind fitted sashes and hoods keep the brick instead of falling back to the flat foundation colour.
const brickWall = { facade: BRICK, blankFacade: BRICK, bands: [] as number[] };

// A wall face: axis and flip give the outward normal like FeatureWindow, at is the wall line on that axis.
interface Face { axis: "u" | "w"; flip: boolean; at: number }
const face = (axis: "u" | "w", flip: boolean, at: number): Face => ({ axis, flip, at });
const onFace = (f: Face, along: number, out = 0): { u: number; w: number; axis: "u" | "w"; flip: boolean } => {
  const n = f.at + (f.flip ? -out : out);
  return f.axis === "w" ? { u: along, w: n, axis: "w", flip: f.flip } : { u: n, w: along, axis: "u", flip: f.flip };
};
/** Box standing proud of a wall by depth, between a and b along it. */
const proud = (f: Face, a: number, b: number, y0: number, h: number, depth: number, tone: SlabTone, out = 0): Slab => {
  const n0 = f.flip ? f.at - out - depth : f.at + out - 0.05, n1 = f.flip ? f.at - out + 0.05 : f.at + out + depth;
  const al: [number, number] = [Math.min(a, b), Math.max(a, b)];
  return f.axis === "w" ? { u: al, w: [n0, n1], y0, h, tone } : { u: [n0, n1], w: al, y0, h, tone };
};

const volumes: Volume[] = [];
const slabs: Slab[] = [];
const featureWindows: FeatureWindow[] = [];
const hoods: ArchHood[] = [];
const parapetGables: ParapetGable[] = [];
const doors: FittedDoor[] = [];
const stairs: Stair[] = [];
const ramps: Ramp[] = [];
const fences: Fence[] = [];
const pavements: Pavement[] = [];
const signs: FittedSign[] = [];
const shrubs: { u: number; w: number; size: [number, number, number] }[] = [];

/** Fitted sash with a stone sill, the treatment for every face but the west one: thin bronze frame, blue grey glass (south-courtyard.jpg, sv-east). */
const sash = (f: Face, along: number, y: number, width: number, height: number, columns = 1, out = 0): void => {
  featureWindows.push({ ...onFace(f, along, out), y, width, height, columns, transomFraction: 0.15, trimTone: "buttrickBronze", trim: 0.06, depth: 0.05, glassTone: "buttrickGlass" });
  slabs.push(proud(f, along - width / 2 - 0.06, along + width / 2 + 0.06, y - 0.14, 0.14, 0.14, STONE, out));
};
/** Separate lights 0.8 m wide at a 1.15 m pitch, each with its own sill (web/east-entrance.jpg, south-courtyard.jpg). */
const lights = (f: Face, c: number, y: number, height: number, n: number, out = 0): void => {
  for (let i = 0; i < n; i++) sash(f, c + (i - (n - 1) / 2) * 1.15, y, 0.8, height, 1, out);
};
/** How far the parapet gable face stands proud of the wall (CONFIG.massing.parapetGable.out), and its foot under the shoulder. */
const PARAPET_OUT = 0.14, PARAPET_FOOT = 0.6;
/** Out offset for a window inside a gable hood: just in front of the hood's recessed panel. */
const IN_HOOD = 0.3;
/** Crow-stepped brick parapet gable with a pointed stone arch hood high on it (the motif of every Buttrick gable). The hood sits
 * on the parapet face so its pointed head shows above the shoulder; a brick pad under its legs carries it down to the wall. */
const gableFront = (f: Face, c: number, width: number, eave: number, rise: number, arch: { y: number; width: number; height: number; rise: number }): void => {
  parapetGables.push({ ...onFace(f, c), width, eave, rise, above: 1.0, apex: 0.9, kneeler: [0.75, 1.0], tone: GABLE_BRICK });
  slabs.push(proud(f, c - arch.width / 2, c + arch.width / 2, arch.y, eave - PARAPET_FOOT - arch.y + 0.05, PARAPET_OUT, GABLE_BRICK));
  hoods.push({ ...onFace(f, c, PARAPET_OUT), ...arch, pointed: true, frame: 0.34, panel: GABLE_BRICK, frameTone: STONE });
};
/** Tall pointed glass wall: dark glass panel in a cream stone surround, iron mullions and transoms, stone sill. */
const archGlass = (f: Face, c: number, y: number, width: number, height: number, rise: number, lights: number): void => {
  hoods.push({ ...onFace(f, c), y, width, height, rise, pointed: true, frame: 0.26, panel: "libraryDarkGlass", frameTone: STONE }); // cream stone hood (sv-south, sv-north)
  for (let i = 1; i < lights; i++) {
    const a = c - width / 2 + 0.26 + (width - 0.52) * i / lights;
    slabs.push(proud(f, a - 0.04, a + 0.04, y + 0.1, height - rise * 0.55, 0.16, "iron"));
  }
  for (let t = y + 1.7; t < y + height - rise - 0.4; t += 1.7) slabs.push(proud(f, c - width / 2 + 0.2, c + width / 2 - 0.2, t, 0.07, 0.16, "iron"));
  slabs.push(proud(f, c - width / 2 - 0.15, c + width / 2 + 0.15, y - 0.22, 0.22, 0.22, STONE));
};

// ---------------------------------------------------------------- massing
const WEST_FACE = 32.6;
volumes.push(
  // West wing, ridge along u (lidar eave 17.8, ridge 1.6).
  { u: [-299.7, -235.8], w: [WEST_FACE, 44], eave: 17.8, roof: "gable", ridge: 1.6, ridgeAlong: "u", ...ROOF, ...brickWall },
  // South end pavilion: west face steps back to w 34 (OSM), south gable carries the tall arched window.
  { u: [-302.75, -299.6], w: [34, 44], eave: 17.8, roof: "gable", ridge: 1.6, ridgeAlong: "u", ...ROOF, ...brickWall },
  // North end pavilion, wider (w 34.25 to 46.94).
  { u: [-236.2, -232.55], w: [34.25, 46.94], eave: 17.8, roof: "gable", ridge: 1.9, ridgeAlong: "u", ...ROOF, ...brickWall },
  // Flat deck between the west ridge and the east slope (lidar 18.4 to 18.5).
  // Its south face stops 5 cm short of the east range face so the two brick faces do not fight (speckled courtyard brick).
  { u: [-283.3, -233.7], w: [41.5, 56], eave: 18.5, roof: "flat", roofColor: "membrane", ...brickWall },
  // East range: one long slope down to the east eave (lidar eave 17); its west half lies under the deck.
  { u: [-283.35, -233.7], w: [49.3, 62.4], eave: 17, roof: "gable", ridge: 1.5, ridgeAlong: "u", ...ROOF, ...brickWall },
  // East cross gable on the OSM bump (est ridge 2.6, the gable stands clear of the slope in ge-se and ge-ne).
  { u: [-278.1, -268.58], w: [56, 63.49], eave: 17, roof: "gable", ridge: 2.6, ridgeAlong: "w", ...ROOF, ...brickWall },
  // North east pavilion, ridge along w with crow-stepped gables at both ends (lidar eave 16.9, est ridge 2.8).
  { u: [-233.7, -224.24], w: [46.94, 63.48], eave: 16.9, roof: "gable", ridge: 2.8, ridgeAlong: "w", ...ROOF, ...brickWall },
  // North block, gable pointing north (ge-top), est ridge 3.
  { u: [-224.66, -217.9], w: [49.15, 59.59], eave: 16.9, roof: "gable", ridge: 3, ridgeAlong: "u", ...ROOF, ...brickWall },
  // Courtyard gable (web/south-courtyard.jpg): lidar eave 15.9, est ridge 3.6 for the steep crow-stepped gable.
  // Its south face stands 7 cm proud of the east range face it overlaps, so the two do not fight.
  { u: [-283.42, -275], w: [50.7, 58.6], eave: 15.9, roof: "gable", ridge: 3.6, ridgeAlong: "u", ...ROOF, ...brickWall },
  // South east block with the flat roof strip and the big windows (est eave 16.6 over the lidar 16.1).
  { u: [-301.12, -283.35], w: [44, 49.3], outline: [[-301.12, 44], [-301.12, 46.65], [-299.15, 46.65], [-299.15, 49.3], [-283.35, 49.3], [-283.35, 44]],
    eave: 16.6, roof: "flat", roofColor: "membrane", ...brickWall },
  // Glazed rooftop box (lidar penthouse eave 21.6, u -268 to -235; ge-top runs it a little further south, est -270).
  { u: [-270, -236], w: [43, 51], y0: 18.5, eave: 21.6, roof: "flat", roofColor: "membrane", solidWall: "stadiumCharcoal", bands: [] },
  // Rooftop housings from the lidar.
  { u: [-254, -249], w: [51, 54], y0: 18.5, eave: 20.6, roof: "flat", roofColor: "membrane", solidWall: "garlandMetal", bands: [] },
  { u: [-235, -232], w: [50, 53], y0: 18.5, eave: 20, roof: "flat", roofColor: "membrane", solidWall: "garlandMetal", bands: [] },
);
// Clerestory glazing round the rooftop box: pale reflective panes in light frames (ge-sw, ge-nw).
for (const f of [face("w", true, 43), face("w", false, 51)])
  for (let u = -267.9; u < -237; u += 4.25) featureWindows.push({ ...onFace(f, u), y: 18.95, width: 3.9, height: 2.25, columns: 4, trimTone: "garlandMetal", glassTone: "towerGlass", depth: 0.04 });
for (const f of [face("u", true, -270), face("u", false, -236)])
  featureWindows.push({ ...onFace(f, 47), y: 18.95, width: 6.6, height: 2.25, columns: 6, trimTone: "garlandMetal", glassTone: "towerGlass", depth: 0.04 });

// ---------------------------------------------------------------- west face (Austin's IMG_5572 design)
// Paired sashes with sills and lintels, pale ground recesses, round attic lights, cornice bands and the two-faced stair
// tower with its dark lantern. A brick skin hides stock glazing on this face. The tower sits on the OSM bump (u -254.3 to
// -247.8); 11 pairs run south of it and 3 north (sv-west.png, ge-sw.png) at a 4.14 m pitch (est from the photo count).
const faceW = 32.43;
const stairU = -251.1;
const half = 2.6, projection = 1.22;
const strip = (u: number, w: number, width: number, depth: number, y0: number, h: number, tone: Slab["tone"], turn = 0): void => {
  slabs.push({ u: [u - width / 2, u + width / 2], w: [w - depth / 2, w + depth / 2], y0, h, tone, turn });
};
slabs.push({ u: [-299.7, -235.8], w: [faceW, WEST_FACE + 0.02], y0: -0.2, h: 17.99, facade: BRICK });
const PITCH = 4.14;
const bays = [...Array.from({ length: 11 }, (_, i) => -256.4 - PITCH * i), ...Array.from({ length: 3 }, (_, i) => -246.5 + PITCH * i)];
const AREAWAY: [number, number] = [-270, -236.6]; // fenced well, from the north end to four bays south of the tower (sv-west), est
const westBay = (u: number): void => {
  for (const y of [2.95, 8.05, 13.12]) {
    const height = y < 3 ? 3.28 : 3.02;
    for (const side of [-1, 1]) {
      const center = u + side * 0.78;
      featureWindows.push({ u: center, w: faceW, axis: "w", flip: true, y, width: 1.28, height,
        depth: 0.045, columns: 1, transomFraction: 0.15, trimTone: "iron", glassTone: y > 8 ? "towerGlass" : "buttrickGlass" });
      strip(center, faceW - 0.06, 1.39, 0.17, y - 0.12, 0.12, STONE);
      // est: dark lower lights in the areaway under each sash (sv-west, behind the railing).
      if (u > AREAWAY[0] && u < AREAWAY[1] && y < 3) featureWindows.push({ u: center, w: faceW, axis: "w", flip: true, y: 0.5, width: 1.28, height: 1.5,
        depth: 0.045, columns: 1, trimTone: "iron", glassTone: "libraryDarkGlass" });
    }
    strip(u, faceW - 0.055, 3, 0.15, y + height, 0.105, "bensonDark");
    if (y < 3) {
      strip(u, faceW - 0.1, 3.03, 0.26, y - 0.32, 0.2, STONE);
      strip(u, faceW - 0.15, 3.13, 0.34, y - 0.4, 0.08, "calhounStone");
    }
  }
  // Round attic lights are set back into the dark roof, with their lower halves behind the cornice.
  featureWindows.push({ u, w: 32.59, axis: "w", flip: true, y: 16.53, width: 2.65,
    height: 2.65, round: true, trimTone: "bensonDark", glassTone: "towerGlass" });
  strip(u, 32.41, 0.065, 0.04, 17.82, 1.17, "iron");
  // est: dark metal dormer body behind each round light, kept inside its disc so it reads round from the street.
  slabs.push({ u: [u - 0.8, u + 0.8], w: [32.9, 34.4], y0: 17.8, h: 1.1, tone: "bensonDark" });
  // Brick pilaster between pairs, and the narrow pale recess under it at the foot (sv-west: the pilasters stop at the
  // first floor sill and the recess sits below; est y0 2.2 for the pilaster foot).
  const pier = u + PITCH / 2;
  if (pier < -235.8 && Math.abs(pier - stairU) > half + 0.3) {
    slabs.push({ u: [pier - 0.17, pier + 0.17], w: [32.21, 32.51], y0: 2.2, h: 15.11, facade: BRICK });
    strip(pier, 32.35, 0.51, 0.2, 0.31, 1.72, STONE);
    strip(pier, 32.24, 0.34, 0.04, 0.39, 1.12, "stone");
  }
};
bays.forEach(westBay);
for (const [a, b] of [[-299.7, stairU - half], [stairU + half, -235.8]] as const) {
  slabs.push({ u: [a, b], w: [32.37, 32.53], y0: 16.36, h: 1.04, facade: BRICK });
  strip((a + b) / 2, 32.36, b - a, 0.51, 17.39, 0.34, STONE);
  strip((a + b) / 2, 32.39, b - a, 0.45, 17.73, 0.13, "bensonDark");
}

// Two angled faces share a narrow brick corner. Estimates keep the lowest projection inside
// the fenced well. The upper lantern has a dark metal skin, pale sill and stepped lid.
const tower = (y0: number, eave: number, out: number, wall: Partial<Volume>): Volume => {
  const w = faceW - projection - out;
  return { u: [stairU - half - out, stairU + half + out], w: [w, 35.6], y0, eave, roof: "flat", roofColor: "bronze",
    outline: [[stairU - half - out, 35.6], [stairU + half + out, 35.6], [stairU + half + out, faceW],
      [stairU, w], [stairU - half - out, faceW]], bands: [], ...wall };
};
volumes.push(tower(-0.17, 17.7, 0, { facade: BRICK }), tower(17.7, 21.34, 0, { solidWall: "stadiumCharcoal" }),
  tower(21.34, 21.54, 0.16, { solidWall: "stadiumCharcoal" }), tower(21.54, 21.65, 0.21, { solidWall: "garlandMetal" }));
for (const sign of [-1, 1]) {
  const u = stairU + sign * half / 2, w = faceW - projection / 2;
  const angle = sign * Math.atan2(projection, half), turn = angle * 180 / Math.PI;
  const ledge = (y: number, h: number, width: number, tone: Slab["tone"], out: number) =>
    strip(u + out * Math.sin(angle), w - out * Math.cos(angle), width, 0.13, y, h, tone, turn);
  for (const [y, height] of [[2.95, 8.28], [12.54, 3.74], [17.74, 3.06]] as const) {
    featureWindows.push({ u, w, axis: "w", flip: true, turn, y, height, width: 1.97, columns: 3,
      transomFraction: 0.15, trimTone: "iron", depth: 0.055, glassTone: y < 10 ? "buttrickGlass" : "towerGlass" });
    ledge(y - 0.14, 0.14, y > 17 ? 2.89 : 2.06, STONE, 0.06);
    if (y < 17) ledge(y + height - 0.62, 0.085, 1.86, "iron", 0.105);
  }
  for (const y of [6.38, 6.88]) ledge(y, 0.085, 1.86, "iron", 0.105);
  ledge(2.6, 0.21, 2.16, STONE, 0.11);
  ledge(2.5, 0.1, 2.2, "calhounStone", 0.15);
}
// Areaway: iron railing returned to the wall at both ends, on a brick curb with a limestone cap.
const groundRails: [number, number][][] = [[[AREAWAY[0], 32.35], [AREAWAY[0], 30.92], [AREAWAY[1], 30.92], [AREAWAY[1], 32.35]]];
const areaMid = (AREAWAY[0] + AREAWAY[1]) / 2, areaLen = AREAWAY[1] - AREAWAY[0];
strip(areaMid, 30.92, areaLen, 0.28, -0.2, 0.4, "alumniBrick");
strip(areaMid, 30.92, areaLen + 0.06, 0.32, 0.2, 0.065, STONE);
// est: low brick planter wall in front of the tower (sv-west, between the railing and the drive).
slabs.push({ u: [-259.5, -251.5], w: [29.2, 29.6], h: 0.55, tone: "alumniBrick", cap: true });

// Round dormers also line the east slope of the west wing above the south east block (ge-se, ge-ne).
for (const u of bays.filter((b) => b < -284)) {
  featureWindows.push({ u, w: 44.03, axis: "w", y: 16.75, width: 2.4, height: 2.4, round: true, trimTone: "bensonDark", glassTone: "towerGlass" });
  slabs.push({ u: [u - 0.75, u + 0.75], w: [42.4, 43.95], y0: 17.8, h: 1.0, tone: "bensonDark" });
}

// ---------------------------------------------------------------- south gable (sv-south.png, 2013)
const SOUTH = face("u", true, -302.75);
parapetGables.push({ ...onFace(SOUTH, 39), width: 10, eave: 17.8, rise: 1.6, above: 1.4, apex: 1.0, kneeler: [0.8, 1.1], tone: GABLE_BRICK });
// Light ashlar base about 3 m tall wrapping the pavilion (est 3.2).
slabs.push({ u: [-302.95, -299.6], w: [33.8, 44.2], y0: -0.6, h: 3.8, tone: STONE, ashlar: true });
archGlass(SOUTH, 38.6, 3.55, 3.6, 14.6, 2.0, 4); // est: one third of the gable, sill on the stone base, crown in the gable
for (const y of [4.2, 7.8, 11.4, 14.6]) sash(SOUTH, 42.6, y, 0.8, 2.2);
// Louvre slot in the gable over the arch crown (sv-south), est.
slabs.push(proud(SOUTH, 38.45, 38.75, 18.55, 1.0, 0.03, "bensonDark", PARAPET_OUT)); // on the parapet face, not behind it
// Shrub bed along the foot of the south gable, about 10 by 2 m (sv-south).
for (let i = 0; i < 6; i++) shrubs.push({ u: -304.1 + (i % 2) * 0.5, w: 35.6 + 1.75 * i, size: [1.9, 1.2, 1.7] });

// ---------------------------------------------------------------- south east block and courtyard
const SE_EAST = face("w", false, 49.3);
// est: raised courtyard behind a stone wall (south-courtyard.jpg). The lawn in front lies about 1.55 over the base (terrain bins),
// so the deck at 2.0 (the ground floor) stands about 0.45 over it and the front wall rises 1.0 more, with a coping.
const COURT = { u: [-292, -283.35] as [number, number], top: 2.0, lawn: 1.5 };
slabs.push({ u: COURT.u, w: [49.3, 62.4], y0: 0, h: COURT.top, tone: STONE });
for (const [a, b] of [[49.3, 58.6], [61.5, 62.4]] as const) slabs.push(
  { u: [COURT.u[0], COURT.u[0] + 0.4], w: [a, b], y0: COURT.top, h: 1.0, tone: STONE },
  { u: [COURT.u[0] - 0.06, COURT.u[0] + 0.46], w: [a, b], y0: COURT.top + 1.0, h: 0.1, tone: "calhounStone" });
stairs.push({ u: COURT.u[0], w: 60.05, flip: true, width: 2.8, y0: COURT.lawn, rise: COURT.top - COURT.lawn, light: true, rails: true });
// Two pointed arched doors in deep stone arches, with the inscription band above (south-courtyard.jpg, est spacing).
for (const u of [-285.9, -289.3]) {
  hoods.push({ ...onFace(SE_EAST, u), y: COURT.top, width: 3.0, height: 4.2, rise: 1.6, pointed: true, ring: true, frame: 0.42, frameTone: STONE, panel: "divinityDark" });
  doors.push({ ...onFace(SE_EAST, u, 0.08), y: COURT.top, width: 2.1, height: 3.5, pointed: true, arch: 1.15, glazed: true, paint: "black" }); // dark glazed doors
}
slabs.push(proud(SE_EAST, -291.6, -283.6, 6.3, 0.8, 0.16, STONE));
// Big two-storey windows on the upper floors (ge-se: five across, est sizes), plainer ground windows to the south.
for (let i = 0; i < 5; i++) sash(SE_EAST, -286.1 - 3.05 * i, 7.4, 2.2, 7.2, 2);
for (const u of [-293.4, -296.6]) sash(SE_EAST, u, 2.6, 1.7, 2.6, 2);
// Short south faces of the block.
for (const y of [2.4, 6.4, 10.4, 13.8]) {
  sash(face("u", true, -301.12), 45.3, y, 1.0, 2.6);
  sash(face("u", true, -299.15), 48, y, 1.0, 2.6);
}

// Courtyard gable: crow steps, pointed hood over three lights, two stone piers, glass roofed bay window on the ground floor.
const CG = face("u", true, -283.42), CGC = 54.65, CGE = face("u", true, -283.35); // CGE: the east range face east of the gable
gableFront(CG, CGC, 7.9, 15.9, 3.6, { y: 10.1, width: 4.5, height: 7.2, rise: 2.4 });
lights(CG, CGC, 10.8, 3.0, 3, IN_HOOD);
lights(CG, CGC, 7.2, 2.8, 3);
for (const w of [CGC - 2.95, CGC + 2.95]) for (const [y, h] of [[3.2, 2.6], [7.2, 2.8], [10.8, 3.0]] as const) sash(CG, w, y, 0.9, h);
for (const w of [CGC - 1.95, CGC + 1.95]) slabs.push(proud(CG, w - 0.22, w + 0.22, COURT.top, 9.6, 0.3, STONE));
slabs.push(proud(CG, CGC - 2.3, CGC + 2.3, COURT.top, 0.55, 1.3, STONE)); // stepped stone plinth
// Half octagon bay (south-courtyard.jpg): three lights on the front, one on each angled side, stone between them, a stone
// cornice and a pale glass hipped cap. est: 4.3 m wide at the wall, 2.7 m front, 1.1 m out, 3.1 m to the cornice.
const BAY = { out: 1.1, front: 1.35, foot: 2.15, sill: COURT.top + 0.55, top: COURT.top + 3.35 };
const bayFront = CG.at - BAY.out, sideLen = Math.hypot(BAY.out, BAY.foot - BAY.front), sideTurn = Math.atan2(BAY.out, BAY.foot - BAY.front) * 180 / Math.PI;
slabs.push({ u: [bayFront, CG.at + 0.05], w: [CGC - BAY.front, CGC + BAY.front], y0: BAY.sill, h: BAY.top - BAY.sill, tone: STONE });
for (let i = -1; i <= 1; i++) featureWindows.push({ u: bayFront, w: CGC + i * 0.9, axis: "u", flip: true, y: BAY.sill + 0.25, width: 0.72, height: 2.4,
  columns: 1, transomFraction: 0.15, trimTone: "buttrickBronze", trim: 0.06, depth: 0.05, glassTone: "buttrickGlass" });
for (const s of [-1, 1]) {
  // The side face runs from the wall corner to the front corner; its normal is turned off -u toward that side.
  const midU = CG.at - BAY.out / 2, midW = CGC + s * (BAY.foot + BAY.front) / 2, turn = -s * sideTurn, a = sideTurn * Math.PI / 180, d = 0.66;
  const inU = Math.cos(a) * d / 2, inW = -s * Math.sin(a) * d / 2;
  slabs.push({ u: [midU + inU - d / 2, midU + inU + d / 2], w: [midW + inW - sideLen / 2, midW + inW + sideLen / 2], turn, y0: BAY.sill, h: BAY.top - BAY.sill - 0.01, tone: STONE });
  featureWindows.push({ u: midU, w: midW, axis: "u", flip: true, turn, y: BAY.sill + 0.25, width: 0.9, height: 2.4,
    columns: 1, transomFraction: 0.15, trimTone: "buttrickBronze", trim: 0.06, depth: 0.05, glassTone: "buttrickGlass" });
}
volumes.push({ u: [bayFront - 0.12, CG.at + 0.1], w: [CGC - BAY.foot - 0.1, CGC + BAY.foot + 0.1], y0: BAY.top, eave: BAY.top + 0.3, roof: "hip", ridge: 0.9,
  ridgeAlong: "w", solidWall: "stone", glazedHip: true, bands: [] });
// East of the gable: lower bay with two windows a floor and a small metal pent roof (est).
for (const w of [59.6, 61.4]) for (const [y, h] of [[3.2, 2.6], [6.6, 2.7], [10.4, 2.7], [13.9, 2.5]] as const) sash(CGE, w, y, 0.9, h);
slabs.push(proud(CGE, 58.9, 62.3, 9.7, 0.3, 0.8, "garlandBronze"));

// ---------------------------------------------------------------- east face (sv-east.png, web/east-entrance.jpg)
// Three separate lights a bay on four floors, plain brick, light stone base. Entrance position from sv-east (est u -242.9).
// The ground floor sills sit at 3.0, about 1.4 over the east lawn (web/east-entrance.jpg reads about 1.7) and level with the
// west face's ground floor; the stone base course runs up to them.
const EAST = face("w", false, 62.4);
const FLOORS: readonly (readonly [number, number])[] = [[3.0, 2.4], [6.3, 2.8], [10.2, 2.8], [13.9, 2.3]];
const BASE_TOP = 2.85;
const ENTRY = -242.9, ENTRY_Y = 1.7; // the door opens at the east lawn grade (terrain bins 1.72)
for (const u of [-280.7, -263.9, -259.7, -255.5, -251.3, -247.1, -238.7]) for (const [y, h] of FLOORS) lights(EAST, u, y, h, 3);
for (const [y, h] of FLOORS.slice(1)) lights(EAST, ENTRY, y, h, 3);
// Stone entrance surround (web/east-entrance.jpg): pointed wood door at grade, buttress piers rising beside the window above,
// the incised name panel between the arch and that window.
slabs.push(proud(EAST, ENTRY - 2.3, ENTRY + 2.3, 0, 6.15, 0.22, STONE),
  proud(EAST, ENTRY - 2.45, ENTRY - 1.85, 0, 7.6, 0.5, STONE), proud(EAST, ENTRY + 1.85, ENTRY + 2.45, 0, 7.6, 0.5, STONE),
  proud(EAST, ENTRY - 1.6, ENTRY + 1.6, 5.3, 0.65, 0.3, "calhounStone"));
signs.push({ ...onFace(EAST, ENTRY, 0.31), y0: 5.37, width: 3.0, height: 0.5, text: "BUTTRICK HALL", bg: "#d9d3c4", fg: "#6e675a", fontScale: 0.9 });
hoods.push({ ...onFace(EAST, ENTRY, 0.22), y: ENTRY_Y, width: 3.0, height: 3.5, rise: 1.3, pointed: true, ring: true, frame: 0.36, frameTone: "calhounStone", panel: "divinityDark" });
doors.push({ ...onFace(EAST, ENTRY, 0.3), y: ENTRY_Y, width: 2.0, height: 3.1, pointed: true, arch: 1.0, glazed: true }); // wood leaves with lights
// Cornice shelf over the name panel and stone mullions between the three lights above it (web/east-entrance.jpg).
slabs.push(proud(EAST, ENTRY - 1.85, ENTRY + 1.85, 5.95, 0.2, 0.45, STONE));
for (const m of [-0.575, 0.575]) slabs.push(proud(EAST, ENTRY + m - 0.15, ENTRY + m + 0.15, FLOORS[1]![0], FLOORS[1]![1], 0.08, STONE));
pavements.push({ tone: "redBrick", points: [[ENTRY - 1.2, 62.4], [ENTRY + 1.2, 62.4], [ENTRY + 1.2, 71], [ENTRY - 1.2, 71]] });
// Clipped hedges either side of the brick path (web/east-entrance.jpg), est 1.2 m tall and 4 m long.
for (const side of [-1, 1]) for (const k of [0, 1, 2]) shrubs.push({ u: ENTRY + side * (2.6 + 1.3 * k), w: 63.6, size: [1.5, 1.4, 1.5] });

// East gables on both OSM bumps: crow steps, pointed hood over three lights on the top floor, three lights and two singles below.
for (const [c, eave, wall] of [[-273.34, 17, 63.49], [-228.97, 16.9, 63.48]] as const) {
  const f = face("w", false, wall);
  gableFront(f, c, 9.5, eave, c > -250 ? 2.8 : 2.6, { y: 13.3, width: 4.6, height: 5.5, rise: 2.4 });
  lights(f, c, 13.9, 2.3, 3, IN_HOOD);
  for (const [y, h] of FLOORS.slice(0, 3)) lights(f, c, y, h, 3);
  for (const s of [-3.4, 3.4]) for (const [y, h] of FLOORS) sash(f, c + s, y, 0.9, h);
}
// est: iron fence round the planting at the north east corner (sv-east).
fences.push({ points: [[-237, 66.3], [-221.2, 66.3], [-221.2, 61.6]], height: 1.15, pitch: 0.13, tone: "iron" });

// ---------------------------------------------------------------- north end (sv-north.png, ge-ne.png)
// North block: crow-stepped gable, pointed hood over a pair, pairs and singles below, stone base.
const NB = face("u", false, -217.9), NBC = 54.37;
// sv-north: two separate lights in the hood, three separate lights on each of the two floors below.
gableFront(NB, NBC, 10.44, 16.9, 3, { y: 11.6, width: 4.0, height: 7.2, rise: 2.2 });
lights(NB, NBC, 12.6, 3.0, 2, IN_HOOD);
for (const [y, h] of FLOORS.slice(0, 2)) lights(NB, NBC, y, h, 3);
for (const s of [-3.6, 3.6]) for (const [y, h] of FLOORS) sash(NB, NBC + s, y, 0.9, h);
for (const [y, h] of FLOORS) sash(face("w", true, 49.15), -221.3, y, 1.8, h, 2);
for (const [y, h] of FLOORS) sash(face("u", false, -224.24), 61.5, y, 1.0, h);
// West wing north gable: tall pointed window over two floors of lights (ge-ne, sv-north), est sizes.
const NP = face("u", false, -232.55), NPC = 40.6;
parapetGables.push({ ...onFace(NP, NPC), width: 12.7, eave: 17.8, rise: 1.9, above: 1.2, apex: 1.0, kneeler: [0.8, 1.1], tone: GABLE_BRICK });
archGlass(NP, NPC, 9.4, 3.6, 8.9, 1.9, 3); // sill clear of the second floor lights below, crown unchanged at 18.3
for (const [y, h] of FLOORS.slice(0, 2)) sash(NP, NPC, y, 2.7, h, 3);
for (const s of [-4.3, 4.3]) for (const [y, h] of FLOORS) sash(NP, NPC + s, y, 1.0, h);
// West service door of the north pavilion at grade, rust brown double leaves, just north of the areaway (sv-west, left edge).
const NP_WEST = face("w", true, 34.25);
doors.push({ ...onFace(NP_WEST, -234.4, 0.05), y: 0.65, width: 2.4, height: 2.8 }); // sill just over the grade (0.6)
for (const [y, h] of FLOORS.slice(1)) sash(NP_WEST, -234.3, y, 1.0, h);
// est: three black bollards along the walk at the north west (sv-west, lower left).
for (const u of [-244, -240, -236]) slabs.push({ u: [u - 0.1, u + 0.1], w: [28.2, 28.4], h: 1.1, tone: "iron" });
// North entrance in the corner: door on the pavilion end at the ground floor, stone landing, ramp down to the north walk
// (terrain bins 1.13 at its foot) and a short west stair down to the lawn (1.05), est.
const NE_WEST = face("w", true, 46.94), N_LAND = 2.0;
// The pavilion's west gable end over the corner is a crow-stepped parapet like its east end (sv-north), so no bare roof edge
// hangs over the re-entrant corner.
parapetGables.push({ ...onFace(NE_WEST, -228.97), width: 9.46, eave: 16.9, rise: 2.8, above: 1.0, apex: 0.9, kneeler: [0.75, 1.0], tone: GABLE_BRICK });
doors.push({ ...onFace(NE_WEST, -228.5, 0.05), y: N_LAND, width: 2.0, height: 2.9, glazed: true });
for (const [y, h] of FLOORS.slice(1)) sash(NE_WEST, -228.5, y, 2.2, h, 2);
for (const u of [-231.8, -225.4]) for (const [y, h] of FLOORS) sash(NE_WEST, u, y, 0.9, h);
slabs.push({ u: [-231.2, -225.6], w: [43.4, 46.94], y0: 0, h: N_LAND, tone: STONE });
ramps.push({ u: [-225.6, -214.8], w: [44.4, 46.2], y: [N_LAND, 1.1], axis: "u", rails: true, tone: STONE });
stairs.push({ u: -229.2, w: 43.4, axis: "w", flip: true, width: 2.6, y0: 1.0, rise: N_LAND - 1.0, light: true, rails: true });
// est: black bike racks along the foot of the north block, east of the ramp (sv-north, left), a hoop every 0.9 m.
// Each hoop is two thin legs and a top bar, so the row stays see-through end on.
for (let i = 0; i < 12; i++) {
  const w: [number, number] = [56.5 + 0.9 * i, 56.55 + 0.9 * i];
  slabs.push({ u: [-215.9, -215.85], w, h: 0.85, tone: "iron" }, { u: [-215.15, -215.1], w, h: 0.85, tone: "iron" },
    { u: [-215.9, -215.1], w, onGround: true, rise: 0.8, h: 0.05, tone: "iron" });
}
// The railed flight past the south east corner in sv-south is left out: the terrain there is flat (0.6 to 0.9), so a 1 m flight
// would end in the air. See the fit report.

// ---------------------------------------------------------------- light stone base course (sv-east, sv-north, south-courtyard.jpg)
const BASE_RUNS: readonly (readonly [Face, number, number])[] = [
  [EAST, -283.35, -278.1], [EAST, -268.58, ENTRY - 2.45], [EAST, ENTRY + 2.45, -233.7],
  [face("w", false, 63.49), -278.1, -268.58], [face("w", false, 63.48), -233.7, -224.24],
  [face("u", false, -224.24), 59.58, 63.48], [face("w", false, 59.59), -224.24, -217.9], [NB, 49.15, 59.59],
  [face("w", true, 49.15), -224.66, -217.9], [NP, 34.25, 46.94], [NE_WEST, -232.55, -229.7], [NE_WEST, -227.3, -224.66],
  // Short returns where the two east gable bumps step out of the east face (brick ran down to grade there).
  [face("u", true, -278.1), 62.4, 63.49], [face("u", false, -268.58), 62.4, 63.49], [face("u", true, -233.7), 62.4, 63.48],
];
// The east and north grades sit 1.1 to 1.7 over the base, so the course runs up to the ground floor sills to show about 1.3 m.
for (const [f, a, b] of BASE_RUNS) slabs.push(proud(f, a, b, -0.6, BASE_TOP + 0.6, 0.1, STONE));
for (const [a, b] of [[50.7, 52.3], [57.0, 58.6]] as const) slabs.push(proud(CG, a, b, COURT.top, 1.0, 0.1, STONE));
slabs.push(proud(CGE, 58.6, 62.4, COURT.top, 1.0, 0.1, STONE));

export const BUTTRICK: Massing = {
  grid: 5.7, baseH: 1.8, baseTone: "stone", volumes, slabs, groundRails, stairs, ramps, doors, featureWindows, hoods, parapetGables, fences, pavements,
  signs, shrubs,
};
