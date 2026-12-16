import type { FittedSign, Massing, Slab, Volume } from "./buildingSpecs";
import {
  bladeSign, brickPiers, brickPortal, deckFacade, deckPlates, driveRamp, garageBox, grade, roofLights, roofStripes, stairTower,
  type DeckStack, type GarageRun, type Span,
} from "./garageKit";

// South Garage, OpenStreetMap way/370044424, on the 6.9 degree lidar grid (u about north, w about east).
// Footprint from OSM; heights from lidar (parapet 22.7 m above the base, which sits at the low north corner).
// The ground rises about 4.3 m from Pierce Ave (north) to Children's Way (south), so level G opens to the north
// at grade and is buried along the south side. References: data/reference/south-garage (Earth 2026, Street View
// 2019 to 2025). No plans: deck layout, pitch and mouth sizes are estimates read from the photos.

const N0 = -926.6; // north face (Pierce Ave)
const S0 = -1013.8; // south face (Children's Way)
const WN = -83.0; // west face, north part
const WS = -70.8; // west face, south part
const EN = 76.6; // east face, north part (OSM jogs 75.8 to 77.5, averaged)
const ES = 87.6; // east face, south part
const westStepU = -958.8; // west face steps in here
const eastStepU = -976.9; // east face steps in here

// Lidar parapet 22.7 m; 7 decks above level G at an even pitch (estimate: split levels not modelled).
const stack: DeckStack = { pitch: 3.086, decks: 7, below: 0.5, above: 1.12 }; // bands a little deeper than the slots (sv-nw)
const roof = stack.decks * stack.pitch; // 21.6
const deck = (k: number) => k * stack.pitch;

// Ground along each face above the base, from the baked terrain; the brick knee wall stands about 0.85 m above it (sv-nw).
const kneeAbove = 0.85;
const knee = (table: [number, number][]) => { const g = grade(table); return (at: number) => Math.max(g(at), 0) + kneeAbove; };
const southGrade = grade([[WS, 3.3], [-65, 3.98], [-55, 4.3], [-25, 4.22], [5, 4.27], [15, 4.27], [25, 3.44], [45, 3.12], [65, 2.75], [ES, 2.66]]);

// Vehicle mouths. Each lines up with an OSM service drive. Sizes are estimates from Street View.
const aisle: Span = [5.2, 13.5]; // north level G drive (sv-n: wide mouth under the level 1 beam, brick pier at the jamb)
const southOpening: Span = [4.8, 15.2]; // south brick portal (sv-s), two levels tall from the street grade
const southFloor = southGrade(10); // about 4.3
const southHead = deck(3) - stack.below; // the portal head meets the level 3 band
const southTop = southHead + 2.5;
const westMouth: Span = [-975.5, -966.5]; // drive off 24th Ave at the west notch (OSM service way)
const eastMouth: Span = [-985.5, -978.0]; // drive from the hospital side (OSM service way)
const sideHead = deck(2) - stack.below; // side mouths open to the level 2 band (estimate)

const runs: GarageRun[] = [
  { axis: "u", face: N0, outer: 1, along: [WN, EN], bays: 15,
    knee: knee([[WN, 0.32], [-55, 0.16], [-25, -0.05], [5, -0.39], [25, -0.54], [45, 0.35], [65, 0.9], [EN, 1.19]]),
    mouths: [{ span: aisle, floor: 0, head: deck(1) - stack.below }] },
  { axis: "w", face: WN, outer: -1, along: [westStepU, N0], bays: 3,
    knee: knee([[westStepU, 1.42], [-945, 1.03], [-935, 0.78], [N0, 0.32]]) },
  { axis: "u", face: westStepU, outer: -1, along: [WN, -76.5], bays: 1, knee: () => 2.42 },
  { axis: "w", face: WS, outer: -1, along: [S0, -964.4], bays: 5,
    knee: knee([[S0, 3.3], [-1005, 2.64], [-995, 2.34], [-985, 2.08], [-975, 1.75], [-964.4, 1.44]]),
    mouths: [{ span: westMouth, floor: 1.4, head: sideHead }] },
  { axis: "u", face: S0, outer: -1, along: [WS, ES], bays: 15, knee: (w) => Math.max(southGrade(w), 0) + kneeAbove,
    mouths: [{ span: southOpening, floor: deck(1), head: southHead }] },
  { axis: "w", face: ES, outer: 1, along: [S0, eastStepU], bays: 4,
    knee: knee([[S0, 2.32], [-1005, 1.88], [-995, 1.56], [-985, 1.43], [eastStepU, 1.37]]),
    mouths: [{ span: eastMouth, floor: 1.4, head: sideHead }] },
  { axis: "u", face: eastStepU, outer: 1, along: [EN, ES], bays: 1, knee: () => 2.84 },
  { axis: "w", face: EN, outer: 1, along: [eastStepU, N0], bays: 5, knee: knee([[eastStepU, 1.84], [-958, 1.1], [N0, 1.19]]) },
];
const [north, , , westSouth, south, eastSouth] = runs as [GarageRun, GarageRun, GarageRun, GarageRun, GarageRun, GarageRun];

// Floor plates: main block, the north-west strip past the west step, the south-east block past the east step.
const main = { u: [S0, N0] as Span, w: [WS, EN] as Span };
const northWest = { u: [westStepU, N0] as Span, w: [WN, WS] as Span };
const southEast = { u: [S0, eastStepU] as Span, w: [EN, ES] as Span };

