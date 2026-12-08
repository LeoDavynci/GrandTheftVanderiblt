import type { FittedDoor, Massing, Pavement, Slab, Volume } from "./buildingSpecs";

// Exterior sections registered to the five OSM rings and the supplied Mayfield site plan.
// All UV positions are relative to the block origins below. Heights use the baked terrain datum.
type UV = [number, number];
type Rect = [u0: number, u1: number, w0: number, w1: number];
type Body = [...Rect, top?: number];
type Face = [axis: "u" | "w", flip: boolean, station: number, across: number];
type Shed = [...Rect, axis: Face[0], flip: Face[1], low: number, high: number];
type WindowBank = [...Face, sill: number];

// Lodge numbers follow the order the bays are listed. Block C matches its plan (units 108 to 110 are lodges 8 to 10). The other blocks have no plan:
// their doors sit on the bay end that faces the neighbouring lodges, or the free end, so those positions are estimates.
/** One lodge front door on an end face of its living room bay. Grade is the terrain height at the door above the block base. */
export interface LodgeEntry { lodge: number; face: Face; grade: number; approach: UV[] }

export interface LodgeBlock {
  grid: number;
  origin: UV;
  top: number;
  bodies: Body[];
  sheds: Shed[];
  windows: WindowBank[];
  entries: LodgeEntry[];
}

const DOOR_WIDTH = 1.05;
const DOOR_HEIGHT = 2.12;
const WINDOW_WIDTH = 1.92;
const WINDOW_HEIGHT = 1.35;
const WINDOW_ROW_STEP = 2.72;
const ENTRY_WALK_HALF_WIDTH = 0.87;
const ENTRY_PAVING_LIFT = 0.17;
const STOOP_WALL_BAND = 0.28;
const COPING_HEIGHT = 0.11;
const COPING_DEPTH = 0.045;
const COPING_TOP_REVEAL = 0.008;

