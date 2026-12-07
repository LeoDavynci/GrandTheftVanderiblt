import type { Pavement, Massing, Slab, Volume } from "./buildingSpecs";

const flat = (u: Volume["u"], w: Volume["w"], eave: number, y0?: number): Volume =>
  ({ u, w, eave, roof: "flat", ...(y0 === undefined ? {} : { y0 }) });

// Stevenson Center (way/544597163 complex, way/544413713 Mathematics), grid 5.5: u runs north, w runs east.
// Heights are the USGS lidar returns. Pier height, bay width and the Mathematics arcade height are photo estimates.
const STV_BAY = 3; // estimate: about 15 frame bays on the 45.6 m south tower west face (ge-low-from-southwest)
const STV_PIER_BAY = 6; // estimate: one pier every two frame bays (sv-west-glass-link, sv-south-h315)
const STV_PIER = 4; // estimate: one recessed storey under the first concrete band (sv-south-h315)
const STV_TOP = 26.5; // estimate: the top storey of tall dark openings starts one storey under the 30.3 m roof
const STV_MATH_ARCADE = 3.8; // estimate: sv-north-math-entry
const STV_MATH_BAY = 5.2; // estimate: Mathematics column spacing (sv-north-math-entry)
// Tower box on piers: six framed storeys of ribbon windows under a top storey of tall dark openings.
const stvTower = (u: Volume["u"], w: Volume["w"]): Volume[] => [
  { ...flat(u, w, STV_TOP, STV_PIER), floors: 6, facade: "brick_stevenson" },
  { ...flat(u, w, 30.3, STV_TOP), floors: 1, facade: "brick_stevenson_top", roofColor: "gravel" },
];
const stvGround = (u: Volume["u"], w: Volume["w"]): Volume => ({ ...flat(u, w, STV_PIER - 0.05), facade: "concrete_stevenson_ground", floors: 1 });
const stvPlant = (u: Volume["u"], w: Volume["w"], top: number, y0: number): Volume => ({ ...flat(u, w, top, y0), solidWall: "towerConcrete" });
// Hoop bike rack across the u axis: two thin posts and a top bar.
const stvRack = (u: number, w: number): Slab[] => [
  { u: [u - 0.4, u - 0.35], w: [w, w + 0.05], y0: 0, h: 0.85, tone: "iron" },
  { u: [u + 0.35, u + 0.4], w: [w, w + 0.05], y0: 0, h: 0.85, tone: "iron" },
  { u: [u - 0.4, u + 0.4], w: [w, w + 0.05], y0: 0.8, h: 0.05, tone: "iron" },
];
// Square concrete piers at every pier bay along the named faces of a box, from below grade (or y0) up h.
function stvPiers([u0, u1]: Slab["u"], [w0, w1]: Slab["w"], faces: ("n" | "s" | "e" | "w")[], o: { h?: number; size?: number; bay?: number; y0?: number } = {}): Slab[] {
  const { h = STV_PIER, size = 0.8, bay = STV_PIER_BAY, y0 } = o;
  const out: Slab[] = [];
  const line = (a: number, b: number, at: (t: number) => [number, number]) => {
    const n = Math.max(1, Math.round(Math.abs(b - a) / bay));
    for (let i = 0; i <= n; i++) {
      const [u, w] = at(a + (b - a) * i / n);
      out.push({ u: [u - size / 2, u + size / 2], w: [w - size / 2, w + size / 2], y0: y0 ?? -1.5, h: y0 === undefined ? h + 1.5 : h, tone: "towerConcrete" });
    }
  };
  const inset = size / 2;
  if (faces.includes("s")) line(w0 + inset, w1 - inset, (w) => [u0 + inset, w]);
  if (faces.includes("n")) line(w0 + inset, w1 - inset, (w) => [u1 - inset, w]);
  if (faces.includes("w")) line(u0 + inset, u1 - inset, (u) => [u, w0 + inset]);
  if (faces.includes("e")) line(u0 + inset, u1 - inset, (u) => [u, w1 - inset]);
  return out;
}
// Open iron fence: vertical bars and a top rail around a pad.
function stvFence([u0, u1]: Slab["u"], [w0, w1]: Slab["w"], h: number, gap = 0.3, bar = 0.05): Slab[] {
  const out: Slab[] = [];
  for (let u = u0; u <= u1 + 1e-6; u += gap) for (const w of [w0, w1]) out.push({ u: [u, u + bar], w: [w, w + bar], y0: 0.35, h, tone: "iron" });
  for (let w = w0 + gap; w < w1; w += gap) for (const u of [u0, u1]) out.push({ u: [u, u + bar], w: [w, w + bar], y0: 0.35, h, tone: "iron" });
  for (const u of [u0, u1]) out.push({ u: [u, u + bar], w: [w0, w1 + bar], y0: 0.35 + h, h: 0.06, tone: "iron" });
  for (const w of [w0, w1]) out.push({ u: [u0, u1 + bar], w: [w, w + bar], y0: 0.35 + h, h: 0.06, tone: "iron" });
  return out;
}

// East-facing arcade observed from the Peabody bridge. The north terrace turns west
// and reaches campus grade at the west end while the avenue remains below.
const mrbGallery: Slab[] = [
  { u: [-400.45, -365.9], w: [288.55, 294.7], y0: 5.72, h: 0.40, tone: "patio", facadeGrade: true },
  { u: [-365.9, -362.15], w: [245.15, 294.7], y0: 5.72, h: 0.40, tone: "patio", facadeGrade: true },
  { u: [-362.15, -359.6], w: [245.15, 251], y0: 5.72, h: 0.40, tone: "patio", facadeGrade: true },
  { u: [-399.2, -365.9], w: [288.40, 288.60], y0: 5.72, h: 5.98, tone: "limestone" },
  { u: [-399.2, -366.5], w: [288.5, 294.7], y0: 11.45, h: 0.25, tone: "limestone" },
  { u: [-365.9, -362.15], w: [294.35, 294.65], y0: 6.12, h: 1.05, tone: "stone" },
  { u: [-362.42, -362.15], w: [251, 294.65], y0: 6.12, h: 1.05, tone: "stone" },
];
for (const station of [-398.7, -392.4, -386.1, -379.8, -373.5, -367.2]) {
  mrbGallery.push(
    { u: [station - 0.48, station + 0.48], w: [293.6, 294.7], y0: 0, h: 11.45, tone: "limestone" },
    { u: [station - 0.13, station + 0.13], w: [293.49, 293.61], y0: 8.6, h: 0.72, tone: "iron" },
    { u: [station - 0.085, station + 0.085], w: [293.47, 293.50], y0: 8.7, h: 0.52, tone: "white" },
  );
}
// Black guard along the open side between the stone columns.
mrbGallery.push({ u: [-400.4, -365.9], w: [293.48, 293.56], y0: 7.15, h: 0.08, tone: "iron" });
for (let u = -400.32; u < -365.9; u += 0.16) {
  mrbGallery.push({ u: [u, u + 0.025], w: [293.49, 293.53], y0: 6.12, h: 1.04, tone: "iron" });
}
for (const start of [-396.5, -390.2, -383.9]) {
  mrbGallery.push({ u: [start, start + 3.7], w: [288.60, 288.65], y0: 7.2, h: 2.8, tone: "slate" });
  for (let j = 0; j < 14; j++) {
    mrbGallery.push({ u: [start, start + 3.7], w: [288.65, 288.72], y0: 7.22 + j * 0.20, h: 0.055, tone: "towerConcrete" });
  }
}

