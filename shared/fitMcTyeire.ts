import type { Boulder, FeatureWindow, GroundPaint, Massing, ParapetGable, Slab, Volume } from "./buildingSpecs";

// IMG_5718, looking west into the east court. The roof returns put the tower on
// the northern inside corner where the two dorm ranges join.
const copper = {
  roof: "gable", roofColor: "verdigris", fineSeams: true, gableTone: "divinityBrick",
  facade: "brick_divinity_plain", bands: [], eaveOver: 0.12, gableTrim: 0.035, floors: 2,
} as const satisfies Partial<Volume>;
const wings = [
  { south: -518.2, north: -506.6, west: -6.3, east: 42.25, eave: 7.12, ridge: 2.33, foot: 0.65, deck: 1.62 },
  { south: -477.36, north: -468.1, west: -4.77, east: 41.04, eave: 7.28, ridge: 2.19, foot: 1.02, deck: 1.63 },
];
const tower = { u: -480.52, w: 18.45, eave: 10.38, ridge: 2.03 };
const gables: ParapetGable[] = [];
const windows: FeatureWindow[] = [];
const trim: Slab[] = [];
const sash = {
  width: 0.74, height: 1.89, columns: 1, trim: 0.062, profile: "sash", trimTone: "bensonTrim",
} as const;
const shoulders = { above: 0.19, apex: 0.14, kneeler: [1.11, 0.67] as [number, number], tone: "divinityBrick" } as const;
for (const { south, north, west, east, eave, ridge, deck } of wings) {
  const u = (south + north) / 2;
  for (const w of [east, west]) {
    const flip = w === west;
    const side = flip ? -1 : 1;
    gables.push({ ...shoulders, u, w, width: north - south - (south < -500 ? 1.65 : 0), axis: "w", flip, eave, rise: ridge });
    // The lower steps and the two dark ventilation slots are common to both ends.
    for (const sign of [-1, 1]) {
      const edge = sign < 0 ? south : north;
      const pier = edge + sign * 0.39;
      const vent = u + sign * 0.32;
      trim.push(
        { u: [pier - 0.4, pier + 0.4], w: [w - 0.43, w + 0.43], y0: -0.45, h: eave + 0.65, tone: "divinityBrick" },
        { u: [pier - 0.43, pier + 0.43], w: [w - 0.46, w + 0.46], y0: eave + 0.2, h: 0.09, tone: "stone" },
      );
      if (south < -500) {
        const mid = edge - sign * 0.41;
        trim.push(
          { u: [mid - 0.46, mid + 0.46], w: [w - 0.31, w + 0.31], y0: eave - 0.76, h: 1.19, tone: "divinityBrick" },
          { u: [mid - 0.49, mid + 0.49], w: [w - 0.34, w + 0.34], y0: eave + 0.43, h: 0.09, tone: "stone" },
        );
      }
      windows.push({ u: vent, w: w + side * 0.14, axis: "w", flip, y: eave + 0.05, width: 0.42, height: 1.55,
        arch: 0.21, columns: 1, trimTone: "iron", glassTone: "divinityDark", trim: 0.03 });
    }
    windows.push({ ...sash, u, w, axis: "w", flip, width: 1.36, height: 1.53, columns: 2, y: deck + 3.17 });
    // Juliet railing with its own sill, panel and projecting drip ledge.
    const face = w + side * 0.115;
    trim.push(
      { u: [u - 0.65, u + 0.65], w: [face - 0.05, face + 0.05], y0: deck + 2.27, h: 0.9, tone: "white" },
      { u: [u - 1.02, u + 1.02], w: [w - 0.36, w + 0.36], y0: deck + 2.15, h: 0.12, tone: "stone" },
    );
  }
  // Triplets along the court, with a single sash interleaved towards each end.
  for (const face of [north, south]) {
    const flip = face === south;
    const inside = face === -477.36 || face === -506.6;
    const bays = inside ? [24.19, 28.55, 32.87, 37.27] : [-1.84, 2.4, 6.65, 19.59, 23.96, 28.36, 32.75, 37.14];
    for (const w of bays) for (const d of [-1.03, 0, 1.03]) {
      for (const y of [1.28, 4.78]) windows.push({ ...sash, u: face, w: w + d, flip, y });
    }
    if (inside) for (const w of [-1.94, 2.24, 5.96]) for (const d of [-0.55, 0.55]) {
      for (const y of [1.28, 4.78]) windows.push({ ...sash, u: face, w: w + d, flip, y });
    }
    if (!inside) for (const w of [10.65, 11.9, 13.15, 14.4, 15.65]) {
      for (const y of [1.28, 4.78]) windows.push({ ...sash, u: face, w, flip, y });
    }
    // Downpipes at regular breaks between room groups.
    for (const w of [0.29, 26.37, 34.99]) {
      const out = face + (flip ? -0.05 : 0.05);
      trim.push({ u: [out - 0.06, out + 0.06], w: [w - 0.055, w + 0.055], y0: 0, h: eave, tone: "buttrickBronze" });
    }
  }
}