function block({ grid, origin: [ou, ow], top, bodies, sheds, windows, entries }: LodgeBlock): Massing {
  const bounds = ([u0, u1, w0, w1]: Rect): Pick<Volume, "u" | "w"> => ({ u: [u0 + ou, u1 + ou], w: [w0 + ow, w1 + ow] });
  const volumes: Volume[] = bodies.map(([u0, u1, w0, w1, eave = top]) => ({
    ...bounds([u0, u1, w0, w1]), eave, roof: "flat", bands: [], roofColor: "gravel",
  }));
  const slabs: Slab[] = [];
  const faceBounds = ([axis, flip, station, across]: Face, clear: number, width: number, depth: number): Rect => {
    const side: UV = [across - width / 2, across + width / 2];
    const front: UV = flip ? [station - clear - depth, station - clear] : [station + clear, station + clear + depth];
    return axis === "u" ? [...front, ...side] : [...side, ...front];
  };
  const panel = (face: Face, y0: number, h: number, w: number, tone: Slab["tone"], clear: number, depth: number) => {
    slabs.push({ ...bounds(faceBounds(face, clear, w, depth)), y0, h, tone });
  };
  for (const [u0, u1, w0, w1, eave = top] of bodies) {
    // Keep the metal edge just below the roof plane. Coping against an adjoining block is buried in its wall.
    const y = eave - COPING_HEIGHT - COPING_TOP_REVEAL;
    for (const flip of [true, false]) {
      panel(["u", flip, flip ? u0 : u1, (w0 + w1) / 2], y, COPING_HEIGHT, w1 - w0, "iron", 0, COPING_DEPTH);
      panel(["w", flip, flip ? w0 : w1, (u0 + u1) / 2], y, COPING_HEIGHT, u1 - u0, "iron", 0, COPING_DEPTH);
    }
  }
  const sash = (face: Face, y: number, span: number, panes: number) => {
    const [axis, flip, station, across] = face;
    const width = span / panes;
    panel(face, y, WINDOW_HEIGHT, span, "iron", -0.02, 0.045);
    for (let k = 0; k < panes; k++) {
      const pane: Face = [axis, flip, station, across + (k + 0.5 - panes / 2) * width];
      panel(pane, y + 0.045, WINDOW_HEIGHT - 0.09, width - 0.065, "glass", 0.026, 0.008);
    }
    panel(face, y + WINDOW_HEIGHT * 0.42, 0.045, span - 0.05, "iron", 0.035, 0.014);
    panel(face, y + WINDOW_HEIGHT, 0.23, span + 0.25, "patio", -0.02, 0.052);
  };
  for (const [u0, u1, w0, w1, axis, flip, low, high] of sheds) {
    // These low charcoal roofs drop toward the front wall of each projecting lodge bay.
    const fall = flip ? high - low : low - high;
    volumes.push({ ...bounds([u0, u1, w0, w1]), eave: flip ? low : high, roof: "flat", roofColor: "slate", bands: [], smoothRoof: false,
      ...(axis === "u" ? { slopeU: fall } : { slopeW: fall }) });
    const across = axis === "u" ? (w0 + w1) / 2 : (u0 + u1) / 2;
    const station = axis === "u" ? (flip ? u0 : u1) : (flip ? w0 : w1);
    const face: Face = [axis, flip, station, across];
    sash(face, low - 2.23, 2.65, 3);
    panel(face, low - 0.16, 0.16, axis === "u" ? w1 - w0 : u1 - u0, "iron", -0.025, 0.09);
  }
  for (const [axis, flip, station, across, y] of windows) {
    const face: Face = [axis, flip, station, across];
    sash(face, y, WINDOW_WIDTH, 2);
    sash(face, y + WINDOW_ROW_STEP, WINDOW_WIDTH, 2);
  }

  // The dark entry leaf remains under the projecting brick pier and concrete header.
  const doors: FittedDoor[] = [];
  const pavements: Pavement[] = [];
  for (const { lodge, face, grade, approach } of entries) {
    const [axis, flip, station, across] = face;
    const y = grade + ENTRY_PAVING_LIFT;
    doors.push({
      name: `Mayfield lodge ${lodge}`,
      u: ou + (axis === "u" ? station : across), w: ow + (axis === "w" ? station : across), y,
      width: DOOR_WIDTH, height: DOOR_HEIGHT, axis, flip, visual: false,
    });
    // A light casing, a wood leaf with a glass lite and a dark handle, so the entry reads as a door and not a dark hole.
    panel(face, y, DOOR_HEIGHT + 0.07, DOOR_WIDTH + 0.16, "patio", -0.025, 0.05);
    panel(face, y, DOOR_HEIGHT, DOOR_WIDTH, "door", -0.025, 0.068);
    panel(face, y + 1.15, 0.7, 0.34, "glass", 0.04, 0.032);
    panel([axis, flip, station, across + DOOR_WIDTH * 0.36] as Face, y + 1.0, 0.12, 0.05, "iron", 0.04, 0.05);
    panel(face, y + DOOR_HEIGHT, STOOP_WALL_BAND, DOOR_WIDTH + 0.3, "patio", -0.04, 0.44);
    const overDoor = y + DOOR_HEIGHT + STOOP_WALL_BAND;
    const shed = sheds.find(([u0, u1, w0, w1]) => (
      axis === "u" ? (station === u0 || station === u1) && across > w0 && across < w1
        : (station === w0 || station === w1) && across > u0 && across < u1
    ));
    if (shed) {
      const [u0, u1, w0, w1, roofAxis, downhill, low, high] = shed;
      const along = roofAxis === axis ? station : across;
      const [start, end] = roofAxis === "u" ? [u0, u1] : [w0, w1];
      const fraction = (along - start) / (end - start);
      const eave = low + (high - low) * (downhill ? fraction : 1 - fraction);
      volumes.push({ ...bounds(faceBounds(face, -0.04, DOOR_WIDTH + 0.3, 0.44)), y0: overDoor, eave, roof: "flat", roofColor: "slate", bands: [] });
    }
    for (let i = 1; i < approach.length; i++) {
      const [u0, w0] = approach[i - 1]!, [u1, w1] = approach[i]!;
      const length = Math.hypot(u1 - u0, w1 - w0);
      const du = (u1 - u0) / length * ENTRY_WALK_HALF_WIDTH;
      const dw = (w1 - w0) / length * ENTRY_WALK_HALF_WIDTH;
      // The short extension keeps the paving continuous around each junction and at the path centerline.
      pavements.push({ tone: "patio", points: [
        [ou + u0 - dw - du * 0.35, ow + w0 + du - dw * 0.35],
        [ou + u0 + dw - du * 0.35, ow + w0 - du - dw * 0.35],
        [ou + u1 + dw + du * 0.35, ow + w1 - du + dw * 0.35],
        [ou + u1 - dw + du * 0.35, ow + w1 + du + dw * 0.35],
      ] });
    }
  }
  return { grid, volumes, slabs, pavements, baseH: 0, doors };
}

