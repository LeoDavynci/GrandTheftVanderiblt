import type { FittedDoor, Massing, Pavement, Slab, Volume } from "./buildingSpecs";

type Span = [number, number];
type Axis = "u" | "w";

interface Wing {
  run: Span;
  depth: Span;
  bays: number;
  levels: 2 | 3;
  eave: number;
  grade: number;
  apronOutside?: number;
}

function rectangularPart(axis: Axis, depth: Span, run: Span): Pick<Volume, "u" | "w"> {
  return axis === "u" ? { u: depth, w: run } : { u: run, w: depth };
}

function position(axis: Axis, depth: number, run: number): [number, number] {
  return axis === "u" ? [depth, run] : [run, depth];
}

function span(center: number, width: number): Span {
  return [center - width / 2, center + width / 2];
}

// The low decks sit behind masonry piers and deep concrete fascia. The upper
// houses keep the stepped OSM perimeter and the two flat roof terraces seen in LiDAR.
const recess = 0.94;
const fasciaHeight = 0.53;
const floorHeight = 3.06;
const landingThickness = 0.17;

function slab(axis: Axis, depth: Span, run: Span, y0: number, h: number, tone: Slab["tone"]): Slab {
  return { ...rectangularPart(axis, depth, run), y0, h, tone };
}

function window(axis: Axis, face: number, sign: number, center: number, y: number, width: number, height: number): Slab[] {
  const depth = (out: number): Span => sign < 0 ? [face - out, face + 0.025] : [face - 0.025, face + out];
  return [
    slab(axis, depth(0.045), span(center, width), y, height, "iron"),
    ...[-1, 1].map((side) => slab(axis, depth(0.071), span(center + side * width / 4, width / 2 - 0.085), y + 0.055, height - 0.11, "glass")),
  ];
}

function wingParts(axis: Axis, wing: Wing, entryBay?: number): { volumes: Volume[]; slabs: Slab[]; pavements: Pavement[] } {
  const { run, depth, levels, eave, grade, bays } = wing;
  const [front, rear] = depth;
  const firstCeiling = eave - (levels - 1) * floorHeight;
  const fasciaBottom = firstCeiling - fasciaHeight;
  const pierWidth = 0.47;
  const pitch = (run[1] - run[0]) / bays;
  const volumes: Volume[] = [
    { ...rectangularPart(axis, [front + recess, rear - recess], run), eave: fasciaBottom, roof: "flat", roofColor: "gravel", bands: [] },
    { ...rectangularPart(axis, depth, run), y0: firstCeiling, eave, roof: "flat", roofColor: "gravel", bands: [] },
  ];
  const slabs: Slab[] = [
    slab(axis, [front - 0.06, front + recess + 0.03], run, fasciaBottom, fasciaHeight, "patio"),
    slab(axis, [rear - recess - 0.03, rear + 0.06], run, fasciaBottom, fasciaHeight, "patio"),
  ];
  for (let i = 0; i <= bays; i++) {
    const center = run[0] + pitch * i;
    const pier: Span = [Math.max(run[0], center - pierWidth / 2), Math.min(run[1], center + pierWidth / 2)];
    volumes.push(
      { ...rectangularPart(axis, [front, front + recess + 0.02], pier), eave: fasciaBottom, roof: "flat", bands: [] },
      { ...rectangularPart(axis, [rear - recess - 0.02, rear], pier), eave: fasciaBottom, roof: "flat", bands: [] },
    );
  }
  for (let i = 0; i < bays; i++) {
    const center = run[0] + pitch * (i + 0.5);
    const opening = Math.min(pitch - 0.85, levels === 2 ? 2.65 : 4.16);
    const groundGlazing = Math.min(2.2, fasciaBottom - grade - 0.13);
    if (levels === 2) {
      const side = i % 2 === 0 ? 1 : -1;
      const wall = front + recess;
      const entry = i === entryBay;
      // Mirror the separate dark door and sidelight between adjacent brick piers.
      const light = center + side * (entry ? 1.24 : 0.67);
      slabs.push(...window(axis, wall, -1, light, grade + 0.35, 0.8, Math.min(1.8, groundGlazing - 0.27)));
      if (!entry) {
        slabs.push(slab(axis, [wall - 0.08, wall + 0.02], span(center - side * 0.43, 1.02), grade + 0.08, groundGlazing, "iron"));
      }
    } else {
      slabs.push(...window(axis, front + recess, -1, center, grade + 0.08, opening, groundGlazing));
    }
    slabs.push(...window(axis, rear - recess, 1, center, Math.max(0.31, grade - 0.52), opening, Math.min(2.31, groundGlazing + 0.2)));
    for (let level = 1; level < levels; level++) {
      const top = firstCeiling + level * floorHeight;
      const width = Math.min(2.3, opening);
      const centers = levels === 2 ? [center] : [center - pitch * 0.23, center + pitch * 0.23];
      for (const station of centers) {
        for (const [face, sign] of [[front, -1], [rear, 1]] as const) {
          slabs.push(...window(axis, face, sign, station, top - 1.78, width, 1.08));
          const cap: Span = sign < 0 ? [face - 0.09, face] : [face, face + 0.09];
          slabs.push(slab(axis, cap, span(station, width + 0.36), top - 0.7, 0.44, "patio"));
        }
      }
    }
  }
  const pavement = (d: Span): Pavement => ({ points: [position(axis, d[0], run[0]), position(axis, d[1], run[0]), position(axis, d[1], run[1]), position(axis, d[0], run[1])], tone: "patio" });
  return { volumes, slabs, pavements: [pavement([front - (wing.apronOutside ?? 0.38), front + recess]), pavement([rear - recess, rear + 0.95])] };
}

