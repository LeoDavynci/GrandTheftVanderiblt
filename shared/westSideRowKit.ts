import type { Fence, FeatureWindow, FittedDoor, Massing, Ramp, RoofTone, Slab, SlabTone, Stair, Volume } from "./buildingSpecs";

// Shared design of the five 1886-87 West Side Row cottages (Margaret Cuninggim Women's Center, K.C. Potter Center, 2304G Vanderbilt
// Place, Cumberland House, 2304I Vanderbilt Place). Pure helpers that return Massing parts in each house's own grid: +u is the ENE
// entrance front (toward McGill and Tolman), +w is the SSE side. Heights are meters above the massing base (lowest footprint corner).
// References: data/reference/<slug>/ (Street View Mar 2026, Google Earth obliques, lidar-massing.json, OSM footprints).
//
// The design, read from the Street View fronts: red brick, two storeys over a stone basement, segmental arched sashes in cream frames
// (two up, two down on the front), paired doors with transoms under a timber gable hood on brackets, a steep dark shingle roof with
// its ridge front to back and a steep cross gable on each side, cream rake boards, a louvred gable vent and a tall brick chimney.
// Iron stairs climb along the side walls from near the front to a small upper balcony under the cross gable.
//
// Estimates (no drawings): floor plate 11.6 by 10.4 m from OSM; storey 3.5 m; eave 5.9 m over the floor and a 3.6 m ridge rise put
// the ridge at 10.4 to 11 m over the base, inside the lidar returns (10.4 to 10.8 m). Window and door sizes are scaled from the
// 2304I head-on photo (front 10.4 m wide is about 1200 px).

export const BRICK = "brick_benson_plain"; // plain bright orange-red brick, openings are all fitted
export const ROOF: RoofTone = "garlandSlate"; // dark grey shingle (Google Earth reads it grey-blue)
export const TRIM: SlabTone = "bensonTrim"; // cream painted wood and window frames
export const GLASS: SlabTone = "garlandPane";
export const IRON: SlabTone = "recIron";
const DARK: SlabTone = "divinityDark";

export const EAVE = 5.9; // eave over the ground floor (estimate, round 2: the round 1 6.3 m read about 5 percent high)
export const RIDGE = 3.6; // ridge rise of the main roof (estimate)
const STOREY = 3.5;
const UPPER_H = 2.1; // upper sash height, clear of the eave
const CROSS: [number, number] = [-10.2, -4.2]; // cross gable span, meters behind the front wall (sv-west images, 2304G ge-nw; medium confidence)
const OVERHANG = 0.45; // side eave overhang (photos)
const BALCONY: [number, number] = [-8.8, -6.2]; // upper balcony under the cross gable
const SIDE_DOOR = -7.5; // ground and balcony doors on a stair side
const SIDE_BAYS = [-1.7, -4.0, -10.0]; // other side window bays (front two and the rear one)
const BALCONY_OUT = 1.25;

export type Side = "nw" | "se";

export interface HouseFrame {
  grid: number;
  /** Rear and front wall lines (u). */
  u: [number, number];
  /** NW and SE wall lines (w). */
  w: [number, number];
  /** Ground floor over the base (door sills). */
  floor: number;
}

export interface HouseOptions extends HouseFrame {
  /** Front door leaves: black paint, or cream glazed (2304I and Cuninggim). */
  doors: "black" | "cream" | "mixed";
  /** Sides with the iron stair and upper balcony, and the side grade (over the base) where the stair lands. */
  stairs: Partial<Record<Side, number>>;
  /** Rake board width (2304I has a deeper scalloped rake). */
  rake?: number;
  /** Chimney position, meters behind the front wall. */
  chimney?: number;
  /** Side walls that get no fitted windows (joined to an addition). */
  blankSides?: Side[];
  /** Small arched basement windows in the stone base under the rear ground sashes (where the photos show the base standing high). */
  basement?: boolean;
}

const mid = (a: [number, number]): number => (a[0] + a[1]) / 2;

