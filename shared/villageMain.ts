import type { Massing, Override, SlabTone, Volume } from "./buildingSpecs";
import { site } from "./siteFit";

// 1500 21st Avenue South. Survey coordinates in metres, north along the long wall, east toward parking.
const grid = 7.1;
const { point, bounds, flat, polygon, plant } = site(grid, -938, 358);
const volumes: Volume[] = [];
const mass: Massing = { grid, volumes, baseH: 0 };
const slabs: NonNullable<Massing["slabs"]> = [],
  beams: NonNullable<Massing["beams"]> = [],
  featureWindows: NonNullable<Massing["featureWindows"]> = [],
  doors: NonNullable<Massing["doors"]> = [],
  parapetGables: NonNullable<Massing["parapetGables"]> = [],
  fences: NonNullable<Massing["fences"]> = [],
  signs: NonNullable<Massing["signs"]> = [],
  planters: { u: number; w: number; y: number; size: [number, number, number] }[] = [];
const floor = 2.86,
  soffit = 6.96,
  roof = 17.45,
  penthouse = 21.4;
const masonry = { bands: [], roofColor: "slate" as const };
function wall(a: number, b: number, c: number, d: number, top: number, y0?: number) {
  volumes.push(flat(a, b, c, d, top, { ...masonry, y0 }));
}
function box(a: number, b: number, c: number, d: number, y: number, h: number, tone: SlabTone, brick = false) {
  slabs.push({ ...bounds(a, b, c, d), y0: y, h, tone, ...(brick ? { facade: "brick_student_center" } : {}) });
}
function beam(a: number, b: number, y: number, c: number, d: number, z: number, width: number, depth: number, tone: SlabTone) {
  beams.push({ from: [...point([a, b]), y], to: [...point([c, d]), z], width, depth, tone });
}
function loc(a: number, b: number) {
  const [u, w] = point([a, b]);
  return { u, w };
}
function pane(
  a: number,
  b: number,
  y: number,
  width: number,
  height: number,
  columns: number,
  axis: "u" | "w",
  flip: boolean,
  arch = 0,
  turn = 0,
) {
  featureWindows.push({
    ...loc(a, b),
    axis,
    flip,
    y,
    width,
    height,
    columns,
    arch,
    turn,
    depth: 0.045,
    trimTone: "garlandMetal",
    glassTone: y < 7 ? "garlandPane" : b < 0 ? "glass" : "garlandCurtainDark",
    transomFraction: arch ? 0.51 : height > 2.65 ? 0.76 : 0.025,
  });
}
function entry(a: number, b: number, y: number, axis: "u" | "w", flip = false) {
  doors.push({ ...loc(a, b), axis, flip, y, width: 1.93, height: 3.24, glazed: true, storefront: true });
}
function peak(a: number, b: number, y: number, width: number, rise: number, flip: boolean, axis: "u" | "w" = "w") {
  parapetGables.push({
    ...loc(a, b),
    axis,
    flip,
    eave: y,
    width,
    rise,
    above: 0,
    apex: 0.12,
    kneeler: [0.16, 0.08],
    foot: 0.24,
    tone: "divinityBrick",
  });
}
function sign(
  a: number,
  b: number,
  y0: number,
  width: number,
  height: number,
  text: string,
  turn: number,
  bg = "#793e32",
  subtitle?: string,
) {
  signs.push({ ...loc(a, b), turn, y0, width, height, text, bg, fg: "#fff9e9", subtitle });
}
function rail(a: number, b: number, c: number, d: number, y: number, height = 0.78) {
  fences.push({ points: [point([a, b]), point([c, d])], y, height, pitch: 0.18, tone: "garlandMetal" });
}