// East dining-room addition: shallow arches below the standing seam lean-to.
// The pairs and triples above it are narrower than the arched bays.
for (let i = 0; i < 7; i++) {
  const u = -504.94 + i * 3.24;
  windows.push({ u, w: 21.39, axis: "w", y: 1.03, width: 2.63, height: 2.72, arch: 0.36,
    columns: 3, trim: 0.09, trimTone: "bensonTrim", glassTone: "olinGlass", transomFraction: 0.74 });
  for (const d of (i % 2 ? [-0.49, 0.49] : [-0.93, 0, 0.93])) {
    windows.push({ ...sash, u: u + d, w: 18.7, axis: "w", y: 4.97, height: 1.77 });
  }
}
for (const u of [-499.54, -496.52, -493.5, -490.48, -487.46, -484.44]) {
  for (const d of [-0.54, 0.54]) for (const y of [1.26, 4.82]) {
    windows.push({ ...sash, u: u + d, w: 7.13, axis: "w", flip: true, y });
  }
}

for (const axis of ["u", "w"] as const) {
  const front = axis === "w";
  const centre = front ? { u: tower.u, w: 21.37 } : { u: -483.68, w: tower.w };
  const facing = { axis, flip: !front };
  gables.push({ ...shoulders, ...centre, ...facing, eave: tower.eave, rise: tower.ridge, width: front ? 6.32 : 5.84, kneeler: [0.8, 0.38] });
  windows.push({ u: centre.u - (front ? 0 : 0.14), w: centre.w + (front ? 0.14 : 0), ...facing,
    y: 10.28, width: 0.46, height: 1.46, arch: 0.22, columns: 1, trimTone: "iron", glassTone: "divinityDark" });
  for (const d of [-1.12, 0, 1.12]) for (const y of [5.18, 7.84]) {
    if (!front && (d < 0 || (d === 0 && y < 7))) continue;
    windows.push({ ...sash, ...facing, u: centre.u + (front ? d : 0), w: centre.w + (front ? 0 : d), y, height: 1.81 });
  }
}

// The boulders and painted stalls follow the Garland approach in IMG_5718.
// Spacing behind the parked cars and the west-court service side are estimates.
const court: GroundPaint[] = [
  { points: [[-505.5, 24.64], [-479.6, 24.64], [-479.6, 56.5], [-487.2, 56.5], [-487.2, 63.9],
    [-494.2, 63.9], [-494.2, 56.5], [-505.5, 56.5]], tone: "deck", layer: 0, paved: true },
];
for (const u of [-503.1, -485.15]) for (let i = 0; i < 10; i++) {
  const w = 29.05 + i * 2.78;
  court.push({ points: [[u, w], [u + 5.3, w], [u + 5.3, w + 0.1], [u, w + 0.1]], tone: "white", layer: 1 });
}

// Stair-stepped return rises above the north roof into the tower.
for (const [i, top] of [10.03, 9.37, 8.71].entries()) {
  const u = -477.36 + i * 0.68;
  trim.push(
    { u: [u, u + 0.68], w: [20.92, 21.37], y0: 7.2, h: top - 7.2, tone: "divinityBrick" },
    { u: [u, u + 0.71], w: [20.89, 21.4], y0: top, h: 0.09, tone: "stone" },
  );
}
// Keep the driveway open between the curb runs.
for (const [a, b] of [[-505.5, -494.2], [-487.2, -479.6]] as const) {
  for (let u = a; u < b; u += 1.25) {
    trim.push({ u: [u, Math.min(u + 1.25, b)], w: [56.42, 56.64], h: 0.18, onGround: true, tone: "patio" });
  }
}
// Tactile strip on the court-side sidewalk at the driveway mouth.
for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) {
  const u = -494.65 + j * 0.14, w = 64.2 + i * 0.14;
  trim.push({ u: [u, u + 0.05], w: [w, w + 0.05], y0: 1.321, h: 0.019, tone: "recYellow" });
}
const lamp = Array.from({ length: 12 }, (_, i): [number, number] =>
  [-500.3 + 0.42 * Math.cos(i * Math.PI / 6), 23.6 + 0.42 * Math.sin(i * Math.PI / 6)]);

