import type { FittedSign, Massing, Slab, Volume } from "./buildingSpecs";
import {
  bladeSign, brickPiers, constructionWrap, deckFacade, deckPlates, driveRamp, faceBox, garageBox, grade, louverScreen,
  openStairTower, roofLights, roofStripesAcross, serviceWall, stairTower,
  type DeckStack, type GarageRun, type Span,
} from "./garageKit";
import { veeSign } from "./veeMark";

// Central Parking Garage, OpenStreetMap way/370608818, on the 6.5 degree lidar grid (u about north, w about east).
// Footprint from OSM (small jogs under 1.5 m dropped). The base sits at the low west corner on the service drive;
// the ground rises about 7.5 m east to 21st Ave S (baked terrain), so the lower decks are buried on the east side.
// References: data/reference/central-garage (Earth 2025-10, Street View 2021-01 and 2025-01). No plans.
//
// Height: the lidar roof is 17 m over the base with towers to 21.7 m, which matches the 2021 Street View (south end:
// brick knee wall plus three open decks at the east end, west side: louvred level G plus four open decks). The 2025
// Earth mesh and the 2025 east Street View show a taller garage: about seven open rows on the west face and six over
// 21st Ave, so the garage gained about three decks after the lidar flight. Modelled as the current garage: eight
// decks over level G at 3.2 m (estimate), roof deck 25.6 m, towers about one storey higher.

const N0 = -807.0; // north face (against the new hospital tower)
const S1 = -912.2; // south face, west part (Pierce Ave)
const S2 = -900.7; // south face, east part, set back behind the south stair tower
const W0 = 221.3; // west face (service drive)
const SW = 225.3; // the south-west corner is cut back about 4 m
const SWU = -908.5;
const STEP = 258.3; // the south face steps back here
const ES = 290.3; // east face, south part
const EN = 296.1; // east face, north part (21st Ave)
const EU = -868.7; // east face steps out here

const stack: DeckStack = { pitch: 3.2, decks: 8, below: 0.5, above: 1.1 };
const roof = stack.decks * stack.pitch; // 25.6
const deck = (k: number) => k * stack.pitch;

// Ground above the base along each face (terrain bins), and the brick knee wall about 0.9 m above it (sv-s).
const kneeAbove = 0.9;
const knee = (table: [number, number][]) => { const g = grade(table); return (at: number) => Math.max(g(at), 0) + kneeAbove; };
const westGrade = grade([[SWU, 2.2], [-898, 1.31], [-892, 1.21], [-880, 0.26], [-868, 0.08], [-860, 0], [-840, 0], [N0, 0.2]]);
const south2Grade = grade([[STEP, 5.02], [275, 6.0], [ES, 6.85]]);
const eastNGrade = grade([[EU, 7.6], [-850, 7.7], [-830, 7.4], [N0, 6.1]]);
const eastSGrade = grade([[S2, 6.85], [-880, 7.3], [EU, 7.31]]);

// The vehicle mouth on the set back south face, off the drive from Pierce Ave (top view drive, ge-se: a paved
// drive into the face east of the south tower). Position and size are estimates.
const mouth: Span = [264, 271];
const mouthFloor = south2Grade(267.5); // about 5.5
const mouthHead = deck(3) - stack.below;