/** Segmental-arched two over two sash in a cream frame, on a wall facing +u, -u (flip), +w or -w (flip). */
export function sash(u: number, w: number, axis: "u" | "w", flip: boolean, y: number, height: number, width = 1.05): FeatureWindow {
  return { u, w, axis, flip, y, height, width, arch: 0.18, columns: 2, depth: 0.06, trimTone: TRIM, glassTone: GLASS };
}

/** Cream stone sill under a sash: 0.12 m high, 0.2 m wider than the frame, 0.08 m proud of its trim. */
export function sill(win: FeatureWindow): Slab {
  const out = win.flip ? -1 : 1, half = win.width / 2 + 0.1, a = 0, b = 0.14 * out;
  const across: [number, number] = win.axis === "w" ? [win.u - half, win.u + half] : [win.w - half, win.w + half];
  const proud: [number, number] = [Math.min(a, b), Math.max(a, b)];
  return win.axis === "w"
    ? { u: across, w: [win.w + proud[0], win.w + proud[1]], y0: win.y - 0.12, h: 0.12, tone: TRIM }
    : { u: [win.u + proud[0], win.u + proud[1]], w: across, y0: win.y - 0.12, h: 0.12, tone: TRIM };
}

/** Stepped triangular louvre under a gable apex: cream frame tiers with dark slats, facing out from u (out +1 or -1). */
function louvre(u: number, out: 1 | -1, w: number, y: number, width: number, height: number): Slab[] {
  const span = (a: number, b: number): [number, number] => (out > 0 ? [u + a, u + b] : [u - b, u - a]);
  const tiers = 3, h = height / tiers, slabs: Slab[] = [];
  for (let i = 0; i < tiers; i++) {
    const half = width / 2 * (1 - i / tiers);
    slabs.push({ u: span(0, 0.05), w: [w - half, w + half], y0: y + i * h, h, tone: TRIM });
    slabs.push({ u: span(0.05, 0.08), w: [w - half + 0.1, w + half - 0.1], y0: y + i * h + 0.05, h: h - 0.05, tone: DARK });
  }
  return slabs;
}