export const MCTYEIRE: Massing = {
  grid: 6.2, baseH: 0, closedEaves: true,
  volumes: [
    { u: [-500.72, -499.88], w: [23.18, 24.02], outline: lamp, roof: "flat", y0: 5.72, eave: 5.81,
      solidWall: "towerConcrete", turretRoof: [[0.07, 1, "iron"], [0.15, 0, "iron"]] },
    ...wings.map(({ south, north, west, east, eave, ridge }): Volume => ({
      ...copper, u: [south, north], w: [west, east], eave, ridge, ridgeAlong: "w",
    })),
    { ...copper, u: [-506.6, -477.36], w: [9.49, 18.7], eave: 7.26, ridge: 2.22, ridgeAlong: "u" },
    { ...copper, u: [-501.72, -481.68], w: [7.13, 9.49], eave: 7.24, roof: "flat" },
    { ...copper, u: [-506.6, -483.68], w: [18.7, 21.39], roof: "flat", eave: 4.9, slopeW: -0.83, smoothRoof: false, floors: 1 },
    { ...copper, u: [-483.68, -477.36], w: [15.53, 21.37], eave: tower.eave, ridge: tower.ridge, ridgeAlong: "w", floors: 3 },
    { ...copper, u: [-482.76, -478.28], w: [21.37, 24.71], eave: 4.26, ridge: 1.41, ridgeAlong: "w", floors: 1 },
    { ...copper, u: [-481.68, -477.36], w: [9.49, 10.26], roof: "flat", eave: 3.56, floors: 1 },
  ],
  parapetGables: [
    ...gables,
    { ...shoulders, u: tower.u, w: 24.71, axis: "w", width: 4.48, eave: 4.26, rise: 1.41, kneeler: [0.44, 0.42], foot: 0.04 },
  ],
  doors: [
    { name: "McTyeire Hall", u: tower.u, w: 24.71, axis: "w", y: 0.81, width: 2.56, height: 3.14, arch: 1.1, pointed: true, glazed: true },
    ...wings.map(({ south, north, east, deck }) => ({ u: (south + north) / 2, w: east, y: deck, axis: "w" as const, width: 1.25, height: 2.08, visual: false as const })),
  ],
  featureWindows: windows,
  stairs: wings.map(({ south, north, east, foot, deck }) => ({
    u: (south + north) / 2 + 0.67, w: east + 0.86, width: 1.62, minW: 1.62,
    y0: foot, rise: deck - foot,
    brickCheeks: true, slopedCheeks: true, cheekHeight: 0, cheekWidth: 0.17,
    cheekTone: "divinityBrick", rails: true, landing: 0.18, tread: 0.34,
  })),
  slabs: [
    ...trim,
    { u: [-500.37, -500.23], w: [23.53, 23.67], y0: 0, h: 5.76, tone: "iron" },
    { u: [-500.44, -500.16], w: [23.46, 23.74], y0: 5.55, h: 0.18, tone: "bensonTrim" },
    { u: [-499.3, -497.4], w: [22.38, 22.86], y0: 1, h: 0.08, tone: "door", sit: { face: "+w", height: 0.47 } },
    { u: [-499.3, -497.4], w: [22.33, 22.4], y0: 1.17, h: 0.31, tone: "door" },
    ...[-499.12, -497.69].map((u): Slab => ({ u: [u, u + 0.11], w: [22.35, 22.78], y0: 0.53, h: 0.52, tone: "iron" })),
    { u: [-494.73, -494.12], w: [64.13, 65.87], y0: 1.302, h: 0.02, tone: "pergolaYellow" },
    ...wings.flatMap(({ south, north, east, deck }): Slab[] => {
      const u = (south + north) / 2;
      // Wood service leaf and dark pull under the balcony, with the same
      // threshold and width as the interactive door at this end of the wing.
      return [
        { u: [u - 0.97, u + 0.67], w: [east, east + 1.67], y0: 0, h: deck, tone: "divinityBrick", foundation: true, facadeGrade: true },
        { u: [u - 0.69, u + 0.69], w: [east, east + 0.08], y0: deck, h: 2.13, tone: "bensonDark" },
        { u: [u - 0.625, u + 0.625], w: [east, east + 0.105], y0: deck, h: 2.08, tone: "door" },
        { u: [u + 0.47, u + 0.51], w: [east + 0.105, east + 0.18], y0: deck + 0.91, h: 0.21, tone: "iron" },
      ];
    }),
    { u: [-485.21, -484.11], w: [15.21, 16.33], y0: 7.2, h: 4.8, tone: "divinityBrick" },
    { u: [-485.35, -483.97], w: [15.07, 16.47], y0: 12, h: 0.15, tone: "stone" },
  ],
  fences: wings.flatMap(({ south, north, east, west, deck }): NonNullable<Massing["fences"]> => {
    const u = (south + north) / 2;
    return [
      { points: [[u + 0.67, east + 1.63], [u - 0.94, east + 1.63], [u - 0.94, east]], height: 0.9, pitch: 0.19, y: deck },
      ...[east + 0.31, west - 0.31].map((w): NonNullable<Massing["fences"]>[number] => ({
        points: [[u - 0.94, w], [u + 0.94, w]], height: 0.88, pitch: 0.18, y: deck + 2.27,
      })),
    ];
  }),
  boulders: [-524.6, -522.2, -518.7, -515.2, -511.65, -508.7, -505.2, -501.3, -498.7].map((u, i): Boulder => ({
    u, w: 61.72 + 0.31 * Math.cos(i * 2), size: [1.15 + i % 3 * 0.17, 0.47 + i % 2 * 0.13, 0.82],
    turn: i * 29, kind: i % 3 ? "limestone" : "granite", seed: i + 431,
  })),
  ramps: [{ u: [-496.25, -494.12], w: [64.1, 65.9], y: [1.345, 1.302], tone: "patio", foundation: true }, { u: [-481.85, -479.19], w: [24.71, 27.64], axis: "w", y: [0.81, 0.63], foundation: true, tone: "patio" }],
  groundPaint: court,
};