function chaffin(
  grid: number, axis: Axis, wings: readonly [Wing, Wing], entry: { wing: 0 | 1; bay: number; threshold: number; walkDepth: number },
  extra: Pick<Massing, "volumes" | "slabs"> = { volumes: [] },
): Massing {
  const parts = wings.map((wing, index) => wingParts(axis, wing, index === entry.wing ? entry.bay : undefined));
  const wing = wings[entry.wing];
  const center = wing.run[0] + (entry.bay + 0.5) * (wing.run[1] - wing.run[0]) / wing.bays;
  const front = wing.depth[0];
  const wall = front + recess;
  const [u, w] = position(axis, wall, center);
  const door: FittedDoor = { u, w, y: entry.threshold, width: 1.44, height: 2.08, axis, flip: true, visual: false };
  const landing = {
    ...slab(axis, [front - 0.4, wall + 0.025], span(center, 2.08), entry.threshold - landingThickness, landingThickness, "patio"),
    facadeGrade: true,
  };
  // Keep the dark leaf aligned with the game entrance at the recessed wall.
  const leaf = slab(axis, [wall - 0.15, wall - 0.071], span(center, door.width), entry.threshold, door.height, "iron");
  return {
    grid, baseH: 0,
    volumes: [...parts.flatMap((part) => part.volumes), ...extra.volumes],
    slabs: [...parts.flatMap((part) => part.slabs), ...(extra.slabs ?? []), landing, leaf],
    pavements: parts.flatMap((part) => part.pavements),
    walks: [{ points: [position(axis, entry.walkDepth, center), position(axis, front - 0.26, center)], width: 1.62 }],
    doors: [door],
  };
}