const runs: GarageRun[] = [
  // West: closed lower level (louvres and service doors, sv-w), brick faced level 1 and 2 spandrels.
  { axis: "w", face: W0, outer: -1, along: [SWU, N0], bays: 12, knee: (u) => Math.max(westGrade(u), 0) + kneeAbove },
  { axis: "u", face: S1, outer: -1, along: [SW, STEP], bays: 4, knee: knee([[SW, 2.88], [240, 3.8], [STEP, 4.66]]) },
  { axis: "w", face: STEP, outer: 1, along: [S1, S2], bays: 1, knee: () => 4.9 + kneeAbove },
  { axis: "u", face: S2, outer: -1, along: [STEP, ES], bays: 4, knee: (w) => south2Grade(w) + kneeAbove,
    mouths: [{ span: mouth, floor: mouthFloor, head: mouthHead }] },
  { axis: "w", face: ES, outer: 1, along: [S2, EU], bays: 4, knee: (u) => eastSGrade(u) + kneeAbove,
    mouths: [{ span: [-872.5, -869.5], floor: deck(4), head: deck(5) - stack.below }] },
  { axis: "u", face: EU, outer: -1, along: [ES, EN], bays: 1, knee: () => 7.4 + kneeAbove },
  { axis: "w", face: EN, outer: 1, along: [EU, N0], bays: 7, knee: (u) => eastNGrade(u) + kneeAbove },
  { axis: "u", face: N0, outer: 1, along: [W0, EN], bays: 9,
    knee: knee([[W0, 0.4], [SW, 4.1], [236, 4.85], [254, 4.67], [266, 4.5], [EN, 6.09]]) },
];
const [west, , , south2, eastS, , eastN] = runs as [GarageRun, GarageRun, GarageRun, GarageRun, GarageRun, GarageRun, GarageRun, GarageRun];

// The south-west corner cut: a short diagonal face drawn as two stepped band stacks would read badly, so the
// corner is closed with plain spandrel blocks on the diagonal (turned slabs).
function cornerCut(): Slab[] {
  const out: Slab[] = [];
  const cu = (SWU + S1) / 2, cw = (W0 + SW) / 2, len = Math.hypot(SWU - S1, SW - W0);
  for (let k = 1; k <= stack.decks; k++) {
    out.push({ u: [cu - 0.18, cu + 0.18], w: [cw - len / 2, cw + len / 2], y0: deck(k) - stack.below, h: stack.below + stack.above, tone: k <= 2 ? "alumniBrick" : "towerConcrete", turn: 45 });
  }
  out.push({ u: [cu - 0.2, cu + 0.2], w: [cw - len / 2, cw + len / 2], y0: 0, h: 3.9, tone: "alumniBrick", turn: 45, foundation: true });
  return out;
}

// Floor plates: main block, the south-west block past the step, the north-east strip past the east step.
const main = { u: [S2, N0] as Span, w: [W0, ES] as Span };
const southWest = { u: [S1, S2] as Span, w: [W0, STEP] as Span };
const northEast = { u: [EU, N0] as Span, w: [ES, EN] as Span };

// Level 2 starts 7 m in from the mouth, with a short drive ramp up from the street (estimate).
function plates(): Slab[] {
  const rampEnd = S2 + 7;
  const out = deckPlates([southWest, northEast, { u: main.u, w: [W0, mouth[0]] }, { u: main.u, w: [mouth[1], ES] }], stack, "deck", "white");
  for (let k = 0; k <= stack.decks; k++) {
    const from = k === 2 ? rampEnd : S2;
    out.push(garageBox([from, N0], mouth, deck(k) - 0.35, deck(k), k === stack.decks ? "white" : "deck"));
  }
  return out;
}

// Dark interior 6 m behind the faces so the open slots read as a deep deck; the aisle behind the mouth stays open.
function interior(): Slab[] {
  const inset = 6, top = roof - 0.35;
  const core = (u: Span, w: Span, bottom: number): Slab => garageBox(u, w, bottom, top, "iron");
  return [
    core([S2 + inset, N0 - inset], [W0 + inset, mouth[0]], 0),
    core([S2 + inset, N0 - inset], [mouth[1], ES - inset], 0),
    core([S2 + 22, N0 - inset], mouth, 0),
    core([S2 + inset, S2 + 22], mouth, mouthHead),
    core([S1 + inset, S2 + inset], [W0 + inset, STEP - inset], 0),
    core([EU + inset, N0 - inset], [ES - inset, EN - inset], 0),
  ];
}

// Closed lower level on the west (sv-w, 2021): solid panels with three steel service doors at the north end, then
// louvre bays to the south. Door spacing is an estimate.
function westLowerLevel(): Slab[] {
  const top = deck(1) - stack.below;
  const panelEnd = -836;
  return [
    ...serviceWall(west, [panelEnd, N0 - 0.3], 0, top, [{ at: -812.5, width: 1.9 }, { at: -821.5, width: 1.9 }, { at: -830, width: 1.9 }]),
    ...louverScreen(west, [-862.5, panelEnd], 0.3, top),
    ...louverScreen(west, [SWU + 0.3, -886.5], 1.6, top),
  ];
}

