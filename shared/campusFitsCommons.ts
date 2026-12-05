import type { FeatureWindow, FittedDoor, Massing, Pavement, PavementTone, Portico, RoofTone, Slab, Volume } from "./buildingSpecs";

type Point = [number, number];

function flatOutline(outline: Point[], eave: number, bands: number[], roofColor: RoofTone = "membrane"): Volume {
  const us = outline.map(([u]) => u), ws = outline.map(([, w]) => w);
  return { u: [Math.min(...us), Math.max(...us)], w: [Math.min(...ws), Math.max(...ws)], outline, eave, bands, roof: "flat", roofColor };
}

function entranceRect(door: FittedDoor, start: number, end: number, width: number): Pick<Slab, "u" | "w"> {
  const center = door.axis === "w" ? door.w : door.u;
  const across = door.axis === "w" ? door.u : door.w;
  const sign = door.flip ? -1 : 1;
  const depth: Point = door.flip ? [center - end, center - start] : [center + start * sign, center + end * sign];
  const span: Point = [across - width / 2, across + width / 2];
  return door.axis === "w" ? { u: span, w: depth } : { u: depth, w: span };
}

function houseApproach(
  door: FittedDoor, deckWidth: number, deckDepth: number, sidewalk: number, foot: number,
): Required<Pick<Massing, "doors" | "pavements" | "slabs" | "stairs">> {
  const path = entranceRect(door, deckDepth, sidewalk + 0.4, Math.min(deckWidth, 3.1));
  const deck = entranceRect(door, -0.08, deckDepth, deckWidth);
  const rise = door.y - foot;
  return {
    doors: [door],
    slabs: [{ ...deck, y0: door.y - 0.24, h: 0.24, tone: "stone", foundation: true, facadeGrade: true }],
    pavements: [{ tone: "paving", points: [
      [path.u[0], path.w[0]], [path.u[1], path.w[0]], [path.u[1], path.w[1]], [path.u[0], path.w[1]],
    ] }],
    stairs: rise < 0.25 ? [] : [{
      u: door.axis === "w" ? door.u : door.u + deckDepth * (door.flip ? -1 : 1),
      w: door.axis === "w" ? door.w + deckDepth * (door.flip ? -1 : 1) : door.w,
      axis: door.axis, flip: door.flip, width: Math.min(deckWidth - 0.3, rise > 1.5 ? 5 : 4.6),
      rise, y0: foot, light: true, rails: rise > 0.9, brickCheeks: rise > 1.5, slopedCheeks: rise > 1.5, tread: 0.32,
    }],
  };
}

function classicalDoor(u: number, w: number, y: number, axis?: "w", flip?: boolean): FittedDoor {
  return { u, w, y, axis, flip, width: 1.85, height: 2.85, glazed: true };
}

function columns(door: FittedDoor, width: number, depth: number, eave: number, ridge: number, count: number, base = door.y): Portico {
  return { u: door.u, w: door.w, axis: door.axis, flip: door.flip, width, depth, base, eave, ridge, columns: count, cornice: true,
    oculus: base === door.y ? "fan" : "round" };
}

function pilasters(door: FittedDoor, centers: number[], y0: number, top: number): Slab[] {
  return centers.map((offset) => {
    const shifted = door.axis === "w" ? { ...door, u: door.u + offset } : { ...door, w: door.w + offset };
    return { ...entranceRect(shifted, -0.08, 0.2, 0.55), y0, h: top - y0, tone: "stone" };
  });
}

function apron(door: FittedDoor, offset: number, width: number, depth: number, tone: PavementTone): Pavement {
  const sign = door.flip ? -1 : 1;
  const points = Array.from({ length: 15 }, (_, i): Point => {
    const theta = Math.PI * i / 14;
    const outward = sign * (offset + depth * Math.sin(theta)), side = width / 2 * Math.cos(theta);
    return door.axis === "w" ? [door.u + side, door.w + outward] : [door.u + outward, door.w + side];
  });
  return { points, tone };
}

function entrySurround(door: FittedDoor): Slab[] {
  const sides = [-1, 1].map((side): Slab => {
    const offset = side * (door.width / 2 + 0.27);
    const shifted = door.axis === "w" ? { ...door, u: door.u + offset } : { ...door, w: door.w + offset };
    return { ...entranceRect(shifted, -0.035, 0.21, 0.25), y0: door.y, h: door.height + 0.3, tone: "stone" };
  });
  return [...sides, { ...entranceRect(door, -0.04, 0.28, door.width + 0.96),
    y0: door.y + door.height + 0.16, h: 0.23, tone: "stone" }];
}