// The concrete landings, flights and iron rails remain visible through Chaffin F's open stair recess.
const fStair: Slab[] = [];
const fLandingHeights = [1.13, 4.13, 7.17];
for (const [index, y] of fLandingHeights.entries()) {
  fStair.push(
    { u: [-826.49, -823.96], w: [-154.03, -153.27], y0: y, h: 0.22, tone: "patio" },
    { u: [-824.92, -823.96], w: [-153.27, -150.3], y0: y, h: 0.22, tone: "patio" },
    { u: [-824.035, -823.96], w: [-153.9, -150.5], y0: y + 1.14, h: 0.075, tone: "iron" },
  );
  for (const w of [-153.85, -152.75, -151.65, -150.55]) {
    fStair.push({ u: [-824.06, -823.98], w: span(w, 0.065), y0: y + 0.22, h: 0.94, tone: "iron" });
  }
  const next = fLandingHeights[index + 1];
  if (next === undefined) continue;
  const risers = 9;
  const rise = (next - y) / (risers * 2);
  const going = 0.254;
  const flightRun = going * (risers - 1);
  const start = -153.27;
  for (let step = 0; step < risers - 1; step++) {
    const w = start + step * going;
    const reverse = start + flightRun - (step + 1) * going;
    fStair.push(
      { u: [-826.49, -825.73], w: [w, w + going], y0: y + 0.22 + rise * (step + 1) - 0.13, h: 0.13, tone: "patio" },
      { u: [-825.73, -824.92], w: [reverse, reverse + going], y0: y + 0.22 + rise * (step + risers + 1) - 0.13, h: 0.13, tone: "patio" },
    );
  }
  fStair.push({ u: [-826.49, -824.92], w: [start + flightRun, -150.3], y0: y + 0.22 + rise * risers - 0.2, h: 0.2, tone: "patio" });
}

// Chaffin C keeps a blank end wall north of the smaller open stair stack.
const cStair: Slab[] = [
  { u: [-817.85, -815.60], w: [-159.49, -158.09], y0: 0.72, h: 0.23, tone: "patio" },
  { u: [-817.85, -815.60], w: [-159.49, -158.09], y0: 10.34, h: 0.26, tone: "patio" },
];
for (const y of [3.95, 7.01]) {
  cStair.push(
    { u: [-817.85, -815.60], w: [-159.49, -158.09], y0: y, h: 0.23, tone: "patio" },
    { u: [-817.78, -815.60], w: [-158.20, -158.13], y0: y + 1.16, h: 0.07, tone: "iron" },
    { u: [-817.78, -817.71], w: [-159.47, -158.13], y0: y + 1.16, h: 0.07, tone: "iron" },
  );
  for (const u of [-817.74, -817.05, -816.36, -815.67]) {
    cStair.push({ u: span(u, 0.06), w: [-158.2, -158.14], y0: y + 0.23, h: 0.94, tone: "iron" });
  }
  cStair.push({ u: [-817.78, -817.72], w: [-158.89, -158.83], y0: y + 0.23, h: 0.94, tone: "iron" });
}

// The March 2026 view shows two dark pipes on square wood posts along the high walk.
// Match the baked grade at each post and leave the sidewalk junctions open at both ends.
const courtRailPosts: readonly [number, number][] = [
  [-198.6, 3.45], [-195.8, 3.48], [-193.0, 3.52], [-190.2, 3.58],
  [-187.4, 3.66], [-184.6, 3.72], [-181.8, 3.78], [-179.0, 3.86],
];
const courtRail: Slab[] = courtRailPosts.flatMap(([w, grade], i) => {
  const depth = -863.72;
  const post = slab("u", span(depth, 0.21), span(w, 0.21), grade - 0.15, 1.18, "door");
  const next = courtRailPosts[i + 1];
  if (!next) return [post];
  const railBase = (grade + next[1]) / 2;
  const rails = [0.49, 0.92].map((height) => slab("u", span(depth, 0.065), [w, next[0]], railBase + height, 0.069, "iron"));
  return [post, ...rails];
});