// Two recessed retail wings leave the mapped road open between the east and west mouths.
// The west light court cuts through all four levels. The fourth floor steps back on all sides.
wall(-44, -4, -13.55, 16.15, soffit);
wall(-4, 5, -2.65, 16.15, soffit);
wall(5, 12, -13.55, 16.15, soffit);
wall(28, 56, -13.55, 16.15, soffit);
const notch = (south: number, north: number, west: number, east: number, top: number, y0: number) => {
  volumes.push(
    polygon(
      [
        [south, west],
        [-4, west],
        [-4, -2.65],
        [5, -2.65],
        [5, west],
        [north, west],
        [north, east],
        [south, east],
      ],
      top,
      { ...masonry, y0 },
    ),
  );
};
notch(-39.4, 56, -16.3, 18.9, roof, soffit);
notch(-22.4, 39.6, -12.6, 15.45, penthouse, roof);
wall(-47.5, -39.4, -15.9, 18.9, 13.54, soffit);
// The oblique aerial shows dark stepped decks, pale perimeter caps and a central
// service spine. Panel spacing, fans, ducts and maintenance clearances are inferred.
function coping(a: number, b: number, c: number, d: number, y: number) {
  box(a, b, c, d, y, 0.34, "brick", true);
  box(a - 0.045, b + 0.045, c - 0.045, d + 0.045, y + 0.34, 0.085, "limestone");
}
function deck(s: number, n: number, w: number, e: number, y: number) {
  coping(s, s + 0.27, w, e, y);
  coping(n - 0.27, n, w, e, y);
  coping(s + 0.32, n - 0.32, e - 0.27, e, y);
  coping(s + 0.32, -4.32, w, w + 0.27, y);
  coping(5.32, n - 0.32, w, w + 0.27, y);
  for (const u of [-4.27, 5]) coping(u, u + 0.27, w, y === roof ? -12.6 : -2.65, y);
  // The upper floor occupies the inside edge of the lower light well.
  if (y === penthouse) coping(-3.95, 4.95, -2.65, -2.38, y);
  for (let a = s + 2.8; a < n - 0.5; a += 2.8) {
    const start = a >= -4 && a <= 5 ? -2.65 : w;
    box(a, a + 0.035, start, e, y, 0.018, "garlandBronze");
  }
}
deck(-39.4, 56, -16.3, 18.9, roof);
deck(-22.4, 39.6, -12.6, 15.45, penthouse);
coping(-47.5, -47.23, -5.5, 18.9, 13.54);
coping(-47.18, -39.4, 18.63, 18.9, 13.54);
coping(-43, -39.4, -15.9, -15.63, 13.54);
for (let w = -4; w < 18; w += 2.8) box(-47.23, -39.4, w, w + 0.035, 13.54, 0.018, "garlandBronze");

// The aerial shows two smaller peaks and windows on the south setback.
for (const w of [-4.2, 6.9]) peak(-22.44, w, penthouse, 5.9, 1.53, true, "u");
for (const w of [-10.4, -7.45, -4.2, -1.05, 2.25, 6.9, 10.1, 13.22])
  pane(-22.44, w, 18.02, 1.96, 1.51, 2, "u", true);

// Round condenser openings with a raised rim, hub and crossed guards.
function fan(a: number, w: number, y: number) {
  const disc = (radius: number, base: number, top: number, dark: boolean) => {
    volumes.push(polygon(Array.from({ length: 12 }, (_, i) => {
      const angle = i * Math.PI / 6;
      return [a + radius * Math.cos(angle), w + radius * Math.sin(angle)] as [number, number];
    }), top, { y0: base, solidWall: "garlandMetal", roofColor: dark ? "stadiumCharcoal" : "membrane" }));
  };
  disc(0.76, y, y + 0.12, false);
  disc(0.68, y + 0.12, y + 0.14, true);
  disc(0.16, y + 0.14, y + 0.22, false);
  for (let i = 0; i < 4; i++) {
    const x = 0.71 * Math.cos(i * Math.PI / 4), z = 0.71 * Math.sin(i * Math.PI / 4);
    beam(a - x, w - z, y + 0.16, a + x, w + z, y + 0.16, 0.035, 0.034, "oldCentralRidge");
  }
}
function airHandler(a: number, w: number, y: number, count: number, h: number) {
  const b = a + count * 1.95 + 1.42, top = y + h;
  volumes.push(plant(a, b, w - 1.3, w + 1.3, y, top));
  box(a - 0.12, b + 0.12, w - 1.42, w + 1.42, y, 0.23, "garlandBronze");
  box(a - 0.06, b + 0.06, w - 1.36, w + 1.36, top - 0.07, 0.11, "oldCentralTin");
  for (const side of [-1, 1]) {
    const f = w + side * 1.31;
    box(a + 0.14, b - 1.39, f - 0.024, f + 0.024, y + 0.39, h - 0.59, "garlandBronze");
    for (let k = 1; k < 6; k++)
      box(a + 0.14, b - 1.39, f - 0.047, f + 0.047, y + 0.39 + (h - 0.59) * k / 6, 0.045, "oldCentralRidge");
    for (let i = 1; i <= count; i++)
      box(a + i * 1.95 - 0.04, a + i * 1.95 + 0.04, f - 0.05, f + 0.05, y + 0.24, h - 0.31, "garlandMetal");
  }
  for (let i = 0; i < count; i++) fan(a + 1.025 + i * 1.95, w, top + 0.04);
  // Supply plenum turns down through the membrane at the service end.
  box(b, b + 1.56, w - 0.62, w + 0.62, y + 0.45, 0.79, "oldCentralTin");
  box(b + 0.76, b + 1.56, w - 0.62, w + 0.62, y, 0.45, "oldCentralTin");
  for (const t of [0.18, 0.76, 1.47]) box(b + t, b + t + 0.054, w - 0.66, w + 0.66, y + 0.4, 0.88, "oldCentralRidge");
  for (let u = a - 0.7; u < b + 1; u += 1.06) box(u, u + 1, w + 1.6, w + 2.61, y, 0.042, "oldCentralRidge");
}
airHandler(-34, 1, roof, 3, 1.85);
airHandler(41, 1, roof, 2, 1.57);
airHandler(-17, 1.5, penthouse, 2, 1.75);
airHandler(3, 2, penthouse, 3, 1.94);
airHandler(17, 1, penthouse, 2, 1.61);
airHandler(30, 1, penthouse, 2, 1.78);

