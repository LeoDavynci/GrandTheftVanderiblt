// The Round Wing on the west: a 16 sided drum with concrete fins, a ribbon window leaning out under a concrete ledge per bay
// and floor, the upright glazed stair strip and entrance on the west, four cooling towers on the roof and the low glazed podium
// to the south. Roof heights are lidar; bay count, floor lines, the lean and the facade details are estimates from Street View
// 2021, Google Earth 2025 and a 1979 photo.
import { box, unit, type Part } from "./medicalCenterNorthKit";
import type { CantedWindow, Slab, SlabTone } from "./buildingSpecs";

const CU = -491.8, CW = 95.2, R = 16.7;
const FACETS = 16, STEP = 360 / FACETS, ROOF = 34.6;
const APOTHEM = R * Math.cos(Math.PI / FACETS), CHORD = 2 * R * Math.sin(Math.PI / FACETS);
/** Window sills above the base, lowest first: five storeys (the ground here is about 13 above the base). */
const SILLS = [15.2, 19.05, 22.9, 26.75, 30.6];
/** Stair strip landings, set below the window rows as in the photos; the lowest is the door. */
const STAIR_FLOORS = [13.3, 17.25, 21.1, 24.95, 28.8];
const GLASS = 1.75, LEAN = 0.55, SILL_OUT = 0.06;
/** Grid angle 0 faces north, 90 east. Facets facing the link wing have no windows; the west one is the stair strip. */
const LINKED = [67.5, 90, 112.5], STAIR = 270;

const at = (r: number, deg: number, along = 0): [number, number] => {
  const a = deg * Math.PI / 180;
  return [CU + r * Math.cos(a) - along * Math.sin(a), CW + r * Math.sin(a) + along * Math.cos(a)];
};

/** A slab on the drum: centre at radius r and angle deg, `radial` thick and `across` wide along the face. */
function onDrum(deg: number, r: number, radial: number, across: number, y0: number, h: number, tone: SlabTone, along = 0): Slab {
  const [u, w] = at(r, deg, along);
  return box([u - radial / 2, u + radial / 2], [w - across / 2, w + across / 2], y0, h, tone, deg);
}

const outline = Array.from({ length: FACETS }, (_, k) => at(R, k * STEP + STEP / 2));

function facet(k: number): Slab[] {
  const deg = k * STEP;
  const parts: Slab[] = [
    onDrum(deg + STEP / 2, R + 0.3, 0.75, 0.5, 11.5, ROOF + 0.55 - 11.5, "mcnCream"), // fin
    onDrum(deg, APOTHEM + 0.45, 1.3, CHORD + 0.55, ROOF - 0.25 + (k % 2) * 0.01, 0.45, "mcnCream"), // roof rim
    onDrum(deg, APOTHEM + 0.05, 0.3, CHORD + 0.1, ROOF + 0.2 + (k % 2) * 0.01, 0.35, "blairBuff"),
  ];
  if (LINKED.includes(deg)) return parts;
  if (deg === STAIR) {
    parts.push(onDrum(deg, APOTHEM + 0.05, 0.1, 4, 13.3, 19.4, "mcnMint"));
    for (const fl of STAIR_FLOORS) {
      parts.push(onDrum(deg, APOTHEM + 0.11, 0.08, 4.1, fl + 3.1, 0.22, "white"));
      if (fl > 13.3) parts.push(onDrum(deg, APOTHEM + 0.11, 0.06, 2.1, fl + 0.45, 2.45, "recGlass", -0.7));
    }
    for (const t of [-2.05, -0.7, 0.35, 2.05]) parts.push(onDrum(deg, APOTHEM + 0.14, 0.08, 0.14, 13.3, 19.4, "white", t));
    return parts;
  }
  const width = CHORD - 0.6;
  // Brick base and louvred grille under the lowest windows (Street View 2021, heights estimated).
  parts.push(onDrum(deg, APOTHEM + 0.04, 0.08, width, 10, 4.4, "brick"), onDrum(deg, APOTHEM + 0.05, 0.1, width, 14.4, 0.7, "recSlot"),
    ...[14.55, 14.85].map((y) => onDrum(deg, APOTHEM + 0.12, 0.06, width, y, 0.07, "towerConcrete")));
  SILLS.forEach((sill, i) => {
    const next = SILLS[i + 1] ?? ROOF - 0.25, head = sill + GLASS;
    parts.push(
      onDrum(deg, APOTHEM + 0.03, 0.06, width, head + 0.2, next - head - 0.2, "paving"), // tan brick spandrel above the ledge
      onDrum(deg, APOTHEM + (SILL_OUT + LEAN + 0.22) / 2, SILL_OUT + LEAN + 0.22, width + 0.15, head, 0.2, "limestone"), // ledge over the glass
    );
  });
  return parts;
}