// OSM supplies the independent bearings and surveyed wall extents. The two- and
// four-bay plans distinguish the townhouse terraces from the stepped flat blocks.
export const CHAFFIN_FITS: Readonly<Partial<Record<string, Massing>>> = {
  // A
  "way/544413654": chaffin(6.84, "u", [
    { run: [-228.97, -217.87], depth: [-807.20, -796.17], bays: 2, levels: 2, eave: 7.6, grade: 1.08 },
    { run: [-217.87, -202.60], depth: [-813.22, -800.73], bays: 4, levels: 2, eave: 7.6, grade: 1.24 },
  ], { wing: 1, bay: 1, threshold: 1.31, walkDepth: -815.75 }, {
    volumes: [{ u: [-813.22, -807.2], w: [-222.91, -217.87], eave: 7.6, roof: "flat", roofColor: "gravel", bands: [] }],
  }),
  // B
  "way/544413652": chaffin(8.16, "u", [
    { run: [-180.31, -172.49], depth: [-813.37, -803.77], bays: 2, levels: 2, eave: 7.4, grade: 1.05 },
    { run: [-172.49, -156.08], depth: [-817.31, -805.4], bays: 4, levels: 2, eave: 7.4, grade: 1.08 },
  ], { wing: 1, bay: 1, threshold: 1.13, walkDepth: -819.99 }),
  // C
  "way/544413651": chaffin(5.36, "u", [
    { run: [-191.86, -175.66], depth: [-814.52, -802.65], bays: 2, levels: 3, eave: 12.2, grade: 2.82 },
    { run: [-175.66, -159.49], depth: [-817.85, -806.33], bays: 2, levels: 3, eave: 10.6, grade: 1.36 },
  ], { wing: 1, bay: 0, threshold: 1.49, walkDepth: -820.27 }, {
    volumes: [
      { u: [-817.85, -814.52], w: [-178.38, -175.66], eave: 12.2, roof: "flat", roofColor: "gravel", bands: [] },
      { u: [-815.60, -806.33], w: [-159.49, -158.09], eave: 10.6, roof: "flat", roofColor: "gravel", bands: [] },
    ],
    slabs: cStair,
  }),
  // D
  "way/544413653": chaffin(7.04, "u", [
    { run: [-202.37, -194.03], depth: [-832.57, -820.02], bays: 2, levels: 2, eave: 8.1, grade: 1.72, apronOutside: 2.06 },
    { run: [-194.03, -177.76], depth: [-836.9, -824.05], bays: 4, levels: 2, eave: 8.1, grade: 1.73, apronOutside: 2.06 },
  ], { wing: 1, bay: 1, threshold: 1.76, walkDepth: -839.92 }, {
    volumes: [{ u: [-836.9, -832.57], w: [-194.48, -194.03], eave: 8.1, roof: "flat", roofColor: "gravel", bands: [] }],
    slabs: courtRail,
  }),
  // E
  "way/544413650": chaffin(6.27, "w", [
    { run: [-853.66, -837.61], depth: [-184.78, -171.79], bays: 4, levels: 2, eave: 8.15, grade: 1.87 },
    { run: [-837.61, -829.88], depth: [-181.11, -168.42], bays: 2, levels: 2, eave: 8.15, grade: 1.79 },
  ], { wing: 0, bay: 2, threshold: 1.87, walkDepth: -185.31 }, {
    volumes: [{ u: [-838.26, -837.61], w: [-171.79, -168.42], eave: 8.15, roof: "flat", roofColor: "gravel", bands: [] }],
  }),
  // F
  "way/544413649": chaffin(6.29, "w", [
    { run: [-857.41, -842.47], depth: [-157.69, -145.91], bays: 2, levels: 3, eave: 12.26, grade: 2.96 },
    { run: [-842.47, -826.49], depth: [-154.06, -141.55], bays: 2, levels: 3, eave: 10.76, grade: 1.52 },
  ], { wing: 0, bay: 1, threshold: 2.94, walkDepth: -159.50 }, {
    volumes: [
      { u: [-859.12, -857.41], w: [-157.69, -153.57], eave: 12.26, roof: "flat", roofColor: "gravel", bands: [] },
      { u: [-824.2, -823.85], w: [-154.06, -153.68], eave: 10.76, roof: "flat", roofColor: "gravel", bands: [] },
      { u: [-824.2, -823.85], w: [-150.66, -150.29], eave: 10.76, roof: "flat", roofColor: "gravel", bands: [] },
    ],
    slabs: [...fStair, { u: [-826.49, -823.85], w: [-154.06, -150.29], y0: 10.5, h: 0.26, tone: "patio" }],
  }),
};
