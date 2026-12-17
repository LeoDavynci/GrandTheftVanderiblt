import { pool } from "./villagePool";
import type { Massing, Override, SlabTone, Volume } from "./buildingSpecs";
import { stallWidth, townhouseStalls } from "./villageGarage";
import { site } from "./siteFit";

// Survey axes follow the central walk. Each row uses frontage and signed depth
// so that its balconies always face the court, including the two rotated rows.
const grid = pool.grid;
const { point, bounds } = site(grid, pool.north, pool.east);
type Pair = [number, number];
type Axis = "u" | "w";
type Run = [start: number, end: number, back: number, front: number, units: number, floor: number, pathGrade: number];

function court(axis: Axis, dir: 1 | -1) {
  const along = axis === "w" ? "u" : "w";
  const xy = (x: number, z: number): Pair => (axis === "w" ? [x, z] : [z, x]);
  const at = (x: number, z: number) => point(xy(x, z));
  function loc(x: number, z: number) {
    const [u, w] = at(x, z);
    return { u, w };
  }
  function rect(l: number, r: number, a: number, b: number) {
    const [u, w] = xy(l, Math.min(a, b)),
      [v, t] = xy(r, Math.max(a, b));
    return bounds(u, v, w, t);
  }
  const volumes: Volume[] = [],
    slabs: NonNullable<Massing["slabs"]> = [],
    beams: NonNullable<Massing["beams"]> = [],
    featureWindows: NonNullable<Massing["featureWindows"]> = [],
    fences: NonNullable<Massing["fences"]> = [],
    stairs: NonNullable<Massing["stairs"]> = [],
    walks: NonNullable<Massing["walks"]> = [],
    doors: NonNullable<Massing["doors"]> = [],
    groundPaint: NonNullable<Massing["groundPaint"]> = [],
    shrubs: NonNullable<Massing["shrubs"]> = [];
  const mass: Massing = {
    grid,
    volumes,
    baseH: 0,
    slabs,
    beams,
    featureWindows,
    fences,
    doors,
    stairs,
    walks,
    groundPaint,
    shrubs,
  };
  function box(l: number, r: number, a: number, b: number, y0: number, h: number, tone: SlabTone = "iron") {
    slabs.push({
      ...rect(l, r, a, b),
      y0,
      h,
      tone,
      ...(tone === "patio" ? { facadeGrade: true } : {}),
      ...(tone === "brick" ? { facade: "brick_student_center" } : {}),
    });
  }
  function rail(points: Pair[], y: number, height = 1) {
    fences.push({ points: points.map((p) => at(...p)), height, pitch: 0.155, y, tone: "iron" });
  }
  function windowAt(x: number, z: number, y: number, width: number, height: number, columns = 2, rear = false) {
    featureWindows.push({
      ...loc(x, z),
      axis,
      flip: rear ? dir > 0 : dir < 0,
      y,
      width,
      height,
      columns,
      trimTone: "stadiumCharcoal",
      glassTone: "towerGlass",
      transomFraction: 0.035,
    });
  }
  function gable(
    l: number,
    r: number,
    a: number,
    b: number,
    y0: number,
    eave: number,
    ridge: number,
    cross = false,
    brick = false,
  ) {
    volumes.push({
      ...rect(l, r, a, b),
      y0,
      eave,
      ridge,
      roof: "gable",
      ridgeAlong: cross ? axis : along,
      ...(brick ? {} : { solidWall: "stadiumWhite" }),
      bands: [],
      gableTone: brick ? "divinityBrick" : "white",
      rakeTone: "stadiumCharcoal",
      roofSoffit: true,
      roofColor: "slate",
      eaveOver: 0.16,
    });
  }
  function chimney(x: number, z: number, y: number) {
    box(x - 0.55, x + 0.55, z - 0.37, z + 0.37, y - 2, 2, "stadiumWhite");
    box(x - 0.61, x + 0.61, z - 0.43, z + 0.43, y, 0.11);
    for (const i of [-0.27, 0.27]) {
      box(x + i - 0.09, x + i + 0.09, z - 0.1, z + 0.1, y + 0.11, 0.26, "garlandBronze");
      box(x + i - 0.13, x + i + 0.13, z - 0.14, z + 0.14, y + 0.37, 0.055);
    }
  }
  function vent(x: number, z: number, y: number) {
    z += dir * 0.102;
    box(x - 0.19, x + 0.19, z, z + dir * 0.06, y, 0.93);
    for (let i = 0; i < 6; i++)
      box(x - 0.17, x + 0.17, z + dir * 0.06, z + dir * 0.085, y + 0.1 + i * 0.14, 0.034, "garlandBronze");
  }
  function steps(x: number, z: number, y: number, rise: number, width: number) {
    const risers = Math.ceil(rise / 0.18);
    stairs.push({
      ...loc(x, z),
      axis,
      flip: dir < 0,
      y0: y - rise,
      rise,
      width,
      minW: width,
      risers,
      landing: 0.29,
      tread: 0.29,
      bare: true,
      rails: risers >= 3,
    });
  }
  function walk(x: number, z: number, end: number, width = 1.36) {
    walks.push({ points: [at(x, z), at(x, end)], width, tone: "sidewalk" });
  }
  function bush(x: number, z: number, s = 1, y?: number) {
    shrubs.push({ ...loc(x, z), y, size: [s, s * 0.84, s] });
  }
  function parking({ start, count, edge: z }: typeof townhouseStalls.east) {
    for (let i = 0; i <= count; i++) {
      const x = start + i * stallWidth;
      const l = i === 0 ? x : x - 0.047,
        r = i === 0 ? x + stallWidth * count : x + 0.047;
      groundPaint.push({
        points: [at(l, z), at(r, z), at(r, z + 5), at(l, z + 5)],
        tone: i ? "white" : "deck",
        layer: i ? 2 : 0,
        paved: !i,
      });
    }
  }
  return { mass, at, loc, rect, box, rail, windowAt, gable, chimney, vent, steps, walk, bush, parking };
}