function stoneBase(door: FittedDoor, width: number, low: number, top: number): Slab {
  return { ...entranceRect(door, -0.09, 0.04, width), y0: low, h: top - low, tone: "stone" };
}

function baseWindows(door: FittedDoor, offsets: number[], y: number, height: number): FeatureWindow[] {
  return offsets.map((offset) => centerSash(door.axis === "w" ? { ...door, u: door.u + offset } : { ...door, w: door.w + offset },
    y, 1.43, height));
}

function centerSash(door: FittedDoor, y: number, width: number, height: number, arch?: number): FeatureWindow {
  return { u: door.u, w: door.w, axis: door.axis, flip: door.flip, y, width, height, arch, columns: 2, profile: "sash" };
}

function mechanical(u: Point, w: Point, y0: number, eave: number): Volume {
  return { u, w, y0, eave, roof: "flat", roofColor: "membrane", solidWall: "stone" };
}

// Exterior corner stations use the plans and OSM grid. The site elevations are above each baked footprint datum.
// The East and West loggia roofs share a 17.9 m campus elevation at the Wyatt end.
const west = classicalDoor(-816.1, 375.44, 2.95);
const east = classicalDoor(-816.68, 498.72, 2.45);
const north = classicalDoor(-748.12, 385.4, 5.85, undefined, true);
const gillette = classicalDoor(-742.45, 512.8, 5.05, undefined, true);
const memorial = classicalDoor(-784.86, 533.8, 3.15, "w", true);
const hank = classicalDoor(-754.95, 638.35, 3.06, "w", true);
const stambaugh = classicalDoor(-813.58, 585.42, 1.44);
const murray = classicalDoor(-833.39, 644.35, 0.32, "w", true);
const crawford = classicalDoor(-853.2, 551.84, 3.65, "w");
const sutherland = classicalDoor(-871.12, 592, 0.29);

const westApproach = houseApproach(west, 17.8, 5.05, 8.25, 1.93);
const eastApproach = houseApproach(east, 17.8, 5.05, 8.15, 1.26);
const northApproach = houseApproach(north, 16.9, 4.4, 7.5, 5.28);
const gilletteApproach = houseApproach(gillette, 19.1, 3.55, 8.85, 3.01);
const memorialApproach = houseApproach(memorial, 18.55, 4.4, 8.2, 2.57);
const murrayApproach = houseApproach(murray, 8.2, 2.4, 8.2, 0.15);
const crawfordApproach = houseApproach(crawford, 7.5, 2.25, 5.55, 3.44);
const hankApproach = houseApproach(hank, 9, 3.5, 11.1, 2.85);
const sutherlandApproach = houseApproach(sutherland, 7.4, 2.1, 6, 0.06);
const stambaughApproach = houseApproach(stambaugh, 9, 2.2, 6.2, 0.4);