// Stair towers, positions from lidar and the Earth top view:
// - east, at the pedestrian bridge over 21st Ave (sv-e): open concrete frame with landings, two brick piers at its base
//   with precast caps, a V on the south pier (sv-e);
// - south, at the step in the south face (sv-s): concrete with a brick lower part;
// - west pair beside the hospital skybridge: a brick tower (sv-w) and a concrete lift tower (lidar 21.7 m, the taller one);
// - north, in the jog of the north face.
const eastTower = { u: [-875.5, -866.5] as Span, w: [289.6, 297.4] as Span, top: 29.6 };
const southTower = stairTower([-914.2, -907.4], [251.4, STEP], 29.0, { axis: "u", outer: -1 }, stack);
const liftTower = stairTower([-886, -877], [219.6, 226], 30.4, { axis: "w", outer: -1 }, stack);
const northTower = stairTower([-812.5, -805.6], [258.6, 266.2], 29.0, { axis: "u", outer: 1 }, stack);
const brickTower: Volume = { u: [-869.5, -862.5], w: [219.4, 228], eave: 29.0, roof: "flat", roofColor: "membrane", solidWall: "alumniBrick" };

// Keep a clear corridor through the opaque core and half-landing at the Village bridge.
function eastLanding(): Slab[] {
  const floor = deck(4), head = deck(5) - stack.below;
  const frame = openStairTower(eastTower.u, eastTower.w, eastTower.top, { axis: "w", outer: 1 }, stack);
  const parts: Slab[] = [];
  for (const slab of frame) {
    const y = slab.y0 ?? 0, top = y + slab.h;
    if (top <= floor + 0.001 || y >= head || slab.u[1] <= -872.5 || slab.u[0] >= -869.5) {
      parts.push(slab);
      continue;
    }
    if (y < floor) parts.push({ ...slab, h: floor - y });
    if (top > head) parts.push({ ...slab, y0: head, h: top - head });
    const band = { ...slab, y0: Math.max(y, floor), h: Math.min(top, head) - Math.max(y, floor) };
    if (slab.u[0] < -872.5) parts.push({ ...band, u: [slab.u[0], -872.5] });
    if (slab.u[1] > -869.5) parts.push({ ...band, u: [-869.5, slab.u[1]] });
  }
  parts.push({ ...garageBox([-872.5, -869.5], [ES, 297.4], floor - 0.22, floor, "deck"), facadeGrade: true });
  return parts;
}

function towerTrim(): Slab[] {
  const eastPiers: Slab[] = [];
  const pierTop = eastNGrade(EU) + 5.6; // brick piers rise about 5.6 m over 21st Ave (sv-e)
  for (const pu of [[eastTower.u[0] - 0.2, eastTower.u[0] + 1.2], [eastTower.u[1] - 1.2, eastTower.u[1] + 0.2]] as Span[]) {
    eastPiers.push({ ...garageBox(pu, [eastTower.w[1] - 1.3, eastTower.w[1] + 0.3], 0, pierTop, "alumniBrick"), foundation: true });
    eastPiers.push(garageBox([pu[0] - 0.12, pu[1] + 0.12], [eastTower.w[1] - 1.42, eastTower.w[1] + 0.42], pierTop, pierTop + 0.9, "towerConcrete"));
    eastPiers.push(garageBox([pu[0] - 0.2, pu[1] + 0.2], [eastTower.w[1] - 1.5, eastTower.w[1] + 0.5], pierTop + 0.9, pierTop + 1.1, "towerConcrete"));
  }
  return [
    ...eastPiers,
    ...eastLanding(),
    // South tower: brick sleeve to the level 2 band (sv-s) and a precast band over it.
    { ...garageBox([-914.4, -907.4], [251.2, STEP], 0, deck(2) + stack.above + 0.4, "alumniBrick"), foundation: true },
    garageBox([-914.5, -907.4], [251.1, STEP], deck(2) + stack.above + 0.4, deck(2) + stack.above + 0.6, "towerConcrete"),
    // Brick tower: a tall glazed stair slot on its west face and a precast cap.
    garageBox([-867.4, -864.6], [219.32, 219.4], 4.2, 27.6, "towerGlass"),
    garageBox([-869.7, -862.3], [219.2, 228.2], 29.0, 29.35, "towerConcrete"),
  ];
}

