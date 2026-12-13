import type { Massing, Pavement, Ramp, Slab, Volume } from "./buildingSpecs";

// OSM way/544413702. The field is on the low-u side, 21st Avenue on the high-u side.
// North is the low-w end. The 1990 published plan places six piers and two recessed
// vestibules on the field side. Heights use class-6 roof returns above the baked datum.
const north = -14.4, south = 67.1;
const field = 189.55, lobby = 194.1;
const landing = 3.84, beam = 8.4, balcony = 13.0, cornice = 17.9;
const piers = [11.7, 19.0, 26.3, 33.6, 40.9, 48.2];
const vestibules = [15.2, 44.7];

function block(u: Volume["u"], w: Volume["w"], eave: number, options: Partial<Volume> = {}): Volume {
  return { u, w, eave, roof: "flat", roofColor: "bronze", bands: [], ...options };
}

function slab(u: Slab["u"], w: Slab["w"], y0: number, h: number, tone: Slab["tone"]): Slab {
  return { u, w, y0, h, tone };
}

const roofBoxes: Volume[] = [
  block([204.6, 216.5], [8.5, 55.0], 24.0, { y0: 19.75, solidWall: "towerConcrete", roofColor: "membrane" }),
  block([206.4, 216.3], [20.7, 39.9], 25.0, { y0: 24.0, solidWall: "towerConcrete", roofColor: "membrane" }),
  block([209.4, 213.3], [9.0, 12.2], 27.45, { y0: 24.0, solidWall: "towerConcrete", roofColor: "membrane" }),
  block([209.8, 212.8], [50.0, 53.3], 27.45, { y0: 24.0, solidWall: "towerConcrete", roofColor: "membrane" }),
];

// Each half of the building has end walls flanking the narrower atrium.
// The green-field office wing rises in three tiers. The lower street grade
// exposes an additional storey on the laboratory wing.
const volumes: Volume[] = [
  block([field, 200.4], [north, 10.8], beam, { facade: "brick_wilson" }),
  block([field, 200.4], [49.1, south], beam, { facade: "brick_wilson" }),
  block([lobby, 200.4], [10.8, 49.1], balcony, { floors: 3 }),
  block([field, 200.4], [north, 10.8], balcony, { y0: beam, floors: 1 }),
  block([field, 200.4], [49.1, south], balcony, { y0: beam, floors: 1 }),
  block([field + 0.75, 200.4], [north, south], cornice, { y0: balcony, floors: 1 }),
  block([200.4, 205.0], [-9.9, 63.6], 18.0, { facade: "brick_wilson", floors: 4 }),
  block([205.0, 219.2], [-9.9, 63.6], 20.0, { floors: 5 }),
  block([210.0, 219.2], [-14.9, -9.9], 20.0, { floors: 5 }),
  block([211.3, 219.2], [63.6, 67.25], 20.0, { floors: 5 }),
  ...roofBoxes,
  // The three transverse lights are visible in both leaf-off aerials. Their peaks
  // register at 21.4, 21.4 and 21.0 m in the classified roof scan.
  ...[17.0, 32.0, 46.4].map((w, i): Volume => ({
    u: [196.1, 205.15], w: [w - 2.25, w + 2.25],
    roof: "gable", y0: 17.91, eave: 20.55, ridge: i === 2 ? 0.55 : 0.95,
    ridgeAlong: "u", solidWall: "towerConcrete", roofColor: "sage", smoothRoof: true,
  })),
];

// The broad lower and middle piers carry two lintels below the deep pale eave.
const stonework: Slab[] = [];
for (const w of piers) {
  stonework.push(slab([188.95, 190.65], [w - 0.83, w + 0.83], landing, beam - landing, "limestone"));
  stonework.push(slab([189.45, 190.35], [w - 0.47, w + 0.47], beam, balcony - beam, "limestone"));
  // Lanterns hung off the field piers in the published detail: bracket, cap,
  // glazed body and foot. Each stays inside the width of its supporting pier.
  const light = landing + 2.35;
  stonework.push(
    slab([188.63, 189.0], [w - 0.05, w + 0.05], light + 0.46, 0.09, "iron"),
    slab([188.48, 188.81], [w - 0.16, w + 0.16], light + 0.37, 0.11, "iron"),
    slab([188.52, 188.77], [w - 0.12, w + 0.12], light, 0.37, "towerGlassPale"),
    slab([188.49, 188.80], [w - 0.14, w + 0.14], light - 0.08, 0.08, "iron"),
  );
  for (let y = landing + 0.5; y < beam - 0.4; y += 0.48) {
    stonework.push(slab([188.91, 190.68], [w - 0.86, w + 0.86], y, 0.09, "stone"));
  }
}

for (const w of [north + 1.55, 9.5, 50.45, south - 1.55]) {
  stonework.push(slab([field - 0.18, field + 0.08], [w - 1.5, w + 1.5], 0, beam, "limestone"));
  for (let y = landing + 0.3; y < beam - 0.4; y += 0.48) {
    stonework.push(slab([field - 0.26, field - 0.15], [w - 1.5, w + 1.5], y, 0.09, "stone"));
  }
}

// From the lawn, the eave shows daylight between diagonal brackets and the soffit.
const corniceBrackets: Ramp[] = [];
for (let w = north + 1.2; w < south; w += 3.64) {
  corniceBrackets.push({ u: [188.4, field + 0.79], w: [w - 0.13, w + 0.13],
    y: [cornice - 0.22, cornice - 1.26], canopyThickness: 0.25, tone: "limestone" });
}