// Brick stair headhouses separate the equipment banks on the upper deck.
for (const a of [-10, 25]) {
  wall(a, a + 4.6, -1.23, 3.67, penthouse + 2.86, penthouse);
  box(a - 0.1, a + 4.7, -1.33, 3.77, penthouse + 2.86, 0.14, "oldCentralRidge");
  box(a + 1, a + 2.2, 3.67, 3.75, penthouse, 2.22, "garlandBronze");
  box(a + 1.08, a + 2.12, 3.75, 3.78, penthouse + 0.05, 2.09, "oldCentralRidge");
  box(a + 1.9, a + 2.07, 3.78, 3.85, penthouse + 1, 0.055, "iron");
  box(a + 0.7, a + 2.5, 3.75, 4.94, penthouse, 0.09, "patio");
}
for (const [u, w, y] of [[-31, -4, roof], [-32, 12, roof], [45, 8, roof], [-16, 9, penthouse], [18, -6, penthouse], [34, 7, penthouse]] as const) {
  box(u - 0.63, u + 0.63, w - 0.63, w + 0.63, y, 0.24, "garlandBronze");
  box(u - 0.43, u + 0.43, w - 0.43, w + 0.43, y + 0.24, 0.52, "oldCentralTin");
  box(u - 0.36, u + 0.36, w - 0.36, w + 0.36, y + 0.76, 0.2, "garlandBronze");
  box(u - 0.57, u + 0.57, w - 0.57, w + 0.57, y + 0.96, 0.13, "garlandMetal");
}

// IMG_5933 and 5938 show different spans and spring heights on the two sides.
mass.arcade = [
  { ...bounds(5, 35, -20.15, -19.52), y: 1.69, top: 10.72, bays: 1, segmental: { opening: 27.8, spring: 1.55, rise: 5.4 }, trim: 0.16 },
  { ...bounds(8, 32, 18.92, 19.43), y: 2.5, top: 8.44, bays: 1, segmental: { opening: 22.3, spring: 0.71, rise: 3.49 }, trim: 0.095 },
];
box(5, 35, -20.22, -19.44, 10.72, 0.16, "stone");
sign(20, -20.22, 9.04, 14.9, 1.34, "THE VILLAGE AT VANDERBILT", -90);
for (const a of [5.45, 34.55]) box(a - 0.45, a + 0.45, -19.55, -16.2, 2, 8.72, "brick", true);
for (const a of [12, 20, 28]) {
  for (const b of [-15.55, -7.5, 0.8, 9.1, 18.15]) {
    box(a - 0.59, a + 0.59, b - 0.59, b + 0.59, 2.22, soffit - 2.22, "brick", true);
    box(a - 0.62, a + 0.62, b - 0.62, b + 0.62, 3.89, 0.105, "limestone");
    if (a === 20) box(a - 0.89, a + 0.89, b - 0.92, b + 0.92, 2.51, 0.39, "paving");
  }
}
for (const w of [-14.91, 9.74]) {
  signs.push({ ...loc(20, w), turn: 90, y0: 4.09, width: 1.03, height: 1.03, text: "", motif: "crossing", bg: "#ffb51c", fg: "#201d18" });
  signs.push({
    ...loc(20, w),
    turn: 90,
    y0: 3.29,
    width: 0.75,
    height: 0.48,
    text: "YIELD TO",
    subtitle: "PEDESTRIANS",
    bg: "#ffb51c",
    fg: "#201d18",
    border: "#201d18",
  });
}
for (const a of [16, 24])
  for (let b = -14; b < 18; b += 5.6) {
    box(a - 0.29, a + 0.29, b - 0.21, b + 0.21, soffit - 0.095, 0.1, "white");
  }