function row(name: string, axis: Axis, dir: 1 | -1, base: number, path: number, runs: Run[]): Override {
  const { mass, at, loc, rect, box, rail, windowAt, gable, chimney, vent, steps, walk, bush, parking } = court(axis, dir);
  for (const [l, r, back, front, count, level, grade] of runs) {
    const y = level - base,
      eave = y + 6.04,
      mid = (back + front) / 2,
      bay = (r - l) / count;
    mass.volumes.push({ ...rect(l, r, back, front), roof: "flat", eave: y + 0.83, bands: [] });
    gable(l, r, back, front, y + 0.82, eave, 2.23);
    box(l, r, back, back - dir * 0.055, y + 0.82, 2.24, "brick");
    for (const z of [front, back]) {
      const sign = z === front ? dir : -dir;
      box(l - 0.06, r + 0.06, z, z + sign * 0.18, eave - 0.12, 0.15, "stadiumCharcoal");
      for (const x of [l + 0.07, r - 0.07]) box(x - 0.05, x + 0.05, z, z + sign * 0.12, 0, eave);
      for (let sy = y + (z === front ? 1 : 3.21); sy < eave; sy += 0.29)
        box(l, r, z, z + sign * 0.012, sy, 0.017, "towerConcrete");
    }
    for (const x of [l, r])
      for (let sy = y + 1; sy < eave; sy += 0.29) box(x - 0.012, x + 0.012, back, front, sy, 0.017, "towerConcrete");
    for (let i = 0; i < count; i++) {
      const x = l + bay * (i + 0.5),
        side = i % 2 === 0 ? 1 : -1,
        door = x + side * 1.61;
      const face = (d: number) => front + d * dir;
      if (i % 2 === 0) {
        if (name === "west" || name === "southwest" || name === "north") {
          gable(x - bay * 0.475, x + bay * 0.475, mid, back - dir * 0.17, eave - 0.15, eave + 0.025, 2.09, true);
          box(x - 1.14, x + 1.14, back, back - dir * 0.043, y + 3.06, 0.4, "brick");
        }
        gable(x - bay * 0.48, x + bay * 0.48, mid, face(0.22), eave - 0.18, eave + 0.025, 2.09, true);
        vent(x, face(0.22), eave + 0.31);
        chimney(x + bay * 0.32, mid + dir * 1.63, eave + 2.8);
      }
      mass.doors!.push({ ...loc(door, front), axis, flip: dir < 0, y, width: 1.01, height: 2.21, visual: false });
      box(door - 0.55, door + 0.55, front, face(0.07), y, 2.26, "stadiumCharcoal");
      box(door - 0.44, door + 0.44, face(0.07), face(0.09), y + 0.09, 2.06, "iron");
      box(door + 0.32, door + 0.38, face(0.09), face(0.17), y + 0.91, 0.15, "stone");
      windowAt(x - side * 0.36, front, y + 0.93, 1.97, 1.38);
      windowAt(x - side * 1.99, front, y + 1.37, 0.66, 0.8, 1);
      windowAt(x, front, y + 3.13, 1.79, 2.18);
      windowAt(x - side * 1.8, front, y + 4.22, 0.71, 0.91, 1);
      windowAt(x, back - dir * 0.055, y + 0.05, 1.84, 2.29, 2, true);
      for (const offset of [-0.45, 0.45])
        box(x + offset - 0.018, x + offset + 0.018, back - dir * 0.08, back - dir * 0.16, y + 0.1, 2.15);
      for (const h of [0.78, 1.51]) box(x - 0.87, x + 0.87, back - dir * 0.08, back - dir * 0.16, y + h, 0.035);
      windowAt(x, back, y + 3.42, 2.04, 1.8, 2, true);
      box(x - 1.32, x + 1.32, back, back - dir * 0.88, -0.06, y + 0.07, "patio");
      // Supported balcony above the recessed patio (IMG_5972, IMG_5991).
      const half = bay * 0.412;
      box(x - half, x + half, front, face(1.4), y + 2.93, 0.19, "stadiumCharcoal");
      for (const p of [x - half + 0.075, x + half - 0.075]) box(p - 0.067, p + 0.067, face(1.19), face(1.34), y, 2.94);
      rail(
        [
          [x - half, front],
          [x - half, face(1.35)],
          [x + half, face(1.35)],
          [x + half, front],
        ],
        y + 3.12,
      );
      const depth = Math.min(1.57, Math.abs(front - path) * 0.43);
      box(x - bay * 0.46, x + bay * 0.46, front, face(depth), -0.08, y + 0.08, "patio");
      const rise = level - grade;
      if (rise > 0.12) steps(door, face(depth), y, rise, 1.32);
      walk(door, face(depth - 0.03), path);
      bush(x - side * 1.24, face(depth + 0.46), 0.87);
    }
  }
  if (name === "north" || name === "center") {
    for (const z of [-10, -8.9, -7.8]) bush(name === "north" ? 24.15 : 21, z, 1.13);
  }
  if (name === "east") {
    // Curved lamp standards along the lower walk.
    for (const [x, y] of [
      [-22, -0.49],
      [-8, -0.24],
      [6, 0.04],
      [18, 0.4],
    ] as const) {
      box(x - 0.055, x + 0.055, 19.88, 19.99, y - 0.3, 4.24);
      for (let i = 0; i < 8; i++) {
        const p = (a: number): [number, number, number] => [...at(x, 19.51 + 0.43 * Math.cos(a)), y + 3.94 + 0.43 * Math.sin(a)];
        mass.beams!.push({
          from: p((i * Math.PI) / 8),
          to: p(((i + 1) * Math.PI) / 8),
          width: 0.059,
          depth: 0.059,
          tone: "iron",
        });
      }
      box(x - 0.12, x + 0.12, 18.96, 19.2, y + 3.76, 0.18);
      box(x - 0.22, x + 0.22, 18.86, 19.3, y + 3.7, 0.06);
      box(x - 0.15, x + 0.15, 18.93, 19.23, y + 3.65, 0.05, "limestone");
    }
    parking(townhouseStalls.east);
    steps(30.1, 24.2, 1.86, 1.42, 1.97);
  }
  if (name === "west") parking(townhouseStalls.west);
  if (name === "southwest" || name === "southeast") {
    const edge = name === "southwest" ? -4.55 : 4;
    for (let i = 0; i < 7; i++) {
      const top = 1.02 - i * 0.14;
      box(edge - 0.23, edge + 0.23, -49 + i * 2, -47 + i * 2, -1.8, 1.8 + top, "stone");
      box(edge - 0.27, edge + 0.27, -49 + i * 2, -47 + i * 2, top, 0.09, "limestone");
    }
    rail(
      [
        [edge, -48],
        [edge + (edge < 0 ? -21 : 28), -48],
      ],
      0.58,
      1.19,
    );
  }
  if (name === "southwest") {
    box(-9.4, -5.4, -49, -48.68, -1.1, 2.1, "stadiumCharcoal");
    mass.signs = [
      {
        ...loc(-7.4, -49.02),
        axis,
        flip: true,
        width: 3.86,
        height: 0.63,
        y0: 0.14,
        text: "VILLAGE AT VANDERBILT",
        bg: "#262829",
        fg: "#fffbee",
      },
    ];
  }
  return fitted(name, mass);
}
function fitted(name: string, massing: Massing): Override {
  return {
    recipe: "townhomes-" + name,
    family: "F7",
    wall: "brick_student_center",
    levels: 2,
    confidence: "medium",
    needsPhoto: false,
    parts: [],
    massing,
  };
}