// Roof: light poles on the two aisle lines (Earth top view) and stall rows along the west, middle and east.
function roofDressing(): Slab[] {
  const out: Slab[] = [];
  const poles: [number, number][] = [];
  for (const u of [-893, -876, -859, -842, -825, -813]) for (const w of [244, 277]) poles.push([u, w]);
  out.push(...roofLights(poles, roof, 5.0));
  const rowU: Span = [-897, -811];
  for (const w of [[W0 + 1.2, W0 + 6.2], [238.5, 243.5], [244.7, 249.7], [271.5, 276.5], [277.7, 282.7], [ES - 5.5, ES - 0.5]] as Span[]) {
    out.push(...roofStripesAcross(rowU, w, roof));
  }
  out.push(...roofStripesAcross([-866, -811], [EN - 5.2, EN - 0.4], roof));
  out.push(...roofStripesAcross([S1 + 1.5, S2 - 0.5], [W0 + 6, STEP - 8], roof, 2.7));
  return out;
}

// Temporary construction wrap along 21st Ave (sv-e, January 2025): scaffold and black mesh over the street level.
// Shown because it reads clearly in the newest street photo; drop it when the facade work is finished.
function wrap(): Slab[] {
  return [
    ...constructionWrap(eastN, [eastTower.u[1] + 0.6, N0 - 0.5], eastNGrade, eastNGrade(-850) + 2.9),
    ...constructionWrap(eastS, [S2 + 0.5, eastTower.u[0] - 0.6], eastSGrade, eastSGrade(-885) + 2.9),
  ];
}

// Signs: no name sign shows in the references. A CENTRAL GARAGE blade with a P sign at the mouth pier, the campus
// garage standard (South Garage), is an estimate; the V on the east tower's south pier is from sv-e.
const blade = bladeSign({ u: S2 - 0.1, w: mouth[0] - 0.8 }, { axis: "u", outer: -1 }, mouthFloor + 2.4, 4.4, "CENTRAL GARAGE", { pSign: true });
const signs: FittedSign[] = [
  ...blade.signs,
  veeSign({ u: eastTower.u[0] + 0.5, w: eastTower.w[1] + 0.32, y0: eastNGrade(EU) + 4.0, height: 0.8, axis: "w" }),
  { u: S2 - 0.46, w: (mouth[0] + mouth[1]) / 2, y0: mouthHead + 0.5, width: 6.0, height: 0.8, axis: "u", flip: true, text: "CENTRAL GARAGE", bg: "#8a3b2a", fg: "#f4ecd8" },
  { u: S2 + 0.6, w: (mouth[0] + mouth[1]) / 2, y0: mouthHead - 0.7, width: 5.0, height: 0.45, axis: "u", flip: true, text: "CLEARANCE 7'-0\"", bg: "#f2c230", fg: "#1a1a1a", twoSided: true },
];

export const CENTRAL_PARKING_GARAGE: Massing = {
  grid: 6.5,
  volumes: [southTower.volume, liftTower.volume, northTower.volume, brickTower],
  ramps: [driveRamp([S2, S2 + 7], mouth, [mouthFloor, deck(2)], "u")],
  signs,
  slabs: [
    ...runs.flatMap((run) => deckFacade(run, stack, { brickBands: 2 })),
    ...cornerCut(),
    ...brickPiers(south2, mouth, 0.7, mouthHead + 0.6),
    faceBox(south2, [mouth[0] - 0.7, mouth[1] + 0.7], -0.4, 0.13, mouthHead, mouthHead + 0.6, "alumniBrick"),
    ...westLowerLevel(),
    ...plates(),
    ...interior(),
    ...towerTrim(),
    ...[southTower, liftTower, northTower].flatMap((t) => t.slabs),
    ...roofDressing(),
    ...wrap(),
    ...blade.slabs,
  ],
};