/** The common house: walls, roofs, windows, front doors and hood, chimney, gable vents, and the side iron stairs and balconies. */
export function westSideRowHouse(o: HouseOptions): Massing {
  const [rear, front] = o.u, [nw, se] = o.w, c = mid(o.w), F = o.floor;
  const eave = F + EAVE, top = eave + RIDGE;
  const ground = F + 0.5, upper = F + STOREY + 0.1;
  const volumes: Volume[] = [
    // blankFacade: bays a fitted sash covers draw plain brick too (without it they fell back to the flat foundation colour and showed
    // as olive-brown patches between red ones).
    { u: [rear, front], w: [nw, se], eave, roof: "gable", ridge: RIDGE, ridgeAlong: "u", roofColor: ROOF, plainRoof: true, facade: BRICK,
      blankFacade: BRICK, floors: 2, bands: [], gableTone: "bensonBrick", gableTrim: o.rake ?? 0.28, rakeTone: TRIM, eaveOver: OVERHANG },
    // Side cross gables, a little proud of the walls so their brick ends clear the main eave (estimate 0.3 m).
    { u: [front + CROSS[0], front + CROSS[1]], w: [nw - 0.3, se + 0.3], y0: eave - 0.05, eave, roof: "gable", ridge: RIDGE - 0.6,
      ridgeAlong: "w", roofColor: ROOF, plainRoof: true, solidWall: "brick", gableTone: "bensonBrick", gableTrim: o.rake ?? 0.28, rakeTone: TRIM, eaveOver: 0.3 },
    // Front door hood: an open timber gable on brackets (KC Potter photo: about 4 m wide, 1.35 m deep). Its end face is brick toned so the
    // wall reads through the cream truss posts drawn in front of it.
    { u: [front, front + 1.35], w: [c - 2.0, c + 2.0], y0: F + 3.3, eave: F + 3.45, roof: "gable", ridge: 1.25, ridgeAlong: "u",
      roofColor: ROOF, plainRoof: true, solidWall: "white", gableTone: "bensonBrick", gableTrim: 0.16, rakeTone: TRIM },
  ];
  const windows: FeatureWindow[] = [];
  for (const [u, flip] of [[front, false], [rear, true]] as const) {
    for (const s of [-1, 1]) {
      windows.push(sash(u, c + s * 3.0, "u", flip, ground, 2.6, 1.1));
      windows.push(sash(u, c + s * 2.75, "u", flip, upper, UPPER_H));
      if (flip && o.basement) {
        windows.push({ u, w: c + s * 3.0, axis: "u", flip, y: Math.max(0.1, F - 0.85), height: 0.6, width: 0.7, arch: 0.15, columns: 1, depth: 0.16, trimTone: TRIM, glassTone: DARK });
      }
    }
  }
  const doors: FittedDoor[] = [-1, 1].map((s, i): FittedDoor => ({
    u: front, w: c + s * 1.0, y: F, width: 0.95, height: 2.95, arch: 0.12,
    paint: o.doors === "mixed" ? (i === 0 ? "black" : "cream") : o.doors, glazed: o.doors === "cream" || (o.doors === "mixed" && i === 1),
  }));
  const slabs: Slab[] = [];
  // Glazed transoms over the door leaves, behind a cream transom bar.
  for (const d of doors) {
    slabs.push({ u: [front + 0.1, front + 0.13], w: [d.w - 0.4, d.w + 0.4], y0: F + 2.4, h: 0.45, tone: GLASS });
    slabs.push({ u: [front + 0.1, front + 0.15], w: [d.w - 0.45, d.w + 0.45], y0: F + 2.32, h: 0.08, tone: TRIM });
  }
  // Hood brackets: pendant posts against the wall with arms out to the hood eave, and a king post on the hood gable.
  for (const s of [-1, 1]) {
    slabs.push({ u: [front + 0.02, front + 0.18], w: [c + s * 1.85 - 0.08, c + s * 1.85 + 0.08], y0: F + 2.15, h: 1.2, tone: TRIM });
    slabs.push({ u: [front, front + 1.3], w: [c + s * 1.85 - 0.06, c + s * 1.85 + 0.06], y0: F + 3.18, h: 0.14, tone: TRIM });
    slabs.push({ u: [front + 0.15, front + 1.25], w: [c + s * 1.85 - 0.04, c + s * 1.85 + 0.04], y0: F + 2.85, h: 0.1, tone: TRIM });
  }
  // Open truss on the hood gable (KC Potter photo): a tie beam, a king post rising to a 0.3 m finial, and cream posts under the rakes.
  const hoodFace = front + 1.47, hoodEave = F + 3.45, hoodHalf = 2.3, hoodRise = 1.25;
  slabs.push({ u: [hoodFace, hoodFace + 0.06], w: [c - 2.15, c + 2.15], y0: hoodEave - 0.12, h: 0.12, tone: TRIM });
  slabs.push({ u: [hoodFace, hoodFace + 0.08], w: [c - 0.05, c + 0.05], y0: F + 3.0, h: hoodEave + hoodRise - F - 3.0 + 0.3, tone: TRIM });
  for (const x of [-1.5, -0.9, -0.4, 0.4, 0.9, 1.5]) {
    slabs.push({ u: [hoodFace, hoodFace + 0.05], w: [c + x - 0.04, c + x + 0.04], y0: hoodEave, h: hoodRise * (1 - Math.abs(x) / hoodHalf) - 0.12, tone: TRIM });
  }
  // Triangular louvred gable vents under the apex, front and rear (photos: about 2.0 m wide, 0.9 m tall).
  slabs.push(...louvre(front + 0.1, 1, c, eave + RIDGE - 1.25, 2.0, 0.9), ...louvre(rear - 0.1, -1, c, eave + RIDGE - 1.25, 2.0, 0.9));
  // Tall brick chimney on the ridge with a corbelled cap and two ribs on each long face (photos; size estimated).
  const cu = front - (o.chimney ?? 7.5), chimneyTop = top + 1.5;
  slabs.push({ u: [cu - 0.45, cu + 0.45], w: [c - 0.35, c + 0.35], y0: top - 1.0, h: chimneyTop - top + 1.0, tone: "bensonBrick" });
  slabs.push({ u: [cu - 0.55, cu + 0.55], w: [c - 0.45, c + 0.45], y0: chimneyTop - 0.45, h: 0.18, tone: "bensonBrick" });
  slabs.push({ u: [cu - 0.5, cu + 0.5], w: [c - 0.4, c + 0.4], y0: chimneyTop - 0.12, h: 0.12, tone: "bensonBrick" });
  for (const s of [-1, 1]) for (const k of [-0.2, 0.2]) {
    slabs.push({ u: [cu + k - 0.06, cu + k + 0.06], w: s > 0 ? [c + 0.35, c + 0.4] : [c - 0.4, c - 0.35], y0: top - 0.2, h: chimneyTop - top - 0.25, tone: "bensonBrick" });
  }
  // Dark downspouts at the four corners, on the side walls (KC Potter and 2304I photos).
  for (const u of [front - 0.12, rear + 0.12]) for (const [wall, s] of [[nw, -1], [se, 1]] as const) {
    slabs.push({ u: [u - 0.05, u + 0.05], w: s > 0 ? [wall, wall + 0.1] : [wall - 0.1, wall], y0: 0, h: eave, tone: DARK });
  }
  const stairs: Stair[] = [];
  const ramps: Ramp[] = [];
  const fences: Fence[] = [];
  for (const side of ["nw", "se"] as const) {
    if (o.blankSides?.includes(side)) continue;
    const s = side === "se" ? 1 : -1, ws = side === "se" ? se : nw, flip = s < 0;
    const grade = o.stairs[side];
    const bays = grade === undefined ? [...SIDE_BAYS, SIDE_DOOR] : SIDE_BAYS;
    for (const b of bays) {
      windows.push(sash(front + b, ws, "w", flip, ground, 2.6, 1.0));
      windows.push(sash(front + b, ws, "w", flip, upper, UPPER_H, 1.0));
    }
    if (grade === undefined) continue;
    const out = (a: number, b: number): [number, number] => (s > 0 ? [ws + a, ws + b] : [ws - b, ws - a]);
    // Balcony door (glazed, read as a tall sash) and the ground door under the balcony with its stoop.
    windows.push({ ...sash(front + SIDE_DOOR, ws, "w", flip, F + STOREY, 2.25, 1.0), columns: 2 });
    doors.push({ u: front + SIDE_DOOR, w: ws, axis: "w", flip, y: F, width: 0.95, height: 2.8, arch: 0.12, paint: o.doors === "black" ? "black" : "cream", glazed: o.doors !== "black" });
    // The flight's 2 m landing starts 1.6 m inside the wall, leaving a 0.4 m stoop (photos show a short stoop).
    stairs.push({ u: front + SIDE_DOOR, w: ws - s * 1.6, axis: "w", flip, width: 1.3, minW: 1.3, y0: 0, rise: F, risers: Math.max(2, Math.round(F / 0.19)), bare: true, rails: true });
    // Upper balcony: cream painted deck with a 0.22 m fascia, iron railing on its open sides.
    const deck = F + STOREY - 0.2;
    slabs.push({ u: [front + BALCONY[0], front + BALCONY[1]], w: out(0, BALCONY_OUT), y0: deck - 0.22, h: 0.22, tone: TRIM });
    fences.push({ points: [[front + BALCONY[0], ws + s * 0.05], [front + BALCONY[0], ws + s * BALCONY_OUT], [front + BALCONY[1], ws + s * BALCONY_OUT]],
      y: deck, height: 1.0, pitch: 0.14, tone: IRON });
    // Iron stair down toward the front: a thin sloping plate with handrails and open treads, about 40 degrees.
    const rise = deck - grade, run = rise / 0.84, n = Math.max(2, Math.round(rise / 0.2)), step = rise / n, d = run / n;
    const u0 = front + BALCONY[1];
    const band = out(0.15, 1.15);
    ramps.push({ u: [u0, u0 + run], w: band, y: [deck, grade], axis: "u", canopyThickness: 0.1, rails: true, tone: IRON });
    for (let i = 1; i < n; i++) {
      slabs.push({ u: [u0 + (i - 1) * d, u0 + i * d], w: band, y0: deck - i * step - 0.02, h: 0.06, tone: IRON });
    }
  }
  // Sills under the sashes (not the balcony door or the basement lights).
  for (const win of windows) if (win.height > 1.5 && !(win.columns === 2 && win.y === F + STOREY)) slabs.push(sill(win));
  return { grid: o.grid, baseH: F - 0.05, baseTone: "stone", baseWarm: true, closedEaves: true, volumes, featureWindows: windows, doors, slabs, stairs, ramps, fences };
}