export const CAMPUS_FITS_COMMONS: Readonly<Partial<Record<string, Massing>>> = {
  // West House, mirrored in broad layout by East House.
  "way/307017788": {
    grid: 6.1, baseH: 1.2, bayWidth: 3.05,
    volumes: [
      flatOutline([[-816.1, 347.05], [-829.2, 347.05], [-829.2, 351.75], [-833.4, 351.75], [-833.4, 359.3],
        [-829.72, 359.3], [-829.72, 392.78], [-832.29, 392.78], [-832.29, 399.96], [-828.4, 399.96],
        [-828.4, 403.5], [-816.68, 403.5], [-816.68, 400.14], [-812.78, 400.14], [-812.78, 392.57],
        [-816.29, 392.57], [-816.29, 384.17], [-816.1, 384.17], [-816.1, 359.46], [-812.86, 359.46],
        [-812.86, 351.32], [-816.1, 351.32]], 13.45, [2.8, 12.8], "membrane"),
      mechanical([-826.4, -820.7], [372.5, 382.2], 13.45, 14.6),
    ],
    ...westApproach,
    slabs: [...westApproach.slabs, ...entrySurround(west)],
    pavements: [apron(west, 5.04, 17.75, 4.05, "patio")],
    porticos: [columns(west, 17.5, 4.7, 13.55, 1.85, 6)],
    loggias: [{ points: [[-822.75, 403.4], [-822.75, 406.2], [-823.6, 409], [-825.1, 411.35],
      [-827.6, 413.5], [-830.55, 415.0], [-834, 415.7], [-837.5, 415.7], [-841.35, 415.7]], width: 3.5, roofY: 7.06, rails: true }],
  },
  // North House, with a taller central upper storey above its south entrance.
  "way/307017789": {
    grid: 6.9, baseH: 2.35, bayWidth: 3.12,
    volumes: [
      flatOutline([[-730.25, 373.39], [-730.25, 361.1], [-734.2, 361.1], [-734.2, 356.98], [-747.49, 356.98],
        [-747.49, 361.23], [-750.74, 361.23], [-750.74, 369.89], [-748.12, 369.89], [-748.12, 402.31],
        [-750.68, 402.31], [-750.68, 409.37], [-746.84, 409.37], [-746.84, 412.39], [-734.37, 412.39],
        [-734.37, 409.79], [-730.57, 409.79], [-730.57, 397.5], [-733.3, 397.5], [-733.3, 373.39]],
        16.65, [3.45, 15.95], "gravel"),
      { u: [-746.0, -735.7], w: [375.3, 395.9], y0: 16.65, eave: 18.1, roof: "hip", ridge: 1.5, ridgeAlong: "w", roofColor: "gravel" },
    ],
    ...northApproach,
    slabs: [...northApproach.slabs, ...entrySurround(north)],
    porticos: [columns(north, 16.25, 3.85, 17.95, 1.65, 6)],
  },
  "way/370613542": {
    grid: 6.1, baseH: 1.0, bayWidth: 3.02,
    volumes: [
      flatOutline([[-816.68, 470.34], [-829.74, 470.34], [-829.74, 475.05], [-833.95, 475.05], [-833.95, 482.61],
        [-830.26, 482.61], [-830.26, 516.07], [-832.85, 516.07], [-832.85, 523.26], [-828.95, 523.26],
        [-828.95, 526.81], [-817.24, 526.81], [-817.24, 523.44], [-813.34, 523.44], [-813.34, 515.87],
        [-816.68, 515.87], [-816.68, 482.77], [-813.42, 482.77], [-813.42, 474.62], [-816.68, 474.62]],
        12.4, [2.4, 11.8], "gravel"),
      { u: [-830.0, -816.87], w: [482.74, 515.92], y0: 12.4, eave: 12.47, roof: "flat", solidWall: "brick", roofColor: "slate" },
      mechanical([-827.1, -822.2], [511, 517], 12.4, 13.1),
    ],
    ...eastApproach,
    slabs: [...eastApproach.slabs, ...entrySurround(east)],
    porticos: [columns(east, 17.45, 4.65, 12.55, 1.85, 6)],
    loggias: [{ points: [[-822.95, 470.55], [-822.95, 467.6], [-823.75, 464.85], [-825.3, 462.5],
      [-827.6, 460.7], [-830.5, 459.35], [-833.75, 458.75], [-837.35, 458.65], [-841.28, 458.65]], width: 3.5, roofY: 6.38, rails: true }],
  },
  // Gillette's two projecting end wings frame the central raised porch.
  "way/422234455": {
    grid: 7.2, baseH: 2.6, bayWidth: 3.18,
    volumes: [
      flatOutline([[-727.51, 488.25], [-729.31, 488.25], [-729.31, 483.58], [-743.18, 483.58], [-743.18, 488.13],
        [-745.76, 488.13], [-745.76, 498.29], [-742.45, 498.29], [-742.45, 527.38], [-745.09, 527.38],
        [-745.09, 537.71], [-742.11, 537.71], [-742.11, 541.49], [-729.16, 541.49], [-729.16, 539.55],
        [-726.14, 539.55], [-726.14, 527.75], [-729.39, 527.75], [-729.39, 498.16], [-727.51, 498.16]],
        18.4, [4.8, 17.7], "gravel"),
      mechanical([-740.1, -735.8], [529.2, 535.7], 18.4, 20.5),
      mechanical([-738.5, -735.4], [493.6, 498.1], 18.4, 19.65),
    ],
    ...gilletteApproach,
    slabs: [...gilletteApproach.slabs, ...entrySurround(gillette)],
    porticos: [columns(gillette, 18.8, 3.4, 17.6, 1.65, 6)],
  },
  "way/422239142": {
    grid: 6.0, baseH: 1.0, bayWidth: 2.98,
    volumes: [
      { u: [-803.54, -765.95], w: [533.8, 549], eave: 14.15, roof: "flat", roofColor: "gravel", bands: [2.8, 13.6] },
      mechanical([-785.1, -776.6], [542.6, 546.2], 14.15, 15.25),
    ],
    ...memorialApproach,
    slabs: [
      ...memorialApproach.slabs, ...entrySurround(memorial),
      ...[-792.56, -777.16].map((u): Slab => ({
        u: [u - 2.0, u + 2.0], w: [527.15, 527.54], h: 0.43, tone: "brick", cap: true, capTone: "stone",
      })),
    ],
    pavements: [apron(memorial, 4.39, 20.0, 5.1, "plaza")],
    porticos: [columns(memorial, 18.15, 3.65, 13.8, 1.8, 6)],
  },
  // Hank Ingram's setback upper storey runs between the two pedimented end bays.
  "way/544597172": {
    grid: 7.3, baseH: 3.75, baseTone: "stone", bayWidth: 2.92,
    volumes: [
      flatOutline([[-789.48, 639.04], [-789.48, 653.66], [-785.39, 653.66], [-785.39, 657.79],
        [-771.39, 657.79], [-771.39, 653.92], [-737.79, 653.92], [-737.79, 657.71], [-726.04, 657.71],
        [-726.04, 653.68], [-721.45, 653.68], [-721.45, 639.27], [-725.3, 639.27], [-725.3, 634.36],
        [-739.79, 634.36], [-739.79, 639.1], [-748.8, 639.1], [-748.8, 638.35], [-761.1, 638.35],
        [-761.1, 639.1], [-771.43, 639.1], [-771.43, 633.99], [-785.12, 633.99], [-785.12, 639.04]],
        19.8, [4.0, 19.1]),
      { u: [-784.5, -726.5], w: [640.48, 652.86], y0: 19.8, eave: 23.8, roof: "flat", roofColor: "membrane", bands: [23.45] },
      { u: [-784.95, -771.58], w: [634.0, 640.0], y0: 19.8, eave: 20.75, roof: "gable", ridge: 1.65, roofColor: "slate", solidWall: "brick" },
      { u: [-739.60, -725.49], w: [634.4, 640.0], y0: 19.8, eave: 20.75, roof: "gable", ridge: 1.65, roofColor: "slate", solidWall: "brick" },
      mechanical([-760.7, -751.0], [645.0, 648.6], 23.8, 24.65),
    ],
    ...hankApproach,
    pavements: [...hankApproach.pavements, apron(hank, 3.49, 11.4, 5.05, "plaza")],
    featureWindows: [...baseWindows(hank, [-4.35, 4.35], 3.2, 2.4), centerSash(hank, 6.8, 3.6, 2.86), centerSash(hank, 10.56, 3.55, 2.48), centerSash(hank, 14.17, 3.55, 2.46)],
    slabs: [
      ...hankApproach.slabs, stoneBase(hank, 12.0, 2.8, 5.9), ...entrySurround(hank),
      ...pilasters(hank, [-5.84, -3.075, 3.075, 5.84], 5.0, 18.9),
      ...pilasters({ ...hank, u: -778.27, w: 633.99 }, [-6.35, -1.34, 1.34, 6.35], 4.0, 19.55),
      ...pilasters({ ...hank, u: -732.55, w: 634.36 }, [-6.68, -1.43, 1.43, 6.68], 4.0, 19.55),
    ],
  },
  "way/544597173": {
    grid: 6.2, baseH: 2.7, bayWidth: 3.12,
    volumes: [
      flatOutline([[-813.58, 574.38], [-813.58, 569.54], [-810.39, 569.54], [-810.39, 561.94],
        [-830.91, 561.94], [-830.91, 569.34], [-828.03, 569.34], [-828.03, 602.32], [-831.14, 602.32],
        [-831.14, 609.82], [-809.59, 609.82], [-809.59, 601.19], [-812.18, 601.19],
        [-812.18, 596.45], [-813.58, 596.45]], 17.65, [4.1, 17.02]),
      mechanical([-825.7, -821.0], [588, 595], 17.65, 18.68),
    ],
    ...stambaughApproach,
    pavements: [...stambaughApproach.pavements, apron(classicalDoor(-828.03, 585.42, 0, undefined, true), 0.12, 12.1, 5.5, "plaza")],
    porticos: [columns(stambaugh, 22.1, 5.85, 18.5, 2.55, 6, 6.1)],
    slabs: [
      ...stambaughApproach.slabs, ...entrySurround(stambaugh),
      { u: [-813.64, -807.62], w: [574.52, 596.32], y0: 5.54, h: 0.56, tone: "stone" },
      { u: [-807.75, -807.43], w: [574.44, 596.4], y0: 6.03, h: 0.14, tone: "white" },
      { u: [-807.71, -807.47], w: [574.46, 596.38], y0: 5.52, h: 0.12, tone: "white" },
    ],
  },
  "way/544597174": {
    grid: 7.9, baseH: 1.1, bayWidth: 3.0,
    volumes: [
      flatOutline([[-856.02, 645.22], [-846.3, 645.22], [-846.3, 644.35], [-820.48, 644.35], [-820.48, 645.22],
        [-810.78, 645.22], [-810.78, 661.08], [-820.0, 661.08], [-820.0, 662.25], [-847.0, 662.25],
        [-847.0, 661.08], [-856.02, 661.08]], 17.45, [3.4, 16.85]),
      mechanical([-854.6, -848.7], [650.5, 656.3], 17.45, 19.4),
    ],
    ...murrayApproach,
    pavements: [...murrayApproach.pavements, apron(murray, 2.39, 12.2, 6.8, "plaza")],
    featureWindows: [...baseWindows(murray, [-5.89, -3.02, 3.02, 5.89], 0.8, 2.04), centerSash(murray, 4.2, 3.25, 12.03)],
    slabs: [...murrayApproach.slabs, stoneBase(murray, 15.85, 0.11, 3.87), ...entrySurround(murray),
      ...pilasters(murray, [-12.55, -10.04, -4.30, 4.30, 10.04, 12.55], 4.2, 17.4)],
  },
  "way/544597175": {
    grid: 6.1, baseH: 4.0, baseTone: "stone", bayWidth: 3.03,
    volumes: [
      flatOutline([[-876.1, 536.0], [-865.5, 536.0], [-865.5, 534.55], [-841.0, 534.55], [-841.0, 535.97],
        [-830.27, 535.97], [-830.27, 550.13], [-840.95, 550.13], [-840.95, 551.84], [-865.35, 551.84],
        [-865.35, 550.15], [-876.1, 550.15]], 20.5, [5.8, 19.85], "slate"),
      mechanical([-875.9, -870.85], [541.15, 546.35], 20.5, 23.15),
    ],
    ...crawfordApproach,
    pavements: [...crawfordApproach.pavements, apron(crawford, 2.24, 11.0, 4.15, "plaza")],
    featureWindows: [
      ...baseWindows(crawford, [-9.1, -6.13, 6.13, 9.1], 4.23, 1.98),
      ...[7.8, 11.16, 14.53, 17.9].map((y) => centerSash(crawford, y, 2.12, 1.92)),
    ],
    slabs: [...crawfordApproach.slabs, stoneBase(crawford, 23.7, 3.43, 7.15), ...entrySurround(crawford),
      ...pilasters(crawford, [-11.85, -9.10, -3.00, 3.10, 9.20, 11.85], 7.15, 20.45)],
  },
  "way/544597176": {
    grid: 6.6, baseH: 1.1, bayWidth: 3.05,
    volumes: [
      flatOutline([[-890.51, 568.43], [-890.51, 576.19], [-887.5, 576.19], [-887.5, 608.13], [-890.46, 608.13],
        [-890.46, 615.95], [-869.35, 615.95], [-869.35, 607.51], [-872.36, 607.51], [-872.36, 600.2],
        [-871.12, 600.2], [-871.12, 583.8], [-872.36, 583.8], [-872.36, 576.21], [-869.77, 576.21],
        [-869.77, 568.43]], 17.3, [3.8, 16.69]),
      { u: [-877.0, -871.12], w: [583.8, 600.2], y0: 17.3, eave: 17.48, roof: "gable", ridge: 1.92, ridgeAlong: "u", roofColor: "slate", solidWall: "stone" },
      mechanical([-883.0, -878.0], [609.1, 614.85], 17.3, 19.7),
    ],
    ...sutherlandApproach,
    pavements: [...sutherlandApproach.pavements, apron(sutherland, 2.09, 7.7, 3.8, "plaza")],
    featureWindows: [...baseWindows(sutherland, [-6.1, -3.27, 3.27, 6.1], 0.75, 2.08), centerSash(sutherland, 3.96, 2.3, 2.27), centerSash(sutherland, 7.52, 2.3, 2.15),
      centerSash(sutherland, 10.98, 2.3, 2.15), centerSash(sutherland, 14.4, 2.3, 2.15)],
    slabs: [...sutherlandApproach.slabs, stoneBase(sutherland, 16.1, 0.06, 3.69), ...entrySurround(sutherland),
      ...pilasters(sutherland, [-7.8, -4.92, -1.64, 1.64, 4.92, 7.8], 4.2, 17.25)],
  },
};