for (const a of [12, 28]) {
  const flip = a === 28;
  entry(a, -10.2, floor, "u", flip);
  for (const b of [-5.67, -0.46, 4.75, 9.96, 14.15]) pane(a, b, floor + 0.08, b > 13 ? 2.82 : 5.07, 3.22, b > 13 ? 2 : 4, "u", flip);
}
for (const a of [16, 24]) {
  box(a - 3.34, a + 3.34, -16.45, -16.27, 5.96, 0.19, "iron");
  for (const off of [-3, 3]) box(a + off - 0.032, a + off + 0.032, -16.4, -16.32, 6.14, 0.85, "iron");
}
sign(16, -16.49, 5.92, 4.6, 0.29, "CLEARANCE", -90, "#29292b");
mass.ramps = [
  { ...bounds(10, 30, -24.05, -14), axis: "w", y: [1.68, floor], tone: "deck", foundation: true },
  { ...bounds(10, 30, 18.9, 24), axis: "w", y: [floor, 2.66], tone: "deck", foundation: true },
];
mass.pavements = [{ points: [point([12, -14]), point([28, -14]), point([28, 18.9]), point([12, 18.9])], y: floor, tone: "deck" }];
for (const a of [12, 28]) box(a - 0.73, a + 0.73, -13.55, 16.15, 2.45, 0.4, "patio");