/** Hand-fitted outlines, sheds and doors of the five lodge blocks, keyed by OSM way. */
export const MAYFIELD_BLOCKS: Readonly<Record<string, LodgeBlock>> = {
  // A, lodges 1-3, follows Morgan Circle on the west and the quad walk on the east.
  "way/544413658": {
    grid: 3.54, origin: [-885, -270], top: 6.18,
    bodies: [
      [-19.5, -12, -7.8, -1.6], [-12, -9.15, -9.4, -1.6], [-9.15, -6.2, -9.4, 5.6],
      [-6.2, -5, -6.9, 5.6], [-5, -2.7, -4.6, 5.6], [-2.7, 1.55, -4.6, 7.5],
      [1.55, 3.2, -2.2, 7.5], [3.2, 6.4, 1.7, 9.5], [6.4, 8.35, -1.2, 9.5],
      [8.35, 9.5, -1.2, 8.1], [9.5, 10.9, -2.3, 8.1], [10.9, 13.4, -5.55, 8.1],
      [13.4, 15.6, -5.55, 4.3],
    ],
    sheds: [
      [10.9, 15.6, -8.7, -5.55, "w", true, 3.12, 5.55],
      [-2.5, 3.15, 7.5, 10.8, "w", false, 3.3, 5.63],
      [-13.35, -9.15, -1.6, 2.2, "w", false, 3.18, 5.64],
    ],
    windows: [
      ["u", false, 15.6, 1.7, 1.08], ["w", false, 8.1, 11, 1.08], ["w", false, 9.5, 6, 1.08],
      ["w", true, -4.6, -1, 1.04], ["w", true, -9.4, -9.6, 1.08], ["w", true, -7.8, -15.4, 1.08],
      ["u", true, -19.5, -4.7, 1.06], ["w", false, 5.6, -5.2, 1.05],
    ],
    entries: [
      { lodge: 1, face: ["u", true, 10.9, -6.5], grade: 0.1, approach: [[10.84, -6.5], [9.5, -6.5]] },
      { lodge: 2, face: ["u", true, -2.5, 8.6], grade: 0.32, approach: [[-2.56, 8.6], [-4.15, 8.6], [-4.15, 11.83]] },
      { lodge: 3, face: ["u", true, -13.35, 0], grade: 0.26, approach: [[-13.41, 0], [-14.75, 0]] },
    ],
  },
  // B, lodges 4-7, turns inward along the west side of the main lawn.
  "way/544413659": {
    grid: 4.92, origin: [-939, -264], top: 6.38,
    bodies: [
      [-26.6, -21.8, 2.4, 6.5], [-21.8, -17.65, 2.4, 7.7], [-17.65, -11.9, 0.1, 6.7],
      [-11.9, -7.9, -5.3, 6.7], [-7.9, -7.6, -6.7, 6.7], [-7.6, -6.9, -6.7, 3.5],
      [-6.9, -4.5, -9.2, 3.5], [-4.5, -0.7, -9.2, -0.25], [-0.7, 6.2, -7.3, -0.25],
      [6.2, 11.6, -9.5, -0.25], [11.6, 12.5, -5.8, -0.25], [12.5, 16.1, -4.7, 5.8],
      [16.1, 16.6, -4.7, 7.3], [16.6, 21.9, -1, 7.3], [21.9, 25.2, 1.5, 7.3],
    ],
    sheds: [
      [16.65, 22.1, 7.3, 10.4, "w", false, 3.65, 5.95],
      [5.7, 11.45, -0.25, 5.35, "w", false, 3.58, 6.02],
      [-7.6, -2.35, -0.25, 3.55, "w", false, 3.57, 5.96],
      [-19.8, -13.1, 6.7, 10.2, "w", false, 3.6, 5.95],
    ],
    windows: [
      // The February 2025 west view shows the stacked pair in the recess north of the broad projection.
      ["u", false, 25.2, 4.75, 1.37], ["w", true, -4.7, 14.45, 1.31], ["u", true, -26.6, 4.45, 1.24],
    ],
    entries: [
      { lodge: 4, face: ["u", true, 16.65, 8.2], grade: 0.74, approach: [[16.59, 8.2], [15.25, 8.2]] },
      { lodge: 5, face: ["u", true, 5.7, 1.8], grade: 0.61, approach: [[5.64, 1.8], [4.05, 1.8], [3.67, 4.02]] },
      { lodge: 6, face: ["u", false, -2.35, 1.35], grade: 0.6, approach: [[-2.29, 1.35], [-0.95, 1.35]] },
      { lodge: 7, face: ["u", false, -13.1, 8], grade: 0.36, approach: [[-13.04, 8], [-11.7, 8]] },
    ],
  },
  // C, lodges 8-10, faces north from the south perimeter.
  "way/544413655": {
    grid: 7.25, origin: [-976, -193], top: 6.72,
    bodies: [
      [-7.7, 0.75, -21.6, -9.7], [-7.7, 0.6, -9.7, 3.2], [-4.6, 0.6, 3.2, 3.5],
      [-4.6, 7.8, 3.5, 7.1], [-2.4, 7.8, 7.1, 12.9], [-0.45, 7.8, 12.9, 18.2],
    ],
    sheds: [
      [0.75, 4.6, -17.35, -9.7, "u", false, 3.8, 6.13],
      [0.6, 3.9, -2.1, 3.5, "u", false, 3.79, 6.12],
      [7.8, 11.4, 8.55, 14.6, "u", false, 3.79, 6.12],
    ],
    windows: [
      ["w", true, -21.6, -3.6, 1.48], ["u", true, -7.7, -18.7, 1.45], ["u", true, -7.7, -12.5, 1.46],
      ["u", true, -7.7, -6.6, 1.42], ["u", true, -7.7, -0.75, 1.37], ["w", false, 18.2, 4.3, 1.18],
      ["u", false, 7.8, 5.8, 1.44], ["u", false, 7.8, 16.6, 1.48],
    ],
    entries: [
      { lodge: 8, face: ["w", false, -9.7, 2.4], grade: 0.72, approach: [[2.4, -9.64], [2.4, -8.3]] },
      { lodge: 9, face: ["w", true, -2.1, 1.9], grade: 0.78, approach: [[1.9, -2.16], [1.9, -3.75], [7.09, -5.91]] },
      { lodge: 10, face: ["w", true, 8.55, 9.2], grade: 0.91, approach: [[9.2, 8.49], [9.2, 7.15]] },
    ],
  },
  // D, lodges 11-13, bends around a small open court.
  "way/544413656": {
    grid: 4.85, origin: [-956, -197], top: 5.98,
    bodies: [
      [-8.5, -5.4, -9.7, -4.6], [-5.4, 2.9, -11.9, -2], [2.9, 9.2, -11.9, -2.9],
      [2.9, 9.2, -2.9, 4.85], [9.2, 13.7, -2.9, 4.85], [-1.1, 2.9, -0.3, 4.85],
      [-6.7, 3.6, 3.3, 7.3, 6.15], [-4.7, 3.6, 7.3, 11.4, 6.15],
    ],
    sheds: [
      [-3.2, 2.75, -15.1, -11.9, "w", true, 3.02, 5.42],
      [3.6, 9.5, 4.85, 8.5, "w", false, 3.03, 5.52],
      [-4.6, 1.55, 11.4, 14.75, "w", false, 3.16, 5.77],
    ],
    windows: [
      ["u", false, 13.7, 1.05, 0.94], ["w", true, -11.9, 6.25, 0.95], ["u", true, -8.5, -7.3, 0.97],
      ["u", true, -6.7, 5.1, 0.98], ["w", false, 11.4, 2.5, 0.96], ["w", true, -2, -1.75, 0.94],
    ],
    entries: [
      { lodge: 11, face: ["u", false, 2.75, -12.9], grade: 0.09, approach: [[2.81, -12.9], [4.15, -12.9]] },
      { lodge: 12, face: ["u", false, 9.5, 6.4], grade: 0.02, approach: [[9.56, 6.4], [11, 6.4], [12.17, 8.32]] },
      { lodge: 13, face: ["u", false, 1.55, 12.55], grade: 0.01, approach: [[1.61, 12.55], [2.95, 12.55]] },
    ],
  },
  // E, lodges 14-20, steps up from the Lewis side toward the south end of the quad.
  "way/544413657": {
    grid: 4.72, origin: [-922, -167], top: 8.46,
    bodies: [
      [-41.3, -37, -8.4, -1.8, 9.06], [-37, -36.1, -7.4, -1.8, 9.06],
      [-36.1, -31.5, -7.4, 0.35, 9.06], [-31.5, -30.9, -7.4, 4.45], [-30.9, -27.2, -5.7, 4.45],
      [-28, -26.8, 4.45, 6.1], [-26.8, -19.9, 0.25, 9.05], [-19.9, -13.7, 2.08, 6.75],
      [-13.7, -12.7, 2.08, 8.85], [-12.7, -7.3, 0.6, 8.85], [-7.3, -6.15, 0.6, 6.95],
      [-6.15, -2.6, -5.3, 5.7], [-6.4, -6.15, -5.3, 0.6], [-2.6, 2.6, -6.6, 2.1],
      [2.6, 3.4, -6.6, -0.4], [3.4, 4.1, -7.35, -0.4], [4.1, 12.75, -7.35, -1.05],
      [12.75, 17.4, -8.1, -1.05], [17.4, 18.2, -9, -1.05], [18.2, 22.8, -9, -3.45],
      [22.8, 23.45, -12.55, -3.45], [23.45, 27.65, -12.55, 2.25], [27.65, 28.75, -8.6, 8.1],
      [28.75, 34.75, -2.55, 8.1, 7.56], [29.6, 34.75, 8.1, 15.35, 7.56],
      [34.75, 35, -2.55, 12.1, 7.56], [35, 36.25, 1.2, 12.1, 7.56], [36.25, 37.35, 7.1, 12.1, 7.56],
    ],
    sheds: [
      [36.25, 40.05, 2.3, 7.1, "u", false, 4.15, 7.18],
      [28.75, 33.65, -8.7, -2.55, "w", true, 5.05, 7.72],
      [11.8, 17.35, -10.85, -8.1, "w", true, 5.58, 8.02],
      [-2.6, 3.12, -9.23, -6.6, "w", true, 5.54, 8.02],
      [-12.7, -7.65, -2.65, 0.6, "w", true, 5.48, 8.02],
      [-26.8, -20.8, -2.05, 0.3, "w", true, 5.53, 8.01],
      [-37, -31.15, -10.7, -7.4, "w", true, 5.96, 8.52],
    ],
    windows: [
      ["w", false, 15.35, 32.4, 2.15], ["w", true, -12.55, 25.6, 2.9], ["w", false, -1.05, 14.55, 3.03],
      ["w", false, 5.7, -4.1, 3.01], ["w", false, 9.05, -24.2, 2.98],
      ["w", false, 0.35, -33.75, 3.3], ["u", true, -41.3, -5.4, 3.21],
      ["w", true, -8.4, -39.1, 3.35],
    ],
    entries: [
      { lodge: 14, face: ["w", true, 2.3, 37.85], grade: 0.98, approach: [[37.85, 2.24], [37.85, 0.9]] },
      { lodge: 15, face: ["u", false, 33.65, -6.5], grade: 1.97, approach: [[33.71, -6.5], [35.05, -6.5]] },
      { lodge: 16, face: ["u", true, 11.8, -8.9], grade: 2.61, approach: [[11.74, -8.9], [10.4, -8.9]] },
      { lodge: 17, face: ["u", true, -2.6, -7.4], grade: 2.54, approach: [[-2.66, -7.4], [-4, -7.4]] },
      { lodge: 18, face: ["u", true, -12.7, -1.3], grade: 2.53, approach: [[-12.76, -1.3], [-14.12, -1.3], [-14.12, -4.14]] },
      { lodge: 19, face: ["u", true, -26.8, -0.5], grade: 2.73, approach: [[-26.86, -0.5], [-28.2, -0.5]] },
      { lodge: 20, face: ["u", false, -31.15, -8.5], grade: 3.14, approach: [[-31.09, -8.5], [-29.75, -8.5]] },
    ],
  },
};