/** The leaning ribbon windows: every bay but the stair strip and the side joined to the link wing. */
const WINDOWS: CantedWindow[] = Array.from({ length: FACETS }, (_, k) => k * STEP)
  .filter((deg) => deg !== STAIR && !LINKED.includes(deg))
  .flatMap((facing) => {
    const [u, w] = at(APOTHEM + SILL_OUT, facing);
    return SILLS.map((y): CantedWindow => ({ u, w, facing, y, width: CHORD - 0.6, height: GLASS, lean: LEAN, panes: 5 }));
  });

/** One rooftop cooling tower on short steel legs, two fan rings on top. */
function coolingTower(u: number, w: number, du: number, dw: number): Slab[] {
  const legs = [-1, 1].flatMap((a) => [-1, 1].map((b) =>
    box([u + a * (du / 2 - 0.4) - 0.15, u + a * (du / 2 - 0.4) + 0.15], [w + b * (dw / 2 - 0.4) - 0.15, w + b * (dw / 2 - 0.4) + 0.15], ROOF, 1.4, "iron")));
  const fan = (fu: number, fw: number): Slab[] => [0, 45].map((turn) => box([fu - 1.3, fu + 1.3], [fw - 1.3, fw + 1.3], 39.6, 0.45 + turn / 4500, "recSlot", turn));
  const side = du > dw ? [[u - du / 4, w], [u + du / 4, w]] : [[u, w - dw / 4], [u, w + dw / 4]];
  return [
    ...legs,
    box([u - du / 2, u + du / 2], [w - dw / 2, w + dw / 2], ROOF + 1.4, 3.6, "bensonSlate"),
    box([u - du / 2 - 0.12, u + du / 2 + 0.12], [w - dw / 2 - 0.12, w + dw / 2 + 0.12], ROOF + 2.4, 0.2, "recSlot"),
    ...side.flatMap(([fu, fw]) => fan(fu!, fw!)),
  ];
}

/** Low podium round the south and west of the drum (lidar 15.5), white roof edge and a pale glass band. */
const PODIUM: [number, number][] = [[-501, 78.2], [-512.3, 78.2], [-512.5, 93], [-512, 98], [-510.4, 103], [-508, 107], [-501.6, 109.5], [-501, 101]];

export const ROUND_WING: Part = {
  canted: WINDOWS,
  volumes: [
    { u: [CU - R, CU + R], w: [CW - R, CW + R], outline, eave: ROOF, roof: "flat", solidWall: "mcnCream", roofColor: "membrane" },
    { u: [-512.5, -501], w: [78.2, 109.5], outline: PODIUM, eave: 15.5, roof: "flat", solidWall: "towerConcrete", roofColor: "membrane", coping: true },
  ],
  slabs: [
    ...Array.from({ length: FACETS }, (_, k) => facet(k)).flat(),
    ...coolingTower(-482.9, 95.4, 8.6, 7.6),
    ...coolingTower(-491.8, 86.4, 7.6, 8.6),
    ...coolingTower(-491.6, 104.2, 7.6, 8.6),
    ...coolingTower(-500.4, 95.3, 8.2, 7.6),
    ...unit(-491.8, 95.3, 4, 4, ROOF, 1),
    // Podium glazing on the south and west faces.
    box([-512.42, -512.3], [79, 92.5], 13.2, 1.6, "garlandCurtain"),
    box([-512.3, -501], [78.06, 78.2], 14, 1.5, "calhounRing"), // white upper band of the low wall on the west (Street View 2021); over bright so it stays white in shade
    box([-512.3, -501], [78.1, 78.2], 11, 3.4, "calhounSoffit"), // grey brown base under it
    ...[80.5, 83.5, 86.5, 89.5].map((w) => box([-512.47, -512.4], [w - 0.06, w + 0.06], 13.2, 1.6, "white")),
    // Flat entrance canopy at the foot of the stair strip.
    box([-495, -488.6], [76.5, 78.9], 16.35, 0.3, "libraryConcrete"),
    box([-495.1, -488.5], [76.4, 76.55], 16.3, 0.4, "white"),
  ],
  doors: [{ u: CU, w: CW - APOTHEM, axis: "w", flip: true, y: 13.45, width: 2.2, height: 2.7, glazed: true, storefront: "ivory" }],
};