/** Adds per-house parts to the common house (arrays are concatenated). */
export function withParts(base: Massing, extra: Partial<Massing>): Massing {
  const join = <T>(a: T[] | undefined, b: T[] | undefined): T[] | undefined => (a || b ? [...(a ?? []), ...(b ?? [])] : undefined);
  return {
    ...base, ...extra,
    volumes: [...base.volumes, ...(extra.volumes ?? [])],
    featureWindows: join(base.featureWindows, extra.featureWindows),
    doors: join(base.doors, extra.doors),
    slabs: join(base.slabs, extra.slabs),
    stairs: join(base.stairs, extra.stairs),
    ramps: join(base.ramps, extra.ramps),
    fences: join(base.fences, extra.fences),
    pavements: join(base.pavements, extra.pavements),
    walks: join(base.walks, extra.walks),
  };
}

/** Raised timber deck against the front wall (walkable, windows clear it), with a black railing on the given open edges and capped
 * 0.15 m posts 1.15 m tall at every rail corner and about every 2 m between (KC Potter photo). */
export function frontDeck(u: [number, number], w: [number, number], y: number, rail: [number, number][][]): Pick<Massing, "slabs" | "fences"> {
  const posts: Slab[] = [];
  const post = (pu: number, pw: number): void => {
    posts.push({ u: [pu - 0.075, pu + 0.075], w: [pw - 0.075, pw + 0.075], y0: y, h: 1.15, tone: IRON });
  };
  for (const line of rail) {
    line.forEach(([pu, pw], i) => {
      post(pu, pw);
      const next = line[i + 1];
      if (!next) return;
      const n = Math.floor(Math.hypot(next[0] - pu, next[1] - pw) / 2);
      for (let k = 1; k <= n; k++) {
        const t = k / (n + 1);
        post(pu + (next[0] - pu) * t, pw + (next[1] - pw) * t);
      }
    });
  }
  return {
    slabs: [{ u, w, y0: 0, h: y, tone: "stripDeck", facadeGrade: true }, ...posts],
    fences: rail.map((points): Fence => ({ points, y, height: 0.95, pitch: 0.13, tone: IRON })),
  };
}