// IMG_5975 faces the upper entrance. IMG_5962 looks back uphill from the lot.
function clubhouse(): Override {
  const { mass, at, loc, rect, box, rail, windowAt, gable, chimney, vent, steps, walk, bush } = court("w", 1);
  const y = 2.56,
    c = 23.55;
  mass.volumes.push({ ...rect(16.3, 30.8, -27.6, -20.9), roof: "flat", eave: y + 0.22, bands: [] });
  gable(16.3, 30.8, -27.6, -20.9, y + 0.21, y + 3.43, 1.93);
  // Service side visible behind the pool fence in IMG_5971.
  for (const z of [-26.8, -25.6]) {
    box(14.97, 15.81, z - 0.45, z + 0.45, 0.12, 1.01, "garlandBronze");
    for (let j = 0; j < 7; j++) box(14.95, 15.83, z - 0.47, z + 0.47, 0.22 + j * 0.12, 0.029, "stadiumCharcoal");
    box(14.92, 15.86, z - 0.48, z + 0.48, 1.13, 0.055, "towerConcrete");
  }
  mass.featureWindows!.push({
    ...loc(16.3, -26.4),
    axis: "u",
    flip: true,
    y: 1.21,
    width: 0.82,
    height: 0.79,
    columns: 1,
    trimTone: "iron",
  });
  for (const s of [-1, 1]) {
    chimney(c + s * 5.5, -24, y + 6.02);
    for (const d of [3.48, 5.47]) {
      windowAt(c + s * d, -20.9, y + 1.02, 1.59, 1.76, 1);
      windowAt(c + s * d, -27.6, y + 0.83, 1.57, 1.89, 1, true);
    }
    for (let i = 0; i < 5; i++) bush(c + s * (2.9 + i * 0.95), -20, 1.18);
    bush(c + s * 2.27, -19.37, 1.85);
  }
  for (const s of [-1, 1]) {
    const z = s > 0 ? -19.46 : -29.95;
    gable(c - 2.35, c + 2.35, -24.3, z, y + 2.98, y + 3.47, 1.87, true, true);
    for (const x of [c - 2.12, c + 2.12]) box(x - 0.23, x + 0.23, z, z - 0.38 * s, 0, y + 3, "brick");
    box(c - 2.35, c + 2.35, z, s > 0 ? -20.9 : -27.6, 0, y, "patio");
    if (s < 0) box(c - 2.35, c + 2.35, z, z - 0.06, 0, y - 0.1, "brick");
    for (let j = -9; j <= 9; j++) {
      const x = c + j * 0.211,
        lift = 0.36 * (j / 9) ** 2;
      box(x - 0.106, x + 0.106, z, z - 0.62 * s, y + 2.99 - lift, 0.05 + lift, "brick");
    }
    vent(c, z, y + 3.62);
    mass.doors!.push({
      ...loc(c, s > 0 ? -20.9 : -27.6),
      axis: "w",
      flip: s < 0,
      y,
      width: 2.43,
      height: 2.47,
      glazed: true,
      paint: "black",
    });
  }
  steps(c, -19.46, y, 1.18, 3.32);
  walk(c, -17.76, -15);
  rail([[c-2.35,-29.95],[c+2.35,-29.95]],y);
  // Wide return flights flank the pool-facing porch. Both sides stay open.
  for (const sign of [-1,1]) {
    mass.stairs!.push({
      ...loc(c + sign*2.35, -28.8), axis:"u", flip: sign<0,
      width:2.3, minW:2.3, y0:.15, rise:y-.15, risers:14,
      landing:.42,tread:.3,bare:true,rails:true,
    });
  }
  // Continuous pool surround, pale coping, deck chairs and stainless ladders.
  box(13, 34, -44.3, -27.6, -3.7, 3.85, "patio");
  box(16.2, 30.9, -41.6, -31, 0.15, 0.07, "white");
  box(pool.left, pool.right, pool.back, pool.front, pool.bottom, pool.thickness, "villagePool");
  for (const x of [14.2, 32.8])
    for (const z of [-40, -38.65, -37.3, -35.95, -34.6, -33.25]) {
      const sign = x < 20 ? 1 : -1;
      for (const d of [-0.47, 0.46]) box(x + d - 0.045, x + d + 0.045, z - 0.34, z + 0.34, 0.15, 0.28, "garlandBronze");
      box(x - 0.55, x + 0.55, z - 0.36, z + 0.36, 0.43, 0.08, "stadiumWhite");
      mass.beams!.push({
        from: [...at(x - 0.55 * sign, z), 0.47],
        to: [...at(x - 0.96 * sign, z), 1.03],
        width: 0.71,
        depth: 0.085,
        tone: "stadiumWhite",
      });
    }
  for (const x of [18.3, 28.2])
    for (const a of [x, x + 0.54]) {
      box(a, a + 0.05, -31.55, -31.5, 0.23, 0.63, "garlandMetal");
      box(a, a + 0.05, -30.98, -30.93, 0.15, 0.71, "garlandMetal");
      box(a, a + 0.05, -31.55, -30.93, 0.86, 0.05, "garlandMetal");
    }
  // IMG_5962 and IMG_5964. The lot stairs turn onto the walks outside
  // the pool fence. The rear brick parapet also carries the handrails.
  rail([[13, -30.5], [13, -44]], 0.27, 1.51);
  rail([[34, -44], [34, -27.7], [30.8, -27.7]], 0.27, 1.51);
  rail([[13, -28.94], [13, -27.7], [16.3, -27.7]], 0.27, 1.51);
  box(13, 34, -44.39, -43.92, -3.7, 5.25, "brick");
  box(13, 34, -44.4, -43.88, 1.55, 0.09, "stone");
  mass.ramps = [];
  for (const side of [-1, 1]) {
    const x = side < 0 ? 13 : 34;
    const outer = x + side * 2.1;
    const l = Math.min(x, outer), r = Math.max(x, outer);
    const foot = side < 0 ? -3.02 : -2.78;
    const width = 1.7, landing = 0.45, tread = 0.32, risers = 18;
    const run = landing + (risers - 1) * tread;
    const atRun = (d: number) => x - side * d;
    mass.stairs!.push({
      ...loc(x, -44.36 - width / 2), axis: "u", flip: side > 0,
      width, minW: width, y0: foot, rise: 0.15 - foot, risers, landing, tread,
      brickCheeks: true, slopedCheeks: true, cheekTone: "limestone",
      cheekHeight: 0.89, cheekWidth: 0.36, tone: "cobble2",
    });
    // Short wall brackets keep the rail clear of the walking line.
    const hand = (d: number) => 1.05 - (d - landing) / tread * (0.15 - foot) / risers;
    mass.beams!.push({
      from: [...at(atRun(landing), -44.5), hand(landing)],
      to: [...at(atRun(run), -44.5), hand(run)], width: 0.055, depth: 0.055, tone: "iron",
    });
    for (let i = 0; i <= 4; i++) {
      const d = landing + (run - landing) * i / 4;
      box(atRun(d) - 0.025, atRun(d) + 0.025, -44.52, -44.35, hand(d) - 0.045, 0.05);
    }
    box(l, r, -46.06, -43.9, -3.7, 3.85, "patio");
    box(l, r, -46.42, -46.06, -3.7, 4.65, "limestone");
    box(l, r, -46.45, -46.03, 0.95, 0.09, "stone");
    box(x - 0.14, x + 0.14, -44, side < 0 ? -30.5 : -27.7, -1.5, 1.78, "brick");
    mass.ramps.push({ ...rect(l, r, -43.9, -27.7), axis: "w", y: [0.15, 0.12], foundation: true, tone: "patio" });
    rail([[outer, -46.06], [outer, -37]], 0.15, 1.04);
    // Stagger the stone courses beneath the continuous sloped coping.
    for (let row = 0; row < 13; row++) {
      const bottom = -3.14 + row * 0.31;
      const limit = Math.min(run, landing + (0.93 - bottom - 0.31) * tread * risers / (0.15 - foot));
      for (let d = -2.1, col = 0; d < limit; col++) {
        const next = Math.min(limit, d + 0.45 + ((row * 5 + col * 3) % 7) * 0.07);
        const a = atRun(d), b = atRun(next);
        if (next - d > 0.05) {
          box(Math.min(a, b) + 0.01, Math.max(a, b) - 0.01, -46.44, -46.41, bottom, 0.29,
            (row + col) % 3 === 0 ? "olinConcrete" : "patio");
        }
        d = next;
      }
    }
    const end = atRun(run), apron = end - side * 1.24;
    box(Math.min(end, apron), Math.max(end, apron), -47.12, -44.36, -3.7, 3.7 + foot, "patio");
  }
  mass.signs = [
    { ...loc(c, -44.4), axis: "w", flip: true, width: 1.04, height: 0.94, y0: -1.04, text: "V", bg: "#393830", fg: "#ead5ab" },
  ];
  for (let i = -4; i <= 4; i++) {
    const z = -46.94 + i * i * 0.048;
    box(c + i * 0.73 - 0.365, c + i * 0.73 + 0.365, z, -44.36, -3.7, 1.23, "brick");
    box(c + i * 0.73 - 0.365, c + i * 0.73 + 0.365, z, -44.36, -2.47, 0.09, "stone");
    bush(c + i * 0.69, z + 0.47, 1.04, -2.38);
  }
  return fitted("pool", mass);
}