// Plans follow local OSM rings. Roof heights use the 0.5 m USGS building-return grid,
// relative to the runtime terrain base. Rectangles approximate beveled and curved walls.
// Facades and small rooftop details still need closer reference views.
// Black iron fence along w at u: bars and a top rail.
function stvRailing(u: number, [a, b]: [number, number]): Slab[] {
  return [...Array.from({ length: Math.floor((b - a) / 0.3) + 1 }, (_, i): Slab => ({ u: [u - 0.025, u + 0.025], w: [a + i * 0.3, a + i * 0.3 + 0.05], h: 1.1, tone: "iron" })), { u: [u - 0.04, u + 0.04], w: [a, b], y0: 1.1, h: 0.07, tone: "iron" }];
}
// Library glazing on the sunken court, on the line `at` along the u or w grid line, facing `into` the court:
// glass to the court floor, iron mullions, concrete columns and the deck edge beam.
function stvGlass(line: "u" | "w", at: number, [a, b]: [number, number], into: 1 | -1): Slab[] {
  const box = (span: [number, number], from: number, to: number, y0: number, h: number, tone: Slab["tone"]): Slab => {
    const across: [number, number] = [Math.min(at + into * from, at + into * to), Math.max(at + into * from, at + into * to)];
    return line === "u" ? { u: across, w: span, y0, h, tone } : { u: span, w: across, y0, h, tone };
  };
  const posts = (gap: number): number[] => { const n = Math.max(1, Math.round((b - a) / gap)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
  const post = (p: number, half: number): [number, number] => [Math.max(a, p - half), Math.min(b, p + half)];
  return [
    box([a, b], -0.1, 0.04, -3.5, 4.3, "towerGlass"),
    box([a, b], -0.1, 0.06, 0.8, 0.7, "towerConcrete"),
    ...posts(1.5).map((p) => box(post(p, 0.04), 0.04, 0.09, -3.5, 4.3, "iron")),
    ...posts(4.5).map((p) => box(post(p, 0.2), 0.04, 0.4, -3.5, 4.4, "towerConcrete")),
  ];
}
// Pale kerb strips around a planting bed, drawn just above the brick so they do not flicker.
function stvKerb(ring: [number, number][]): Pavement[] {
  return ring.map(([u, w], i): Pavement => {
    const [u2, w2] = ring[(i + 1) % ring.length]!, len = Math.hypot(u2 - u, w2 - w), du = (-(w2 - w) / len) * 0.15, dw = ((u2 - u) / len) * 0.15;
    return { points: [[u + du, w + dw], [u2 + du, w2 + dw], [u2 - du, w2 - dw], [u - du, w - dw]], y: 1.56, tone: "patio" };
  });
}

export const CAMPUS_FITS_ACADEMIC: Readonly<Partial<Record<string, Massing>>> = {
  "relation/7779786": { // Vanderbilt Law School
    grid: 58.6,
    volumes: [
      // The Law/Owen view shows the flat stepped roofs and the tree canopy over the court.
      flat([154.7, 178.2], [82.9, 90.2], 18.2),
      flat([144.8, 200], [90.2, 109.5], 14.8),
      flat([178.2, 200], [88.4, 90.2], 15.1),
      flat([150.5, 187.4], [109.5, 116.7], 14.8),
      flat([153.7, 179.5], [93.5, 116.7], 18.9, 14.8),
      flat([154.7, 178.2], [90.2, 93.5], 18.2, 14.8),

      // Library wing and the low roof surrounding the OSM courtyard.
      flat([145, 150.5], [116, 116.7], 12.7),
      flat([145, 212.55], [116.7, 143], 12.7),
      flat([147.5, 157.5], [118.5, 139], 15.5, 12.7),
      flat([160, 174], [117, 119.5], 16.2, 12.7),
      flat([189.6, 200.1], [116.7, 127.6], 15.7, 12.7),
      flat([141.8, 145], [140.35, 147.1], 10),
      flat([145, 146.65], [143, 147.1], 10),
      flat([146.65, 158.2], [143, 180.35], 10.1),
      flat([158.2, 175.4], [143, 147.8], 13.1),
      flat([158.2, 175.4], [168.7, 180.35], 10.1),
      flat([175.4, 191.15], [143, 180.35], 10.1),
      flat([181.6, 190.5], [143, 147.7], 12.7, 10.1),
      flat([191.15, 212.55], [143, 180.35], 10.7),
      flat([205.8, 212.55], [143, 146.1], 12.7, 10.7),
      flat([192.4, 201.2], [151.1, 171], 13.6, 10.7),
      flat([205.2, 212.55], [151.1, 171.3], 14, 10.7),
    ].map((volume) => ({ ...volume, roofColor: "gravel" })),
  },

  "way/544597163": { // Stevenson Center Complex
    grid: 5.5, bayWidth: STV_BAY, baseH: 0, // concrete piers and panels run to grade, no grey plinth band
    volumes: [
      // South tower on a recessed ground storey (photos sv-south-h315, ge-low-from-southwest). Lidar 30.3 m.
      ...stvTower([-440.7, -395.1], [86.2, 106.4]),
      ...stvTower([-427.6, -396.1], [106.4, 108.1]),
      stvGround([-439.2, -396.6], [87.7, 104.9]),
      stvGround([-427.6, -396.6], [104.9, 108.1]),
      // The south face is nearly blank brick (sv-south-h315): a thin solid skin over the frame tile, bands and slits are slabs.
      { ...flat([-441, -440.7], [86.2, 106.4], 30.3, STV_PIER), solidWall: "brick" },
      // Glass stair link between the two south towers, recessed 7.5 m from the west faces (sv-west-glass-link).
      { ...flat([-395.1, -391], [93.7, 101.1], 30.3), solidWall: "garlandGlass" },
      { ...flat([-396.1, -392.2], [101.1, 108.1], 6), facade: "concrete" },
      // East-west slab, same frame and piers as the south tower.
      ...stvTower([-391, -372.5], [78.9, 141.9]),
      ...stvTower([-392.2, -391], [101.1, 141.9]),
      stvGround([-389.5, -374], [80.4, 141.9]),
      // Rooftop plant, penthouses and the low service connectors (lidar returns, ge-oblique-from-south).
      stvPlant([-433.3, -425.7], [100.5, 106.4], 32.5, 30.3),
      stvPlant([-410.7, -399.3], [100.6, 108.1], 32, 30.3),
      stvPlant([-390.7, -383.8], [118.3, 124], 32, 30.3),
      stvPlant([-382, -375.4], [122.8, 128.7], 36.5, 30.3),
      stvPlant([-387.7, -374.2], [133.1, 138.9], 31.5, 30.3),
      // Plant cluster at the west end of the slab, four units, estimate: ge-top.
      ...[-389, -386, -383, -380].map((u, i) => stvPlant([u, u + 2.4], [81 + (i % 2) * 0.8, 86.2 - (i % 2) * 0.8], 32.3 - (i % 2) * 0.5, 30.3)),
      { ...flat([-427.6, -406.9], [108.1, 117.9], 6.6), facade: "concrete" },
      { ...flat([-423.2, -415], [110.5, 117.9], 8.6, 6.6), facade: "concrete" },
      { ...flat([-406.9, -392.2], [108.1, 117.9], 6), facade: "concrete" },
      // The diagonal stretch of this low connector is approximated in three steps. Dark roofs on the east connector (ge-top).
      { ...flat([-404.9, -392.2], [117.9, 120.6], 6), facade: "concrete", roofColor: "slate" },
      { ...flat([-402.3, -392.2], [120.6, 123.2], 6), facade: "concrete", roofColor: "slate" },
      { ...flat([-399.8, -392.2], [123.2, 125.7], 6), facade: "concrete", roofColor: "slate" },
      { ...flat([-399.3, -392.2], [125.7, 154.6], 6.6), facade: "concrete", roofColor: "slate" },
      { ...flat([-392.2, -391], [141.9, 148], 7), facade: "concrete", roofColor: "slate" },
      // Tan concrete stair tower at the east end of the slab (ge-oblique-from-south, ge-low-from-southeast). Lidar 33.
      { ...flat([-391, -372.5], [141.9, 148], 32.6), facade: "stone_stevenson_stair", bayWidth: 6, floors: 8 },
      // East brick block with white-framed punched windows along the whole east side. Lidar 28.
      { ...flat([-392.2, -334], [148, 154.6], 28), facade: "brick_stevenson_chem", floors: 7 },
      { ...flat([-372.5, -360.3], [137, 148], 30), facade: "brick_stevenson_chem", floors: 8 },
      { ...flat([-366.7, -360.3], [143.9, 148], 35.2, 30), facade: "stone_stevenson_stair", bayWidth: 6, floors: 1 },
      // Chemistry block: brick body, pale gridded north face, white fume hood crown and hoods (ge-low-from-northeast, ge-oblique-from-north).
      { ...flat([-360.3, -334], [116.8, 148], 30), facade: "brick_stevenson_chem", floors: 8 },
      { ...flat([-334, -330.5], [123.2, 146], 30), facade: "concrete_stevenson_chem", floors: 8 },
      { ...flat([-334, -328.4], [146, 154.6], 36), facade: "stone_stevenson_stair", bayWidth: 6, floors: 9 }, // NE stair tower, height estimate: context clue
      { ...flat([-330.5, -328.4], [123.2, 146], 7.3), facade: "concrete" },
      { ...flat([-360.3, -330.5], [117.5, 148], 38, 30), solidWall: "white", roofColor: "membrane" }, // lidar plateau 38
      // Tapered white fume hoods over the east half of the crown, about 5 x 9 m, top 44.5 (lidar 44.5 to 45).
      ...[-361, -354.8, -348.6, -342.4, -336.2].map((a): Volume =>
        ({ u: [a, a + 5], w: [141, 150], y0: 38, eave: 41.5, roof: "hip", ridge: 3, ridgeAlong: "w", solidWall: "white", roofColor: "membrane" })),
      // Canted white units on the west side of the crown, estimate: ge-oblique-from-west.
      ...[-358, -346].map((a): Volume =>
        ({ u: [a, a + 8], w: [118.5, 124.5], y0: 38, eave: 39.3, roof: "hip", ridge: 1.5, ridgeAlong: "u", solidWall: "white", roofColor: "membrane" })),
    ],
    // Observatory dome on the south tower roof (ge-top, ge-oblique-from-west). Lidar bump to about 33 m.
    dome: { u: -428, w: 96.5, base: 30.3, radius: 3, drum: 0.8, rise: 2.4 },
    doors: [
      // Glass entry at the foot of the stair link under a maroon canopy (sv-west-glass-link).
      { u: -393.05, w: 93.7, y: 0, width: 2.4, height: 2.8, axis: "w", flip: true, glazed: true, storefront: true },
    ],
    slabs: [
      ...stvPiers([-440.7, -395.1], [86.2, 106.4], ["s", "w", "n"]),
      ...stvPiers([-440.7, -427.6], [86.2, 106.4], ["e"]),
      ...stvPiers([-391, -372.5], [78.9, 141.9], ["w", "n"]),
      ...stvPiers([-391, -391], [78.9, 93.7], ["s"]),
      ...stvPiers([-392.2, -392.2], [101.1, 141.9], ["s"]),
      // South face of the south tower: paired concrete bands per floor, one slit window per floor, two louvre panels at the top.
      ...Array.from({ length: 7 }, (_, i): Slab[] => {
        const y = STV_PIER + i * (30.3 - STV_PIER) / 7;
        return [
          { u: [-441.2, -441], w: [86.2, 106.4], y0: y, h: 0.3, tone: "towerConcrete" },
          { u: [-441.2, -441], w: [86.2, 106.4], y0: y + 0.45, h: 0.2, tone: "towerConcrete" },
          ...(i < 6 ? [{ u: [-441.1, -441] as [number, number], w: (i % 2 ? [98.55, 100.05] : [92.55, 94.05]) as [number, number], y0: y + 1.6, h: 0.4, tone: "iron" as const }] : []),
        ];
      }).flat(),
      { u: [-441.1, -441], w: [88, 95.5], y0: 27.3, h: 2.5, tone: "slate" },
      { u: [-441.1, -441], w: [97, 104.6], y0: 27.3, h: 2.5, tone: "slate" },
      // Two steel stacks on the slab roof, about 1 m across and 5 m above it (ge-oblique-from-south).
      { u: [-386, -385], w: [96, 97], y0: 30.3, h: 5, tone: "slate" },
      { u: [-386, -385], w: [99, 100], y0: 30.3, h: 5, tone: "slate" },
      { u: [-395.6, -390.4], w: [91.8, 93.7], y0: 3.3, h: 0.4, tone: "terracotta" }, // maroon entry canopy
      { u: [-395.1, -391], w: [93.62, 93.7], y0: STV_PIER, h: 30.3 - STV_PIER, tone: "sky" }, // lighter blue glass over the link face
      // Vertical ribs on the east face of each fume hood (ge-low-from-northeast).
      ...[-361, -354.8, -348.6, -342.4, -336.2].flatMap((a): Slab[] => [1.3, 2.5, 3.7].map((d) => ({ u: [a + d - 0.15, a + d + 0.15], w: [150, 150.35], y0: 38, h: 3.5, tone: "white" }))),
      // Curtain wall mullions on the link west face, about 1.2 m across and 1.9 m up (sv-west-glass-link).
      ...[-395.1, -393.9, -392.7, -391.5].map((u): Slab => ({ u: [u, u + 0.12], w: [93.55, 93.7], y0: STV_PIER, h: 30.3 - STV_PIER, tone: "iron" })),
      ...Array.from({ length: 14 }, (_, i): Slab => ({ u: [-395.1, -391], w: [93.55, 93.7], y0: STV_PIER + i * 1.9, h: 0.12, tone: "iron" })),
      // Steel flue up the south tower east face and the fenced gas tank south of the connector (sv-south-h000, sv-south-h315).
      { u: [-428.6, -427.6], w: [106.4, 107.4], y0: -1, h: 34, tone: "slate" },
      { u: [-436.8, -430.8], w: [108.6, 113.6], h: 0.35, tone: "patio" },
      { u: [-434.6, -432.8], w: [110.2, 112], y0: 0.3, h: 5.2, tone: "white" },
      ...stvFence([-436.6, -431], [108.8, 113.4], 2.4),
      // West entry: bike racks beside the walk and a boulder cluster at its west end (sv-west-glass-link).
      ...[70, 71.5, 73, 74.5, 76, 77.5].flatMap((w) => stvRack(-391.4, w)),
      // Irregular boulders: stacked, turned blocks of different sizes.
      { u: [-396.4, -395.4], w: [66.5, 67.6], h: 0.7, turn: 20, tone: "stone" },
      { u: [-396.2, -395.6], w: [66.8, 67.3], h: 0.95, turn: 62, tone: "stone" },
      { u: [-395.6, -394.8], w: [64.8, 65.7], h: 0.55, turn: 50, tone: "stone" },
      { u: [-391.6, -390.6], w: [65.5, 66.4], h: 0.6, turn: 35, tone: "stone" },
      { u: [-391.3, -390.8], w: [65.7, 66.1], h: 0.85, turn: 10, tone: "stone" },
      { u: [-392.4, -391.8], w: [67.2, 67.9], h: 0.4, turn: 75, tone: "stone" },
      { u: [-397.2, -396.6], w: [69, 69.6], h: 0.45, turn: 30, tone: "stone" },
      // Parked cars in the service yard, estimate: ge-oblique-from-south.
      { u: [-430, -425.5], w: [121, 122.9], h: 1.4, tone: "white" },
      { u: [-430, -425.5], w: [124, 125.9], h: 1.4, tone: "slate" },
      { u: [-418, -413.5], w: [121, 122.9], h: 1.4, tone: "terracotta" },
      // Sunken library courtyard (user-courtyard-ge, user-courtyard-photo, user-underpass-sv-a..c). The floor is leveled by
      // CONFIG.terrain.cuts to the underpass grade; plaza level is the building base plus 1.5.
      // The plaza is the library roof and opens only over the court outline in the user's drawing: a wide south part
      // (u -362 to -344.3, w 159.5 to 181) and a narrower north part (w 161 to 178.7). Library glass runs under the edge.
      ...stvGlass("w", 159.5, [-362, -344.3], 1),
      ...stvGlass("u", -344.3, [159.5, 161], 1),
      ...stvGlass("w", 161, [-344.3, -338], 1),
      ...stvGlass("u", -338, [161, 178.7], -1),
      ...stvGlass("u", -362, [159.5, 181], 1),
      // Solid fill behind the glass, the deck over it, and the covered notches at the north end.
      { u: [-362, -338], w: [157.5, 159.4], y0: -3.5, h: 5, tone: "towerConcrete" },
      { u: [-362.6, -362.1], w: [159.4, 181], y0: -3.5, h: 5, tone: "towerConcrete" },
      { u: [-337.9, -337.4], w: [159.4, 181], y0: -3.5, h: 5, tone: "towerConcrete" },
      { u: [-344.2, -338], w: [159.4, 160.9], y0: -3.5, h: 5, tone: "towerConcrete" },
      { u: [-344.3, -338], w: [178.7, 181], y0: 1.15, h: 0.35, tone: "towerConcrete" }, // deck only, open underneath toward the underpass
      // Bridge from the gallery to the spiral stair head.
      { u: [-352.1, -349.5], w: [159.5, 167.4], y0: 1.15, h: 0.35, tone: "towerConcrete" },
      // Parapets around the opening and both sides of the stair bridge.
      ...([
        [[-362, -352.1], [159.2, 159.5]], [[-349.5, -344.3], [159.2, 159.5]], [[-344.6, -344.3], [159.5, 161]],
        [[-344.3, -338], [160.7, 161]], [[-338, -337.7], [161, 178.7]], [[-344.3, -338], [178.7, 179]],
        [[-344.6, -344.3], [178.7, 181]], [[-362.3, -362], [159.5, 181]],
        [[-352.1, -351.9], [159.5, 167]], [[-349.7, -349.5], [159.5, 167]],
      ] as [Slab["u"], Slab["w"]][]).map(([u, w]): Slab => ({ u, w, y0: 1.5, h: 1, tone: "limestone" })),
      // Seen from the underpass (user drawing): a path to the spiral foot between two kerbed beds, two benches along the larger one.
      ...([
        [[-349.5, -338.5], [180.6, 181]], [[-349.5, -349.1], [171.8, 180.6]],
        [[-353.4, -353], [172, 181]], [[-357, -353.4], [180.6, 181]],
      ] as [Slab["u"], Slab["w"]][]).map(([u, w]): Slab => ({ u, w, y0: -3.1, h: 0.4, tone: "patio" })),
      { u: [-349.1, -338.5], w: [171.8, 180.6], y0: -3.1, h: 0.14, tone: "mulch" },
      { u: [-357, -353.4], w: [172, 180.6], y0: -3.1, h: 0.14, tone: "mulch" },
      ...[-348.8, -344.8].flatMap((u): Slab[] => [
        { u: [u, u + 3], w: [181.4, 182], y0: -2.65, h: 0.15, tone: "limestone" }, // seat, 0.45 above the court floor
        { u: [u + 0.35, u + 0.65], w: [181.5, 181.9], y0: -3.1, h: 0.45, tone: "stone" },
        { u: [u + 2.35, u + 2.65], w: [181.5, 181.9], y0: -3.1, h: 0.45, tone: "stone" },
      ]),
      // Slatted benches with backs around the tree bed.
      ...[[-363.8, 162, 1], [-363.8, 168, 1], [-366.5, 172.8, 0], [-369.5, 166.3, 1]].flatMap(([u, w, alongW]): Slab[] => alongW
        ? [{ u: [u! - 0.3, u! + 0.2], w: [w! - 1, w! + 1], y0: 1.7, h: 0.12, tone: "stone" }, { u: [u! + 0.2, u! + 0.3], w: [w! - 1, w! + 1], y0: 1.9, h: 0.5, tone: "stone" }, { u: [u! - 0.2, u! + 0.2], w: [w! - 0.9, w! + 0.9], y0: 1.2, h: 0.5, tone: "iron" }]
        : [{ u: [u! - 1, u! + 1], w: [w! - 0.3, w! + 0.2], y0: 1.7, h: 0.12, tone: "stone" }, { u: [u! - 1, u! + 1], w: [w! + 0.2, w! + 0.3], y0: 1.9, h: 0.5, tone: "stone" }, { u: [u! - 0.9, u! + 0.9], w: [w! - 0.2, w! + 0.2], y0: 1.2, h: 0.5, tone: "iron" }]),
      // Lamp posts (estimates from user-courtyard-photo).
      ...[[-368, 158.5], [-335, 157], [-364.5, 176]].flatMap(([u, w]): Slab[] => [
        { u: [u! - 0.08, u! + 0.08], w: [w! - 0.08, w! + 0.08], y0: 1.3, h: 3.6, tone: "iron" },
        { u: [u! - 0.2, u! + 0.2], w: [w! - 0.2, w! + 0.2], y0: 4.9, h: 0.4, tone: "white" },
      ]),
    ],
    stairs: [{ u: -381, w: 189.3, axis: "w", flip: true, width: 7, rise: 1.8, rails: true, light: true }],
    spirals: [{ u: -350.8, w: 169, inner: 0.7, outer: 2.5, top: 1.5, from: 270, sweep: -540 }], // OSM 764482809 and 764482810, ends east into the sunken lawn
    walks: [{ points: [[-393.05, 64], [-393.05, 93.7]], width: 2.2 }, { points: [[-324, 113], [-324, 154.6]], width: 2 }], // second walk keeps the rest of OSM 722827997
    groundRails: [[[-391.6, 69], [-391.6, 86]]], // black bike rail along the walk
    pavements: [
      // Gravel beds either side of the west walk, between and beyond the towers (sv-west-glass-link).
      { points: [[-397, 68], [-393.95, 68], [-393.95, 93.7], [-395.1, 93.7], [-395.1, 86.2], [-397, 86.2]], tone: "cobble2" },
      { points: [[-392.15, 68], [-389.2, 68], [-389.2, 78.9], [-391, 78.9], [-391, 93.7], [-392.15, 93.7]], tone: "cobble2" },
      // Concrete apron to the piers on the south and east of the south tower (sv-south-h315).
      { points: [[-443.7, 83.2], [-440.7, 83.2], [-440.7, 106.4], [-443.7, 106.4]], tone: "patio" },
      { points: [[-443.7, 106.4], [-427.6, 106.4], [-427.6, 108.6], [-443.7, 108.6]], tone: "patio" },
      // Service yard and parking inside the L, estimate: ge-oblique-from-south and ge-top.
      { points: [[-438, 118], [-407, 118], [-407, 143], [-438, 143]], tone: "patio" },
      // Red brick patio above the courtyard, running south to the Medical Research Building (user-patio-ground, user-patio-top2).
      // The two open beds and their cut corners follow the user's drawing (user-square-drawing).
      // Flat brick over the library roof: gallery, north terrace out to the Mathematics wall, and the two covered notches.
      { points: [[-362, 154.6], [-338, 154.6], [-338, 159.5], [-362, 159.5]], y: 1.5, tone: "redBrick" },
      { points: [[-344.3, 159.5], [-338, 159.5], [-338, 161], [-344.3, 161]], y: 1.5, tone: "redBrick" },
      { points: [[-344.3, 178.7], [-338, 178.7], [-338, 181], [-344.3, 181]], y: 1.5, tone: "redBrick" },
      { points: [[-338, 154.6], [-319.5, 154.6], [-319.5, 170.6], [-305, 170.6], [-305, 180.6], [-338, 180.6]], y: 1.5, tone: "redBrick" },
      { points: [[-388, 155], [-362, 155], [-362, 159], [-388, 159]], y: 1.5, tone: "redBrick" },
      { points: [[-388, 159], [-382, 159], [-382, 173], [-388, 173]], y: 1.5, tone: "redBrick" },
      { points: [[-371, 159], [-362, 159], [-362, 173], [-374, 173]], y: 1.5, tone: "redBrick" },
      { points: [[-388, 173], [-362, 173], [-362, 174], [-388, 174]], y: 1.5, tone: "redBrick" },
      { points: [[-388, 174], [-368.5, 174], [-374, 181], [-372, 183], [-372, 189], [-388, 189]], y: 1.5, tone: "redBrick" },
      { points: [[-372, 183], [-363, 180.4], [-363, 174], [-362, 174], [-362, 189], [-372, 189]], y: 1.5, tone: "redBrick" },
      ...stvKerb([[-374, 173], [-382, 173], [-382, 159], [-371, 159]]),
      // Solid soil in the bed beside the court, the ground under its court side is cut away.
      { points: [[-363, 174], [-368.5, 174], [-374, 181], [-372, 183], [-363, 180.4]], y: 1.45, tone: "lawn", foundation: true },
      ...stvKerb([[-363, 174], [-368.5, 174], [-374, 181], [-372, 183], [-363, 180.4]]),
    ],
  },

  "way/544597263": { // Molecular Biology: the wing over the underpass into the library courtyard (user-underpass-sv-a..c)
    grid: 5.5, bayWidth: STV_BAY, baseH: 0,
    volumes: [
      // Rough concrete ground walls either side of the 16 m underpass, u -357 to -341.
      { ...flat([-370.7, -357], [180.7, 197.3], 4), facade: "concrete", floors: 1 },
      { ...flat([-341, -312.9], [180.7, 197.3], 4), facade: "concrete", floors: 1 },
      // Framed brick floors bridging over it, lidar eave 27 m.
      { ...flat([-370.7, -312.9], [180.6, 197.4], 23.5, 4), facade: "brick_stevenson", floors: 6 },
      { ...flat([-370.7, -312.9], [180.6, 197.4], 27, 23.5), facade: "brick_stevenson_top", floors: 1, roofColor: "gravel" },
    ],
    slabs: [
      // Deep concrete girder along both long faces.
      ...[180.35, 197.4].map((w): Slab => ({ u: [-370.7, -312.9], w: [w, w + 0.25], y0: 3.5, h: 2.2, tone: "towerConcrete" })),
      // Pale ceiling and the concrete beams running through the underpass.
      { u: [-357, -341], w: [180.7, 197.3], y0: 3.85, h: 0.15, tone: "limestone" },
      ...[-354.2, -351.4, -348.6, -345.8, -343].map((u): Slab => ({ u: [u - 0.2, u + 0.2], w: [180.7, 197.3], y0: 3.35, h: 0.5, tone: "towerConcrete" })),
      // Rough concrete walls lining the underpass.
      { u: [-357.05, -356.95], w: [180.7, 197.3], h: 3.9, tone: "stone" },
      { u: [-341.05, -340.95], w: [180.7, 197.3], h: 3.9, tone: "stone" },
      ...[180.55, 197.35].flatMap((w): Slab[] => [{ u: [-370.7, -357], w: [w, w + 0.1], h: 3.9, tone: "stone" }, { u: [-341, -312.9], w: [w, w + 0.1], h: 3.9, tone: "stone" }]),
      // Library entrance glazing on the south wall.
      { u: [-356.95, -356.85], w: [187, 194], h: 2.8, tone: "towerGlass" },
      // Ribbed brown concrete on the underpass walls and the wing walls either side (user's street views).
      ...[-357, -341.15].flatMap((u) => Array.from({ length: 28 }, (_, i): Slab => ({ u: [u, u + 0.15], w: [180.7 + i * 0.6, 181 + i * 0.6], h: 3.5, tone: "ribConcrete" }))),
      ...[[-363, -357], [-341, -334]].flatMap(([a, b]): Slab[] => [
        { u: [a!, b!], w: [197.4, 197.8], h: 4, tone: "ribConcrete" },
        ...Array.from({ length: Math.floor((b! - a!) / 0.6) }, (_, i): Slab => ({ u: [a! + i * 0.6, a! + i * 0.6 + 0.3], w: [197.8, 197.95], h: 4, tone: "ribConcrete" })),
      ]),
      { u: [-356.3, -355.7], w: [185, 185.6], h: 1.2, tone: "door" }, // bin
      // Verdigris spiked sculpture on a concrete plinth, in the rock bed: two uprights, a head and rows of spikes.
      { u: [-349.8, -348.2], w: [199.4, 201], h: 1.3, tone: "towerConcrete" },
      ...[-349.6, -348.8].map((u): Slab => ({ u: [u, u + 0.4], w: [200, 200.4], y0: 1.3, h: 3.2, tone: "copperGreen" })),
      { u: [-350, -347.9], w: [199.9, 200.5], y0: 4.5, h: 0.45, tone: "copperGreen" },
      ...Array.from({ length: 11 }, (_, i): Slab => ({ u: [-350.1, -347.9], w: [200.15, 200.25], y0: 1.55 + i * 0.27, h: 0.07, tone: "copperGreen" })),
      // River rocks over the bed.
      ...Array.from({ length: 150 }, (_, i): Slab => {
        const u = -351.8 + ((i * 0.618) % 1) * 5.6, w = 190 + ((i * 0.4142) % 1) * 13, r = 0.12 + (i % 5) * 0.035;
        return { u: [u - r, u + r], w: [w - r * 0.8, w + r * 0.8], h: 0.08 + (i % 3) * 0.05, turn: (i * 47) % 90, tone: i % 3 ? "cobble" : "cobble2" };
      }),
      // Iron fences either side of the south walk, bike racks and parked scooters behind them.
      ...stvRailing(-352.4, [203, 212]),
      ...stvRailing(-357.2, [199, 212]),
      ...[200, 201.5, 203, 204.5].flatMap((w) => stvRack(-359, w)),
      ...[205, 207, 209].flatMap((w): Slab[] => [
        { u: [-353, -352.7], w: [w, w + 0.7], y0: 0.12, h: 0.1, tone: "iron" },
        { u: [-352.9, -352.8], w: [w + 0.6, w + 0.68], y0: 0.2, h: 0.95, tone: "iron" },
        { u: [-353.1, -352.6], w: [w + 0.6, w + 0.68], y0: 1.15, h: 0.07, tone: "iron" },
      ]),
      // Tall brown lamp post and the two banded bollards by the walk.
      { u: [-356.8, -356.55], w: [212, 212.25], h: 4.5, tone: "door" },
      { u: [-356.95, -356.4], w: [211.85, 212.4], y0: 4.5, h: 0.3, tone: "iron" },
      ...[-340.3, -338.5].flatMap((u): Slab[] => [
        { u: [u, u + 0.25], w: [211.5, 211.75], h: 1, tone: "iron" },
        { u: [u - 0.01, u + 0.26], w: [211.49, 211.76], y0: 0.75, h: 0.1, tone: "terracotta" },
      ]),
      // Raised planter with a grey stone kerb south of the entrance, planted from CONFIG.trees.planted.
      ...([[[-370, -362], [198, 198.4]], [[-370, -362], [205.6, 206]], [[-370, -369.6], [198.4, 205.6]], [[-362.4, -362], [198.4, 205.6]]] as [Slab["u"], Slab["w"]][])
        .map(([u, w]): Slab => ({ u, w, h: 0.6, tone: "slate" })),
      { u: [-369.6, -362.4], w: [198.4, 205.6], h: 0.45, tone: "mulch" },
    ],
    pavements: [
      // Two walks pass either side of the rock bed and sculpture, mulch beds with trees out front.
      { points: [[-353, 181], [-338.5, 181], [-338.5, 188], [-353, 188]], tone: "patio" },
      { points: [[-353, 171.6], [-349.5, 171.6], [-349.5, 181], [-353, 181]], tone: "patio" }, // path to the spiral
      { points: [[-357, 180.7], [-352.4, 180.7], [-352.4, 214], [-357, 214]], tone: "patio" },
      { points: [[-346, 180.7], [-341, 180.7], [-341, 214], [-346, 214]], tone: "patio" },
      { points: [[-352.4, 188], [-346, 188], [-346, 204], [-352.4, 204]], tone: "cobble2" },
      { points: [[-352.4, 204], [-346, 204], [-346, 214], [-352.4, 214]], tone: "mulch" },
      { points: [[-341, 198], [-334, 198], [-334, 214], [-341, 214]], tone: "mulch" },
    ],
  },

  "way/544413713": { // Stevenson Center for Mathematics
    grid: 5.5, bayWidth: STV_MATH_BAY, baseH: 0, // grid 5.5 keeps one frame with the complex (OSM ring sits within 0.3 m)
    volumes: [
      // Three storeys, flat roof, lidar 11 m (sv-north-math-entry): brick ground behind a north arcade, a brick middle floor with a
      // low window band, and a top floor recessed 1.2 m behind concrete columns under a concrete fascia.
      { ...flat([-319.5, -307.3], [119.4, 170.5], STV_MATH_ARCADE - 0.05), facade: "brick_stevenson_chem", floors: 1 },
      { ...flat([-320, -303.8], [118.9, 171], 7.4, STV_MATH_ARCADE), facade: "brick_stevenson_math", floors: 1 },
      { ...flat([-320, -305], [118.9, 171], 10.4, 7.4), facade: "brick_stevenson_top", floors: 1 },
      { ...flat([-320, -303.8], [118.9, 171], 11, 10.4), solidWall: "towerConcrete", roofColor: "gravel" },
      stvPlant([-317, -311], [120, 124.5], 13, 11),
      stvPlant([-317, -311], [133, 137], 13, 11),
    ],
    doors: [{ u: -307.3, w: 126.9, y: 0, width: 1.8, height: 2.6, painted: true }], // red door at the back of the arcade, mid-bay between piers at 124.4 and 129.5
    slabs: [
      ...stvPiers([-304.4, -304.4], [118.9, 171], ["n"], { h: STV_MATH_ARCADE, size: 0.6, bay: STV_MATH_BAY }),
      ...stvPiers([-304.4, -304.4], [118.9, 171], ["n"], { y0: 7.4, h: 3, size: 0.6, bay: STV_MATH_BAY }), // loggia columns over the piers
      { u: [-302.6, -301.9], w: [134, 143], h: 0.6, tone: "patio" }, // planter wall beside the forecourt
      // Bike racks on the forecourt.
      ...[121.5, 122.7, 123.9, 125.1].flatMap((w) => stvRack(-300.2, w)),
      { u: [-304, -303.7], w: [118.9, 171], y0: 3.1, h: 0.7, tone: "towerConcrete" }, // plain pale band over the arcade, no lettering
      // Shrubs in the planter.
      { u: [-302.5, -302], w: [134.3, 137.5], h: 1.1, tone: "umbrellaGreen" },
      { u: [-302.5, -302], w: [137.8, 140.2], h: 0.9, tone: "umbrellaGreen" },
      { u: [-302.5, -302], w: [140.5, 142.7], h: 1.25, tone: "umbrellaGreen" },
    ],
    // Brick forecourt in front of the entry, about 12 x 8 m (sv-north-math-entry).
    pavements: [{ points: [[-307.3, 120], [-295.8, 120], [-295.8, 133.5], [-307.3, 133.5]], tone: "plaza" }], // runs under the arcade to the door
  },

  "way/261715431": { // Bryan Building
    grid: 59.8,
    volumes: [
      // The western view shows the low flat roof beside the taller neighboring buildings.
      flat([-254.05, -224.15], [230.8, 266.5], 5.5),
      flat([-224.15, -209.05], [238, 266.5], 5.6),
      flat([-209.05, -193.65], [238, 250.1], 5.6),
      flat([-243.5, -225.5], [242.5, 258], 6.4, 5.5),
      flat([-225.5, -220.1], [247.2, 255.8], 6.8, 5.6),
    ],
  },

  "way/461630342": { // Science and Engineering Building
    grid: 8,
    volumes: [
      // Rounded and angled perimeter walls are represented by stepped bounds.
      flat([-621.5, -610.5], [-232.1, -228.5], 4.4),
      flat([-636.1, -627.1], [-226.5, -214.1], 43.8),
      flat([-627.1, -615], [-227.1, -222], 36),
      flat([-615, -603], [-228.5, -219.8], 40.2),
      flat([-635.3, -603], [-214.1, -205.2], 43.8),
      flat([-635.3, -603], [-205.2, -193], 43.8),
      flat([-634.7, -602.1], [-193, -163.5], 43.8),
      flat([-627.1, -615], [-222, -214.1], 43.8),
      flat([-615, -604], [-219.8, -214.1], 43.8),
      flat([-637.1, -627.1], [-214.1, -195.8], 43.8),
      flat([-636, -635.3], [-195.8, -193], 43.8),
      flat([-640.5, -637.1], [-213.5, -195.8], 5.8),
      flat([-629.9, -627.4], [-164, -162.5], 43.8),
      flat([-627.4, -602.1], [-163.5, -162.5], 43.8),
      flat([-633.6, -626.8], [-211.4, -184], 46.6, 43.8),
      flat([-623.2, -616], [-219.3, -215.5], 46.7, 43.8),
      flat([-622.3, -616.6], [-193.7, -177.7], 45.5, 43.8),
      flat([-611.2, -605.6], [-214, -174.5], 45.7, 43.8),

      flat([-603, -600.5], [-205.2, -201.5], 40.1),
      flat([-603, -601.4], [-201.5, -193], 40.1),
      flat([-602.1, -600.7], [-193, -171.2], 40.1),
      flat([-601.4, -598], [-201.5, -193], 18.4),
      flat([-600.7, -598], [-193, -175.5], 18.4),
      flat([-598, -588.8], [-206.5, -175.5], 18.4),
      flat([-588.8, -585.5], [-202.5, -173], 18.9),
      flat([-585.5, -583.25], [-196, -178], 18.9),
      flat([-599.9, -592.4], [-175.5, -162.8], 21.5),
      flat([-592.4, -589.4], [-173.1, -165.3], 21.5),
      flat([-599.9, -592.4], [-162.8, -154.9], 13.4),
      flat([-626.6, -599.9], [-162.5, -154.5], 13.4),
    ],
  },

  "way/461630341": { // Olin Hall
    grid: 6.4,
    volumes: [
      // The low south edge is distinct from the surveyed 34 m main roof.
      flat([-621.2, -584.4], [-171.4, -164.5], 5.5),
      flat([-621.2, -584.4], [-171.4, -169.7], 9.8, 5.5),
      flat([-621.2, -584.4], [-165.6, -163.7], 14.2),
      flat([-621.8, -584.4], [-163.7, -151.8], 34.1),
      flat([-627.3, -621.8], [-161.2, -147.8], 33.5),
      flat([-621.8, -584.4], [-151.8, -141.1], 32.2),
      flat([-626.7, -625.45], [-147.8, -141.1], 7.8),
      flat([-625.45, -621.8], [-147.8, -141.1], 32.4),
      flat([-627.2, -622.5], [-141.1, -132.5], 7.6),
      flat([-622.5, -619.1], [-141.1, -141], 32.2),
      flat([-619.1, -587.2], [-141.1, -140.5], 7.2),
      flat([-586.6, -584.4], [-141.1, -140.3], 32.2),
      flat([-584.4, -578.6], [-161.5, -147.5], 34.3),
    ],
  },

  "way/544597154": { // Biological Sciences Building / Medical Research Building III
    grid: 6.5,
    slabs: mrbGallery,
    volumes: [
      flat([-399.1, -384.2], [195, 196], 41.3),
      flat([-399.25, -370.8], [196, 245.1], 49.4),
      flat([-370.8, -367.4], [197.3, 210.3], 42.3),
      flat([-367.4, -362.7], [207.4, 210.3], 42.3),
      // Set the ground floor behind the mapped campus sidewalk at the west exit.
      flat([-370.8, -361.8], [210.3, 245.1], 45.9),
      flat([-361.8, -360], [210.3, 245.1], 45.9, 11.7),
      flat([-399.4, -371.6], [245.1, 257], 51.5),
      flat([-399.4, -371.6], [257, 283.8], 49.3),
      flat([-371.6, -365.25], [245.1, 283.8], 45.4),
      flat([-365.25, -362.6], [245.1, 267.5], 18.7, 11.7),
      flat([-399.35, -365.9], [283.8, 286.9], 46),
      flat([-399.2, -366.5], [286.9, 288.5], 40.8),
      flat([-399.2, -366.5], [288.5, 289.7], 40.8, 11.7),
      flat([-399.1, -371.6], [289.7, 291.5], 30.5, 11.7),
      flat([-371.6, -366.5], [289.7, 291.5], 38, 11.7),
      flat([-399.1, -371.6], [291.5, 294.7], 30.5, 11.7),

      // Broad returns rise above the main roof at both sides of the plant areas.
      flat([-398, -390.4], [208.4, 232], 57.6, 49.4),
      flat([-371.5, -363.7], [219.2, 238.7], 57.1, 45.9),
      flat([-398, -390.5], [258.6, 279], 57.6, 49.3),
      flat([-375, -368.1], [258.6, 279], 57.6, 45.4),
    ],
  },

  "way/544597208": { // Ben Schulman Center for Jewish Life
    grid: 55.4,
    volumes: [
      // The Memorial-side image supports the low flat roof and clipped outline.
      flat([-492.2, -481], [113.9, 119.9], 9),
      flat([-492.7, -474.5], [119.9, 126.9], 5.4),
      flat([-492.7, -479.2], [119.9, 126.9], 9, 5.4),
      flat([-493.5, -471.8], [126.9, 132.7], 7.1),
      flat([-493.5, -477.5], [126.9, 132.7], 8.4, 7.1),
      flat([-493.5, -485.5], [132.7, 138.3], 5.4),
      flat([-485.5, -471.8], [132.7, 138.3], 7.1),
      flat([-493.5, -471.8], [138.3, 148.35], 7.1),
      flat([-484.4, -476.6], [134.6, 140.4], 9, 7.1),
      flat([-482.4, -476.2], [143.2, 147.3], 9.1, 7.1),
      flat([-489.65, -479.2], [148.35, 150.4], 7.1),
      flat([-479.2, -472.4], [148.35, 152], 7.1),
    ],
  },
};