export const MAYFIELD_FITS: Readonly<Record<string, Massing>> = Object.fromEntries(
  Object.entries(MAYFIELD_BLOCKS).map(([id, def]) => [id, block(def)]),
);

/**
 * T lodges are the plan's lodge 109 as drawn: viewed from outside, the front door is on the left end of the living room bay.
 * M lodges are its mirror image (lodge 108). Read off each door and the bay it sits on.
 */
export type LodgeHand = "T" | "M";
export interface LodgeInfo { lodge: number; block: string; hand: LodgeHand; name: string }

function handOf(def: LodgeBlock, [axis, flip, station, across]: Face): LodgeHand {
  const bay = def.sheds.find(([u0, u1, w0, w1, roofAxis]) => (axis === "w" ? roofAxis === "u" : roofAxis === "w")
    && (axis === "w" ? (station === w0 || station === w1) && across > u0 && across < u1 : (station === u0 || station === u1) && across > w0 && across < w1));
  if (!bay) throw new Error(`Mayfield door at ${axis}=${station} is not on a living room bay`);
  const front: UV = bay[4] === "u" ? [bay[5] ? -1 : 1, 0] : [0, bay[5] ? -1 : 1];
  const toDoor: UV = axis === "u" ? [flip ? -1 : 1, 0] : [0, flip ? -1 : 1];
  // Turning the bay's outward normal a quarter counterclockwise, seen from above, gives (w, -u).
  return toDoor[0] * front[1] + toDoor[1] * -front[0] > 0 ? "T" : "M";
}

export const MAYFIELD_LODGES: readonly LodgeInfo[] = Object.entries(MAYFIELD_BLOCKS)
  .flatMap(([block, def]) => def.entries.map(({ lodge, face }) => ({ lodge, block, hand: handOf(def, face), name: `Mayfield lodge ${lodge}` })))
  .sort((a, b) => a.lodge - b.lodge);