export const townhouses: Record<string, Override> = {
  "way/544597184": row("west", "w", 1, 15.02, -20, [
    [-34.5, -23.6, -41.3, -29.5, 2, 16, 15.7],
    [-23.6, -1.5, -34.45, -22.5, 4, 16.68, 16.44],
    [-1.5, 9.6, -36.6, -25.1, 2, 16.43, 16.32],
  ]),
  "way/544597185": row("southwest", "u", 1, 15.12, -31, [
    [-27.5, -17.1, -45.9, -34.9, 2, 15.98, 15.63],
    [-17.1, -5, -44.3, -32.5, 2, 15.98, 15.77],
  ]),
  "way/544597186": row("southeast", "u", 1, 14.78, -32, [
    [4.4, 16, -44.3, -33.7, 2, 16.77, 16.22],
    [16, 34, -46.6, -35.8, 3, 17.45, 16.95],
  ]),
  "way/544597188": row("east", "w", -1, 17.52, 18.8, [
    [-27.6, -6.6, 33.3, 23.7, 4, 18.46, 17.14],
    [-6.6, 16.4, 33.2, 21.8, 4, 18.77, 17.59],
    [16.4, 27.4, 37.1, 25.7, 2, 19.55, 17.97],
  ]),
  "way/544597189": row("northeast", "u", -1, 17.74, 30.1, [
    [11.4, 22.75, 45.6, 34.6, 2, 18.55, 18],
    [22.75, 34.1, 45.6, 34.6, 2, 19.23, 18.7],
  ]),
  "way/544597190": row("north", "w", 1, 16.77, 4.5, [
    [24.8, 30.9, -11.9, 0.5, 1, 18.05, 17.79],
    [30.9, 36.5, -14, -2.9, 1, 17.96, 17.36],
    [36.5, 41.7, -15.6, -4.9, 1, 17.37, 17.05],
  ]),
  "way/544597191": row("center", "w", 1, 16.69, 4.5, [
    [3.4, 9.2, -16, -5, 1, 17.38, 17.14],
    [9.2, 14.6, -14, -3, 1, 17.73, 17.42],
    [14.6, 20.4, -12, 0.45, 1, 18.1, 17.79],
  ]),
  "way/544597192": clubhouse(),
};