// The 2026 leaf-off orthophoto shows a single parking row facing the drive aisle.
// Paint and asphalt occupy adjoining strips, so they follow the same terrain planes.
function courtStrip(u0: number, u1: number, w0: number, w1: number, tone: "deck" | "white"): Pavement {
  return { tone, points: [[u0, w0], [u1, w0], [u1, w1], [u0, w1]] };
}

const parkingRow: Pavement[] = [];
const stallStart = 1.8, stallWidth = 2.75, stripe = 0.10;
for (let i = 0; i < 21; i++) {
  const w = stallStart + i * stallWidth;
  parkingRow.push(
    courtStrip(233.0, 238.4, w, w + stripe, "white"),
    courtStrip(233.0, 238.4, w + stripe, w + stallWidth, "deck"),
  );
}

// Two exposed fans on the central rooftop plant are visible in the county aerial.
// Their guards are shallow roof fixtures. The openings have clipped corners.
const fanGuards: Volume[] = [];
const fanDetails: Slab[] = [];
for (const u of [208.9, 213.3]) {
  const w = 34.3, radius = 1.48, y = 25.12;
  const outline: [number, number][] = Array.from({ length: 12 }, (_, i) => {
    const angle = 2 * Math.PI * i / 12;
    return [u + radius * Math.cos(angle), w + radius * Math.sin(angle)];
  });
  fanGuards.push(block([u - radius, u + radius], [w - radius, w + radius], y, {
    outline, y0: 25.0, solidWall: "towerConcrete", roofColor: "slate",
  }));
  for (const turn of [0, 45, 90, 135]) {
    fanDetails.push({ ...slab([u - radius, u + radius], [w - 0.075, w + 0.075], y, 0.07, "iron"), turn });
  }
  fanDetails.push(slab([u - 0.21, u + 0.21], [w - 0.21, w + 0.21], y + 0.07, 0.08, "towerConcrete"));
}

export const WILSON: Massing = {
  grid: 58.9, baseH: 0, bayWidth: 3.64,
  volumes: [...volumes, ...fanGuards],
  ramps: corniceBrackets,
  featureWindows: [
    // The small round light on the northwest return faces across the end of the lawn wing.
    { u: 195.35, w: north, axis: "w", flip: true, y: 7.0, width: 0.90, height: 0.90, round: true, columns: 1 },
  ],
  slabs: [
    ...fanDetails,
    ...stonework,
    ...vestibules.flatMap(w => [
      slab([lobby - 0.24, lobby + 0.02], [w - 2.12, w + 2.12], landing + 2.78, 0.17, "limestone"),
      ...[-2.01, 2.01].map(offset =>
        slab([lobby - 0.16, lobby + 0.02], [w + offset - 0.08, w + offset + 0.08], landing, 2.78, "limestone")),
    ]),
    slab([188.1, 191.0], [north - 0.25, south + 0.25], cornice - 0.3, 0.55, "limestone"),
    slab([field - 0.18, 191], [north, south], balcony - 0.18, 0.25, "limestone"),
    slab([189, 194.2], [10.7, 49.2], beam - 0.48, 0.55, "limestone"),
    slab([189.45, 194.2], [10.7, 49.2], balcony - 0.35, 0.35, "limestone"),
    slab([field - 0.08, field + 0.06], [north, 10.8], beam - 0.5, 0.55, "limestone"),
    slab([field - 0.08, field + 0.06], [49.1, south], beam - 0.5, 0.55, "limestone"),
    // Limestone plinth conceals the footing along the two field-end walls.
    slab([field - 0.16, field + 0.12], [north, 10.8], 0, landing + 0.44, "limestone"),
    slab([field - 0.16, field + 0.12], [49.1, south], 0, landing + 0.44, "limestone"),
    // The section and roof scan show a clerestory over the longitudinal atrium.
    slab([200.3, 205.1], [8.2, 56.4], 17.97, 2.32, "towerGlass"),
    slab([200.2, 205.2], [8.15, 56.45], 20.29, 0.15, "deck"),
  ],
  pavements: [
    // Join the northwest fork and the south crosswalk to the ends of the portico.
    { tone: "paving", points: [[181.9, 7.9], [183.5, 6.5], [187.4, 10.2], [190.6, 10.8], [190.6, 12.0], [186.0, 12.1]] },
    { tone: "paving", points: [[184.5, 48.8], [186.9, 48.8], [187.0, 59.6], [188.2, 60.2], [187.5, 61.8], [184.5, 61.6]] },
    // 21st Avenue court, with the apron tapering into the existing service drive.
    courtStrip(223.1, 233.0, -8.5, 66.0, "deck"),
    ...parkingRow,
    courtStrip(233.0, 238.4, -8.5, stallStart, "deck"),
    courtStrip(233.0, 238.4, stallStart + 21 * stallWidth, 66.0, "deck"),
    { tone: "deck", points: [[223.1, 66], [238.4, 66], [238.4, 69.45], [231.3, 73.2], [225.7, 73.2], [223.1, 70.6]] },
    { points: [[186.1, 10.8], [lobby, 10.8], [lobby, 49.1], [186.1, 49.1]], y: landing, tone: "paving", foundation: true },
  ],
  doors: vestibules.map(w => ({ u: lobby, w, y: landing, width: 2.05, height: 2.68, flip: true, glazed: true, storefront: true })),
};
