import type { FittedSign, Massing, Ramp, Slab, Volume } from "./buildingSpecs";
import {
  bollards, faceBox, garageBox, panelJoints, picketRail, roofLights, roofStripesAcross, wheelStops,
  type GarageRun, type Span,
} from "./garageKit";

// Unnamed raised parking deck, OpenStreetMap way/682961621 (no OSM name, registered by id in shared/offcampus/garages.ts),
// between Broadway and the big open-deck garage to its north-west. Slug garage-682961621.
// Grid 58.7 degrees: u runs along the strip (about east-north-east), w across it (+w about south-south-east).
// Footprint from OSM (a plain rectangle, about 66 by 18 m): south-west end u 269.9, north-east end u 335.75 (open to the
// side street), north-west edge w -208.85, south-east edge w -190.5, which is the rear wall of the one-storey brick block
// on Broadway (way/544658956, The Bank of Nashville in the 2014 photos). That block is its own footprint and is not modelled here.
// References: data/reference/garage-682961621 (Earth 2026-12-16, imagery 2025; Street View sv-n and sv-s, 2014-05, from
// on the deck). The 2014 photos show a surface lot north-west of the parapet where the big garage stands today, so the
// site may have changed since: where they disagree the Earth mesh wins. No plans: everything below is from the footprint,
// the baked terrain and the photos, and sizes not named as sourced are estimates.
//
// Heights. The building base is the low north-west corner at the south-west end. The baked terrain is flat at +2.3 over
// the north-east half and along the side street, and about 0 over the south-west half and the ground to the north-west,
// so the deck is one flat podium at about +2.4 (OSM height 2.4; terrain at the street entrance 2.1 to 2.3), with a retaining face
// of up to about 2.5 m on the south-west end and the south-west half of the north-west side.

const SW = 269.9;
const NE = 335.75;
const NW = -208.85;
const SE = -190.5;

const DECK = 2.45; // deck top (OSM height 2.4; the baked terrain plateau is 2.3, so the deck clears it and meets the street with a small lip)
const PARAPET = 1.0; // solid concrete parapet above the deck (sv-n: about the window sill line of the parked cars, estimate)
const WALK_W = 1.6; // raised walk along the brick block's rear wall (sv-s, estimate)
const WALK_H = 1.3; // walk above the deck (sv-s: the yellow edged face is about car roof height from the aisle, estimate)
const WALK_RAMP: Span = [SW + 0.3, SW + 16.0]; // the walk ramps down to the deck at the south-west end (sv-s, right side; length estimate, about 1:12)
const WALK_FACE = SE - WALK_W;

const run = (axis: "u" | "w", face: number, outer: -1 | 1, along: Span): GarageRun => ({ axis, face, outer, along, knee: () => 0, bays: 1 });
const nwFace = run("w", NW, -1, [SW, NE]);
const swFace = run("u", SW, -1, [NW, WALK_FACE]);
const walkFace = run("w", WALK_FACE, -1, [WALK_RAMP[1], NE - 0.2]);

// Podium: one concrete block from the ground to the deck. Its faces are the retaining walls.
const podium: Volume = { u: [SW, NE], w: [NW, SE], eave: DECK, roof: "flat", roofColor: "gravel", solidWall: "towerConcrete" };

function deck(): Slab[] {
  const out: Slab[] = [
    // Worn brown-tan concrete surface (Earth top), a hair over the podium roof.
    garageBox([SW + 0.05, NE - 0.05], [NW + 0.05, SE - 0.05], DECK - 0.1, DECK + 0.02, "libraryAggregate"),
    // Parapets: the north-west edge and the south-west end, plain cast concrete (sv-n), panel joints every 3 m (sv-n).
    faceBox(nwFace, [SW, NE], -0.25, 0, DECK, DECK + PARAPET, "towerConcrete"),
    faceBox(swFace, [NW, WALK_FACE], -0.25, 0, DECK, DECK + PARAPET, "towerConcrete"),
    ...panelJoints(nwFace, DECK - 1.8, DECK + PARAPET, 3.0),
    // Retaining face on the low side: a darker damp band along the foot (Earth sw and nw show it stained).
    faceBox(nwFace, [SW, 300], 0, 0.04, -0.3, 0.5, "cobble"),
    faceBox(swFace, [NW, SE], 0, 0.04, -0.3, 0.6, "cobble"),
  ];
  return out;
}