// Alternating glazed gables and groups of three punched openings on the parking elevation.
for (const side of [-1, 1]) {
  const west = side < 0,
    b = west ? -16.33 : 18.93;
  for (const a of [-30, -11, 8, 27, 46]) {
    peak(west && a === 8 ? 9.4 : a, b, roof, 8.8, 2.52, west);
    pane(west && a === 8 ? 9.4 : a, b, 8.58, 4.12, 7.07, 2, "w", west, 0.69);
    for (const dx of [-3.31, 3.31]) {
      for (const y of [8.62, 12.92]) pane((west && a === 8 ? 9.4 : a) + dx, b, y, 1.38, 2.26, 1, "w", west);
    }
  }
  for (const a of [-39.5, -20.5, -1.5, 17.5, 36.5]) {
    if (west && a === -1.5) continue;
    for (const y of [8.62, 12.92]) {
      if (y > 12 && a === -39.5) continue;
      pane(a, a === -39.5 && west ? -15.94 : b, y, 4.95, 2.26, 2, "w", west);
      for (const dx of [-3.94, 3.94]) pane(a + dx, west && a + dx < -39.4 ? -15.94 : b, y, 1.37, 2.26, 1, "w", west);
    }
    if (a !== -39.5) rail(a - 4.8, b, a + 4.8, b, roof, 0.73);
  }
  for (const y of [8.62, 12.92]) {
    pane(50.95, b, y, 1.28, 2.26, 1, "w", west);
    pane(53.61, b, y, 3.36, 2.26, 2, "w", west);
  }
  for (const a of [-19, -5, 11, 27, 36.5]) {
    const w = west ? -12.64 : 15.49;
    if (west && a === -5) continue;
    peak(a, w, penthouse, 5.9, 1.53, west);
    pane(a, w, 20.08, 0.83, 0.81, 1, "w", west);
  }
  for (let a = -20.75; a < 39; a += 2.68) if (!west || a < -5.3 || a > 6.4) pane(a, west ? -12.64 : 15.49, 18.02, 2.14, 1.51, 2, "w", west);
  for (const a of [-39.4, -34, -25.5, -17, -8.5, 0, 8.5, 31.5, 40, 48.5, 55.47]) {
    if (west && a === 0) continue;
    const edge = west ? -15.62 : 18.2;
    box(a - 0.51, a + 0.51, edge - 0.52, edge + 0.52, 2.23, 4.74, "brick", true);
  }
  for (const a of [-39.55, -31.15, -22.75, -14.35, -5.95, 2.45, 10.85, 29.15, 37.55, 45.95, 54.35]) {
    if (west && Math.abs(a) < 7) continue;
    const w = west ? -13.59 : 16.19;
    const width = a === 10.85 || a === 29.15 || a === 54.35 ? 2.15 : 8.18;
    if (a === -22.75 || a === 37.55) {
      entry(a, w, floor, "w", west);
      for (const dx of [-3.03, 3.03]) pane(a + dx, w, floor + 0.09, 2.07, 3.24, 2, "w", west);
    } else pane(a, w, floor + 0.09, width, 3.24, Math.ceil(width / 1.5), "w", west);
  }
}
// IMG_5940: tall dark glazing at the back of the recessed west court.
// Continuous curtain wall spans the joints between the recessed floor plates.
box(-3.95, 4.95, -2.78, -2.64, 2.85, 13.87, "olinGlass");
for (let i = 0; i <= 6; i++) box(-3.98 + i * 1.48, -3.91 + i * 1.48, -2.86, -2.76, 2.85, 13.87, "garlandMetal");
for (const h of [6.94, 10.93, 14.37]) box(-3.98, 4.98, -2.9, -2.76, h, 0.09, "iron");
for (const a of [-4, 5]) for (const y of [3.07, 8.58, 12.9]) for (const w of [-6.2, -10.74]) pane(a, w, y, 4.14, 2.43, 3, "u", a === 5);
box(-39.4, 5, -19.59, -19.2, 0, 3.02, "brick", true);
box(-39.4, 5, -19.66, -19.16, 3.02, 0.13, "limestone");
box(-39.4, -4, -19.54, -19.11, 6.72, 3.68, "brick", true);
box(-39.4, -4, -19.64, -19, 10.4, 0.14, "stone");
box(-39.4, -4, -19.44, -16.22, 6.72, 0.29, "patio");
for (const a of [-38.95, -30, -21, -12, -4.46]) {
  box(a - 0.46, a + 0.46, -19.54, -18.58, 2.83, 4.01, "brick", true);
  box(a - 0.46, a + 0.46, -19.55, -16.3, 6.77, 3.62, "brick", true);
}
rail(-4, -19.38, 5, -19.38, 3.15, 1.08);
mass.pavements.push({
  points: [point([-39.4, -19.22]), point([10, -19.22]), point([10, -13.55]), point([-39.4, -13.55])],
  y: floor,
  foundation: true,
  tone: "patio",
  finish: "jointed",
});
mass.stairs = [
  {
    ...loc(7.5, -19.22),
    axis: "w",
    flip: true,
    y0: 1.24,
    rise: floor - 1.24,
    width: 4.65,
    risers: 9,
    tread: 0.32,
    rails: true,
    bare: true,
    tone: "patio",
  },
];
for (const a of [-36, -27, -18, -9]) {
  box(a - 4.45, a + 4.45, -21.33, -19.65, -0.24, 1.41, "brick", true);
  box(a - 4.47, a + 4.47, -21.37, -19.59, 1.17, 0.11, "limestone");
  for (let i = -3; i <= 3; i++) planters.push({ ...loc(a + i * 1.25, -20.42), y: 1.21, size: [1.49, 1.12, 1.31] });
}
// The south service facade is a storey lower than the main spine. The garage is recessed.
wall(-47.5, -44, -9, -1.24, 6.96);
wall(-47.5, -44, 6.25, 18.9, 6.96);
wall(-47.5, -44, -1.24, 6.25, 6.96, 3.24);
box(-44.13, -44, -1.24, 6.25, -1, 4.26, "iron");
// Roll-up lintel, conduit and the small signed exit next to the garage.
for (const y of [3.35, 3.51, 3.67]) box(-49.1, -49.06, -1.45, 6.45, y, 0.046, "slate");
for (const y of [3.12, 3.24, 3.36]) {
  box(-47.68, -47.53, 9.37, 13.9, y, 0.064, "deck");
  box(-47.68, -47.53, 13.9 + (y - 3.12), 13.97 + (y - 3.12), 0.12, y - 0.12, "deck");
}
box(-49.06, -47.49, -1.49, 6.46, 3.22, 0.57, "garlandMetal");
box(-47.68, -47.49, 8.17, 10.38, -0.5, 3.08, "deck");
sign(-47.73, 9.26, 2.55, 3.28, 0.45, "EXIT ONLY   DO NOT ENTER", 180, "#25533f");
for (const w of [-1.45, 6.46]) box(-48.09, -47.88, w - 0.1, w + 0.1, -0.73, 2.03, "stadiumGold");
for (const w of [-6.4, 2.68, 11.76, 16.86]) {
  pane(-47.54, w, 9.03, w > 16 ? 2.74 : 6.65, 2.36, 4, "u", true);
  pane(-47.54, w, 4.61, w > 16 ? 2.74 : 6.65, 1.99, 4, "u", true);
}
for (const w of [-10.5, -1.7, 6.58, 15.31, 18.54]) box(-49.03, -47.49, w - 0.37, w + 0.37, 3.52, 3.63, "brick", true);
box(-49.03, -47.49, -10.87, 18.91, 7.15, 1.24, "brick", true);
box(-49.05, -47.42, -10.91, 18.94, 8.39, 0.11, "limestone");
box(-49.02, -47.46, -10.86, 18.9, 7.09, 0.062, "patio");
for (const w of [-10, -2, 6, 14]) pane(-39.44, w, 14.03, 6.7, 2.18, 4, "u", true);
peak(-39.44, 2, roof, 9, 2.08, true, "u");
for (const [i, w] of [12.24, 14.13, 16.64].entries()) {
  box(-50.14, -48.43, w - 0.79, w + 0.79, -1, i === 0 ? 3.52 : 2.65, i === 0 ? "ivy" : "slate");
  box(-50.22, -48.35, w - 0.85, w + 0.85, i === 0 ? 2.52 : 1.65, 0.1, "deck");
}
box(-47.5, -46.98, 18.9, 25.1, -0.3, 3.8, "brick", true);
box(-47.58, -47.49, 19.56, 23.46, 0.15, 2.61, "iron");
for (let i = 0; i < 18; i++) box(-47.65, -47.58, 19.6 + i * 0.22, 19.64 + i * 0.22, 0.15, 2.61, "deck");
// Concentric retaining walls, ribbon glass, lantern and pale crown at the 1500 corner.
const radial = (angle: number, r: number): [number, number] => [-47.1 + r * Math.cos(angle), -10.81 + r * Math.sin(angle)];
function drum(r: number, y0: number, eave: number, tone?: Volume["solidWall"]) {
  volumes.push(
    polygon(
      Array.from({ length: 32 }, (_, i) => radial((i * Math.PI) / 16, r)),
      eave,
      { ...masonry, y0, solidWall: tone, roofColor: tone ? "membrane" : "slate" },
    ),
  );
}
drum(8.96, -1.3, 4.79);
drum(9.04, 4.79, 4.96, "stone");
drum(6.41, 4.96, 7.38, "libraryDarkGlass");
drum(6.94, 7.38, 7.76, "towerConcrete");
drum(6.89, 7.76, 9.04);
drum(4.92, 9.04, 15.86);
drum(5.02, 15.23, 15.37, "stone");
drum(5.12, 15.86, 16.32, "stone");
drum(5.23, 16.32, 16.5, "white");
for (let i = 0; i < 16; i++) {
  const angle = ((i + 0.5) * Math.PI) / 8;
  pane(...radial(angle, 4.94), 10.13, 0.99, 3.69, 1, "u", false, 0, (angle * 180) / Math.PI);
  const [a, b] = radial(angle, 6.42);
  box(a - 0.06, a + 0.06, b - 0.06, b + 0.06, 4.96, 2.42, "garlandMetal");
}
for (let i = 0; i < 15; i++) {
  const angle = (0.76 + i * 0.066) * Math.PI;
  const [a, b] = radial(angle, 9.58),
    [c, d] = radial(angle + 0.066 * Math.PI, 9.58);
  beam(a, b, -0.23, c, d, -0.23, 1.12, 1.79, "divinityBrick");
  beam(a, b, 0.68, c, d, 0.68, 1.18, 0.12, "limestone");
  planters.push({ ...loc(...radial(angle, 9.44)), y: 0.65, size: [1.63, 1.22, 1.61] });
}
sign(...radial(1.2 * Math.PI, 9.06), 2.23, 7.98, 1.55, "THE VILLAGE AT VANDERBILT", 216, "#864636", "1500");