// Decks: the south portal reaches in 12 m before the level 1 and level 2 plates start, with a drive ramp
// down from the street to level 1 (a double height mouth, estimate).
function plates(): Slab[] {
  const portalDepth = S0 + 12;
  const out: Slab[] = deckPlates([northWest, southEast,
    { u: main.u, w: [WS, southOpening[0]] }, { u: main.u, w: [southOpening[1], EN] }], stack);
  for (let k = 0; k <= stack.decks; k++) {
    const from = k === 1 || k === 2 ? portalDepth : S0;
    out.push(garageBox([from, N0], southOpening, deck(k) - 0.35, deck(k), k === stack.decks ? "patio" : "deck"));
  }
  return out;
}

// Dark interior 6 m behind the faces, so open slots read as a deep deck. Drive aisles stay open behind
// the north and south mouths (estimate: aisle depth 24 m).
function interior(): Slab[] {
  const inset = 6, top = roof - 0.35;
  const core = (u: Span, w: Span, bottom: number, height: number): Slab => garageBox(u, w, bottom, height, "iron");
  const coreU: Span = [S0 + inset, N0 - inset];
  return [
    core(coreU, [WS + inset, southOpening[0]], 0, top),
    core(coreU, [southOpening[1], EN - inset], 0, top),
    core(coreU, southOpening, southHead, top),
    core([S0 + 30, N0 - inset], southOpening, deck(1) - stack.below, southHead),
    core([S0 + inset, N0 - 30], southOpening, 0, deck(1) - stack.below),
    core([westStepU + inset, N0 - inset], [WN + inset, WS + inset], 0, top),
    core([S0 + inset, eastStepU - inset], [EN - inset, ES - inset], 0, top),
  ];
}

// Stair and elevator towers from lidar: north (mid Pierce Ave, 31.4 m), south (beside the portal, 26.7 m),
// west (in the west notch, 30.3 m; lidar shows a small pitched cap, drawn flat).
const towers = [
  stairTower([-934.5, -926.0], [-5.0, 4.0], 31.4, { axis: "u", outer: 1 }, stack),
  stairTower([-1014.4, -1008.0], [-2.0, 3.4], 26.7, { axis: "u", outer: -1 }, stack),
  stairTower([-964.4, -958.8], [-77.1, -66.0], 30.3, { axis: "w", outer: -1 }, stack),
];

// Roof: a low wall along the middle where the two halves of the deck meet (lidar ridge 0.9 m, Earth shadow line),
// light poles on the column lines and stall stripes in rows either side of the drive aisles.
function roofDressing(): Slab[] {
  const out: Slab[] = [garageBox([-970.2, -969.8], [-62, 62], roof, roof + 0.9, "towerConcrete")];
  const poleU = [-1003, -984, -955, -937], poleW = [-55, -33, -11, 22, 44, 66];
  out.push(...roofLights(poleU.flatMap((u) => poleW.map((w): [number, number] => [u, w])), roof, 5.0));
  for (const u of [[-1013.0, -1008.2], [-998.4, -993.6], [-993.2, -988.4], [-978.4, -973.6], [-966.0, -961.2], [-951.0, -946.2], [-945.8, -941.0], [-932.0, -927.2]] as Span[]) {
    out.push(...roofStripes(u, [WS + 2, EN - 2], roof));
  }
  return out;
}

// Signs: the vertical SOUTH GARAGE blades with P signs on the north pier (sv-nw) and the south portal pier (sv-s),
// the name across the portal header, a clearance bar in the portal and the green LEVEL G mark in the north aisle (sv-n).
const northBlade = bladeSign({ u: N0 + 0.13, w: aisle[0] - 0.6 }, { axis: "u", outer: 1 }, 2.4, 4.8, "SOUTH GARAGE", { pSign: true });
const southBlade = bladeSign({ u: S0 - 0.45, w: southOpening[0] - 0.7 }, { axis: "u", outer: -1 }, southFloor + 2.2, 4.8, "SOUTH GARAGE", { pSign: true });
const signs: FittedSign[] = [
  ...northBlade.signs,
  ...southBlade.signs,
  { u: S0 - 0.46, w: 10, y0: southHead + 0.6, width: 7.5, height: 0.9, axis: "u", flip: true, text: "SOUTH GARAGE", bg: "#8a3b2a", fg: "#f4ecd8" },
  { u: S0 + 0.6, w: 10, y0: southHead - 0.75, width: 6.0, height: 0.5, axis: "u", flip: true, text: "CLEARANCE 8'-2\"", bg: "#f2c230", fg: "#1a1a1a", twoSided: true },
  { u: N0 - 12, w: southOpening[0] + 0.02, y0: 0.7, width: 2.4, height: 1.1, axis: "w", text: "LEVEL G", bg: "#1f8a6a", fg: "#ffffff" },
];

const volumes: Volume[] = towers.map((t) => t.volume);

export const SOUTH_GARAGE: Massing = {
  grid: 6.9,
  volumes,
  ramps: [driveRamp([S0, S0 + 12], southOpening, [southFloor, deck(1)], "u")],
  signs,
  slabs: [
    ...runs.flatMap((run) => deckFacade(run, stack)),
    ...brickPortal(south, southOpening, 1.4, southHead, southTop),
    ...brickPiers(north, aisle, 0.7, deck(1) - stack.below),
    ...brickPiers(westSouth, westMouth, 0.6, westSouth.knee(-970) + 0.6),
    ...brickPiers(eastSouth, eastMouth, 0.6, eastSouth.knee(-982) + 0.6),
    ...plates(),
    ...interior(),
    ...towers.flatMap((t) => t.slabs),
    ...roofDressing(),
    ...northBlade.slabs,
    ...southBlade.slabs,
    // Clearance bar hangers in the south portal.
    garageBox([S0 + 0.57, S0 + 0.63], [7.2, 7.26], southHead - 0.25, southHead, "iron"),
    garageBox([S0 + 0.57, S0 + 0.63], [12.74, 12.8], southHead - 0.25, southHead, "iron"),
  ],
};