// Raised walk along the brick block (sv-s): a concrete face with a painted yellow edge, a black steel picket rail, and a
// ramp down to the deck at the south-west end.
function walk(): { slabs: Slab[]; ramps: Ramp[] } {
  const slabs: Slab[] = [
    garageBox([WALK_RAMP[1], NE - 0.2], [WALK_FACE, SE], DECK, DECK + WALK_H, "towerConcrete"),
    faceBox(walkFace, walkFace.along, -0.15, 0.02, DECK + WALK_H - 0.02, DECK + WALK_H + 0.01, "recYellow"), // painted edge (sv-s)
    ...picketRail(walkFace, walkFace.along, DECK + WALK_H, 1.05, 0.55),
  ];
  // Rail posts, heavier, about every 2.4 m (sv-s).
  for (let at = walkFace.along[0]; at <= walkFace.along[1] + 0.01; at += (walkFace.along[1] - walkFace.along[0]) / 22) {
    slabs.push(faceBox(walkFace, [at - 0.04, at + 0.04], -0.22, -0.12, DECK + WALK_H, DECK + WALK_H + 1.1, "iron"));
  }
  // Ramp side rail (sv-s: the rail steps down at the south-west end).
  const rampFace = run("w", WALK_FACE, -1, WALK_RAMP);
  for (let i = 0; i < 4; i++) {
    const a = WALK_RAMP[0] + (WALK_RAMP[1] - WALK_RAMP[0]) * i / 4, b = WALK_RAMP[0] + (WALK_RAMP[1] - WALK_RAMP[0]) * (i + 1) / 4;
    const y = DECK + WALK_H * (i + 0.5) / 4;
    slabs.push(faceBox(rampFace, [a, b], -0.2, -0.12, y + 0.95, y + 1.0, "iron"));
    slabs.push(faceBox(rampFace, [a - 0.03, a + 0.03], -0.2, -0.12, y, y + 1.0, "iron"));
  }
  return { slabs, ramps: [{ u: WALK_RAMP, w: [WALK_FACE, SE], y: [DECK, DECK + WALK_H], axis: "u", tone: "towerConcrete" }] };
}

// Stalls (Earth top 2025: a row nosed to the north-west parapet and a row nosed to the walk; sv-n: yellow lines and
// precast wheel stops). 2.7 m stalls (estimate), about 5 m deep.
const STALLS: Span = [SW + 1.0, NE - 4.0];
function stalls(): Slab[] {
  return [
    ...roofStripesAcross(STALLS, [NW + 0.3, NW + 5.3], DECK + 0.02, 2.7, "recYellow"),
    ...roofStripesAcross([WALK_RAMP[1] + 0.5, STALLS[1]], [WALK_FACE - 5.0, WALK_FACE], DECK + 0.02, 2.7, "recYellow"),
    ...wheelStops(STALLS, NW + 1.0, DECK + 0.02),
    // Yellow hatched no parking patch at the street end by the brick block (Earth top).
    ...[0, 1, 2, 3, 4].map((i): Slab => ({ ...garageBox([NE - 3.6 + i * 0.7, NE - 3.4 + i * 0.7], [WALK_FACE - 3.4, WALK_FACE - 0.2], DECK + 0.02, DECK + 0.035, "recYellow"), turn: 35 })),
  ];
}

// Light poles on the north-west parapet (Earth sw and nw: tall square poles, about 7 m; positions estimates).
const LIGHTS: [number, number][] = [[284, NW + 0.4], [304, NW + 0.4], [324, NW + 0.4]];

// Street end: yellow bollards at both corners of the entrance and a permit sign on a post (Earth ne shows a post there; the
// wording is made up).
const POST: [number, number] = [NE - 1.0, NW + 0.8];
const signs: FittedSign[] = [
  { u: POST[0], w: POST[1] + 0.05, y0: DECK + 1.5, width: 0.9, height: 0.7, axis: "w", text: "PERMIT PARKING", subtitle: "others towed, lovingly", bg: "#f4f1e8", fg: "#8a1c1c", border: "#8a1c1c", twoSided: true },
  // Accessible stall signs on the walk rail (sv-s: two blue signs).
  { u: 300, w: WALK_FACE - 0.1, y0: DECK + WALK_H + 0.2, width: 0.35, height: 0.5, axis: "u", text: "P", subtitle: "accessible", bg: "#1f5fb8", fg: "#ffffff", twoSided: true },
  { u: 316, w: WALK_FACE - 0.1, y0: DECK + WALK_H + 0.2, width: 0.35, height: 0.5, axis: "u", text: "P", subtitle: "accessible", bg: "#1f5fb8", fg: "#ffffff", twoSided: true },
];
function street(): Slab[] {
  return [
    ...bollards([[NE - 0.4, NW + 0.6], [NE - 0.4, WALK_FACE - 0.6]], DECK, 1.0),
    garageBox([POST[0] - 0.04, POST[0] + 0.04], [POST[1] - 0.04, POST[1] + 0.04], DECK, DECK + 2.3, "iron"),
    garageBox([NE - 0.5, NE - 0.05], [NW + 0.25, WALK_FACE], DECK, DECK + 0.03, "recYellow"), // painted edge at the street (Earth top)
  ];
}

const w = walk();

export const RAISED_DECK_682961621: Massing = {
  grid: 58.7,
  baseH: 0,
  volumes: [podium],
  ramps: w.ramps,
  signs,
  slabs: [
    ...deck(),
    ...w.slabs,
    ...stalls(),
    ...roofLights(LIGHTS, DECK + PARAPET, 6.0),
    ...street(),
  ],
};