// IMG_5929: the windows continue past the turn toward the garage.
for (const b of [-11.8, -3.1, 5.6, 14.3])
  for (const y of [8.58, 12.92]) pane(56.04, b, y, 7.35, 2.34, 5, "u", false);
for (const b of [-9, -1, 7, 14]) pane(56.04, b, 3.01, 5.72, 3.21, 4, "u", false);
// Garage grid (6.5 degrees, -871, 297.4) projects to (70.2,-51.5) here.
// Its fourth landing is 0.82 + 4 * 3.2 above datum, Village base is 5.41.
mass.ramps.push(
  { ...bounds(58, 60.8, 16.12, 18.78), y: [7.03, 7.03], boards: true, tone: "slate" },
  { ...bounds(60.8, 68.8, 16.12, 18.78), y: [7.03, 5.18], boards: true, tone: "slate" },
  { ...bounds(68.8, 71.6, 16.12, 18.78), y: [5.18, 5.18], boards: true, tone: "slate" },
  // Follow the mapped L around the south and west sidelines, keeping the sand clear.
  { ...bounds(58, 60.8, -13.2, 16.12), axis: "w", y: [8.65, 7.03], boards: true, tone: "patio" },
  { ...bounds(58, 71.6, -16, -13.2), y: [8.65, 8.65], boards: true, tone: "patio" },
  { ...bounds(68.8, 71.6, -51.62, -16), axis: "w", y: [8.21, 8.65], boards: true, tone: "slate" },
);
function truss(start: number, end: number, low: number, high: number, across: boolean, count: number) {
  for (const edge of across ? [68.88, 71.52] : [16.18, 18.72]) {
    const at = (i: number, h: number): [number, number, number] => {
      const t = i / count,
        x = start + (end - start) * t,
        y = low + (high - low) * t + h;
      return across ? [edge, x, y] : [x, edge, y];
    };
    const height = (i: number) => 1.28 + (across ? 1.27 * Math.sin((Math.PI * i) / count) : 0);
    for (let i = 0; i < count; i++) {
      const h = height(i),
        next = height(i + 1);
      beam(...at(i, -0.13), ...at(i + 1, -0.13), 0.18, 0.24, "garlandMetal");
      beam(...at(i, h), ...at(i + 1, next), 0.14, 0.16, "garlandMetal");
      beam(...at(i, 0), ...at(i, h), 0.12, 0.12, "garlandMetal");
      beam(...at(i, 0), ...at(i + 1, next), 0.09, 0.1, "garlandMetal");
      beam(...at(i, h), ...at(i + 1, 0), 0.09, 0.1, "garlandMetal");
    }
    beam(...at(count, 0), ...at(count, height(count)), 0.12, 0.12, "garlandMetal");
  }
}
rail(58.08, 18.72, 60.8, 18.72, 7.03, 1.25);
rail(58.08, 16.12, 58.08, 18.72, 7.03, 1.25);
truss(60.8, 68.8, 7.03, 5.18, false, 5);
truss(-51.62, -16, 8.21, 8.65, true, 16);
for (const a of [58.08, 60.72]) {
  fences.push({ points: [point([a, -13.2]), point([a, 16.12])], y: [8.65, 7.03], height: 1.19, pitch: 0.16, tone: "iron" });
  for (const w of [-14.6, -5, 4.5, 14.5]) {
    const y = 8.65 - (Math.max(0, w + 13.2) * 1.62) / 29.32;
    box(a - 0.43, a + 0.43, w - 0.54, w + 0.54, 2.45, y - 2.47, "brick", true);
    box(a - 0.52, a + 0.52, w - 0.61, w + 0.61, y - 0.28, 0.23, "limestone");
  }
}
rail(58.08, -13.2, 58.08, -15.92, 8.65, 1.19);
rail(58.08, -15.92, 68.88, -15.92, 8.65, 1.19);
rail(60.72, -13.28, 71.52, -13.28, 8.65, 1.19);
rail(71.52, -13.28, 71.52, -16, 8.65, 1.19);
for (const a of [68.88, 71.52]) box(a - 0.43, a + 0.43, -16.65, -15.6, 2.45, 6.12, "brick", true);
rail(68.88, 16.18, 71.52, 16.18, 5.18, 1.22);
rail(71.52, 16.12, 71.52, 18.74, 5.18, 1.22);
mass.walks = [{ points: [point([70.2, 18.78]), point([71, 26]), point([76.5, 28.2])], width: 2.44, tone: "sidewalk" }];
// IMG_5930, 5933 and 5949: two parking rows along the east elevation, with a gap at the drive.
const groundPaint: NonNullable<Massing["groundPaint"]> = [];
function paint(a: number, b: number, c: number, d: number, tone: SlabTone, layer = 0) {
  groundPaint.push({ points: [point([a, c]), point([b, c]), point([b, d]), point([a, d])], tone, layer, paved: layer === 0 });
}
paint(-45.5, 55.6, 19, 39.3, "deck");
paint(-45.5, 12, 16.15, 21.05, "patio", 1);
paint(28, 55.6, 16.15, 21.05, "patio", 1);
for (let i = 0; i <= 35; i++) {
  const a = -44 + i * 2.8;
  if (a < 10 || a > 29) paint(a, a + 0.092, 21.18, 26.73, "white", 2);
  if (a < 13 || a > 26) paint(a, a + 0.092, 33.35, 39.05, "white", 2);
}
paint(-59, -44, -1.4, 17.38, "deck");
paint(-59, -48, 17.38, 24.2, "deck");
paint(-59, -39, 24.2, 29.4, "deck");
paint(-59, -45.5, 29.4, 36.1, "deck");
paint(28, 55.6, -18.55, -13.56, "patio");
paint(-4, 5, -13.55, -2.65, "patio");
paint(10, 30, -24.35, -14, "deck");
paint(5, 10, -22.23, -19.22, "patio");
paint(30, 35, -19.55, -18.56, "patio");
mass.groundPaint = groundPaint;
// Height clearance frame at the entry from the parking aisle.
for (const a of [14, 26]) box(a - 0.085, a + 0.085, 29.9, 30.07, 2.47, 3.68, "slate");
beam(14, 30, 6.15, 26, 30, 6.15, 0.16, 0.18, "slate");
for (let i = 0; i < 12; i++) box(14.1 + i, 14.54 + i, 30.09, 30.11, 6.11, 0.076, i % 2 ? "white" : "divinityBrick");
for (const w of [16.61, 18.31]) box(58.12, 58.82, w - 0.35, w + 0.35, 2.46, 4.33, "brick", true);
// The mapped sand rectangle measures 23.47 x 13.38 m. The playing lines and
// net are estimated from a 16 x 8 m doubles court centered inside that apron.
function beachCourt() {
  const turn = 19.65,
    angle = (turn * Math.PI) / 180,
    cos = Math.cos(angle),
    sin = Math.sin(angle);
  const sand = 5.34;
  function part(a: number, b: number, length: number, width: number, y: number, h: number, tone: SlabTone, walkable = false) {
    const u = 76.2 + a * cos - b * sin,
      w = 2.45 + a * sin + b * cos;
    slabs.push({
      ...bounds(u - length / 2, u + length / 2, w - width / 2, w + width / 2),
      turn,
      y0: sand + y,
      h,
      tone,
      facadeGrade: walkable,
    });
  }
  part(0, 0, 23.47, 13.38, -0.24, 0.24, "recSand", true);
  for (const side of [-1, 1]) {
    part(0, side * 6.66, 23.47, 0.11, -0.23, 0.26, "garlandBronze");
    part(side * 11.68, 0, 0.11, 13.22, -0.23, 0.26, "garlandBronze");
    part(side * 8, 0, 0.065, 8.06, 0.003, 0.014, "iron");
    part(0, side * 4, 16, 0.065, 0.003, 0.014, "iron");
    part(0, side * 4.93, 0.124, 0.124, 0, 2.64, "recPole");
    part(0, side * 4.93, 0.22, 0.22, 0, 1.78, "stadiumCharcoal");
    part(0, side * 4.93, 0.15, 0.15, 2.64, 0.06, "white");
    part(0, side * 4.25, 0.04, 0.054, 1.43, 1, "white");
  }
  for (let i = -34; i <= 34; i++) part(0, i * 0.125, 0.024, 0.024, 1.46, 0.92, "iron");
  for (let i = 1; i < 8; i++) part(0, 0, 0.024, 8.5, 1.43 + i * 0.125, 0.024, "iron");
  part(0, 0, 0.036, 9.86, 2.36, 0.07, "white");
  part(0, 0, 0.032, 9.86, 1.43, 0.045, "white");
}
beachCourt();
export const villagePlanters = { grid, planters };
export const villageMain: Override = {
  recipe: "village-commercial",
  family: "F9",
  wall: "brick_student_center",
  roof: "flat",
  levels: 4,
  floorHeight: 4.12,
  parts: [],
  parapet: false,
  confidence: "medium",
  needsPhoto: false,
  massing: { ...mass, slabs, beams, featureWindows, doors, parapetGables, fences, signs },
};