/** Grey condenser box sitting on the terrain (0.9 m cube by default). */
export function acUnit(u: number, w: number, size = 0.9): Slab {
  return { u: [u - size / 2, u + size / 2], w: [w - size / 2, w + size / 2], h: size, onGround: true, tone: "recUnit" };
}

/** Basement areaway against the rear wall: a sunken well (dark floor) from u[0] out to the wall at u[1], a stone curb on its outer edge
 * and on its w[0] end, and iron rails on both; the w[1] end is the stair opening. grade is the ground over the base. */
export function areaway(u: [number, number], w: [number, number], grade: number): Pick<Massing, "slabs" | "fences"> {
  const curb = 0.2;
  return {
    slabs: [
      { u, w, y0: grade - 0.02, h: 0.04, tone: DARK },
      { u: [u[0], u[0] + curb], w, y0: grade - 0.1, h: 0.35, tone: "recUnit" },
      { u, w: [w[0], w[0] + curb], y0: grade - 0.1, h: 0.35, tone: "recUnit" },
    ],
    fences: [{ points: [[u[1], w[0] + curb / 2], [u[0] + curb / 2, w[0] + curb / 2], [u[0] + curb / 2, w[1]]], y: grade + 0.25, height: 0.9, pitch: 0.6, tone: IRON }],
  };
}
