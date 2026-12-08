import type { FeatureWindow, FittedDoor, Massing, Override, Slab, SlabTone, Volume } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// 21st Ave S shop row, Hillsboro Village, west side (data/reference/hillsboro-row). Grid 5.5: +u runs north along the street,
// +w faces the street (east). The rears are party walls with the Belcourt Theatre, Greenery's north side abuts the credit union.
// Store fronts were placed by intersecting Street View bearings with the front line (pixel math, about 1 m error).
// Roof colors from a Maps satellite top-down: white membrane over Greenery, Rebecca James and Peacock, dark grey over Pangaea.
// Heights from the raw lidar grid (0.5 m cells): body roofs 4.5 to 5 m, front parapets 6 m, Tavern front 7 to 8 m, Greenery 7 m.
// Signs, the painted flag and the side murals are left as plain panels (real businesses, no marks).
const GRID = 5.5;
const REAR = 264.3;
const SKIN = 0.12; // painted or stone front skin proud of the body wall

type Span = [number, number];

const body = (u: Span, front: number, eave: number, extra: Partial<Volume> = {}): Volume =>
  ({ u, w: [REAR, front], eave, roof: "flat", solidWall: "brick", ...extra });

/** Street-front helpers for one building whose front face sits at w = face. */
function front(face: number) {
  const out = face + SKIN;
  return {
    skin: (u: Span, h: number, tone: SlabTone, y0 = 0): Slab => ({ u, w: [face, out], y0, h, tone }),
    glass: (u: Span, y0: number, h: number): Slab => ({ u, w: [out, out + 0.04], y0, h, tone: "glass" }),
    awning: (u: Span, y0: number, depth: number, tone: SlabTone, h = 0.3): Slab => ({ u, w: [out, out + depth], y0, h, tone }),
    pier: (u: Span, h: number, tone: SlabTone, y0 = 0): Slab => ({ u, w: [out, out + 0.15], y0, h, tone }),
    door: (u: number, width: number, height: number, extra: Partial<FittedDoor> = { glazed: true, storefront: true }): FittedDoor =>
      ({ u, w: out, y: 0, width, height, axis: "w", ...extra }),
    window: (u: number, y: number, width: number, height: number): FeatureWindow => ({ u, w: out, y, width, height, axis: "w" }),
  };
}

const shop = (massing: Omit<Massing, "grid">, extra: Partial<Override> = {}): Override => ({
  family: "F9", recipe: "hillsboro-row", levels: 1, floorHeight: 4.5, wall: "brick_red", trim: "glass", roof: "flat", parapet: false,
  parts: [], confidence: "medium", needsPhoto: false, massing: { grid: GRID, ...massing }, ...extra,
});

// Greenery Co: white two-storey front with three wall gables over a grey front roof, glazed shop floor under a white canopy.
// Lidar reads about 7 m flat over the whole lot with no front gables, so it likely predates the gabled front (2025 photos).
// The gable peaks (7.3 m) and the front eave (5.6 m) are photo estimates (validator pixel heights 7.1 to 7.5 m).
const GF = 286.05;
const G = front(GF);
const GREENERY_GABLES = [-1212.8, -1208.5, -1204.2];
const GABLE_RISE = 1.7, GABLE_HALF = 1.6 + 0.3, GABLE_STEPS = 12; // half width includes the 0.3 m roof side overhang
// Massing gable ends are always brick, so a stack of thin white slabs just proud of each end paints the wall gable white.
// shortcut: stepped edge (about 8 cm teeth), replace with an opt-in gable end tone if more painted gables turn up.
const whiteGable = (u: number): Slab[] => Array.from({ length: GABLE_STEPS }, (_, i) => {
  const h = GABLE_RISE / GABLE_STEPS, half = GABLE_HALF * (1 - (i + 0.5) / GABLE_STEPS) + 0.05; // a little wide so no roof edge shows between steps
  return { u: [u - half, u + half], w: [GF + 0.11, GF + 0.14], y0: 5.6 + i * h, h, tone: "white" };
});
const GREENERY: Override = shop({
  volumes: [
    body([-1216, -1201.2], 283.8, 7.0, { solidWall: "white", roofColor: "membrane" }),
    { u: [-1216, -1201.2], w: [281.5, GF], eave: 5.6, roof: "hip", ridge: 1.4, ridgeAlong: "u", solidWall: "white", roofColor: "slate" }, // hip, so no brick gable ends at the party walls
    ...GREENERY_GABLES.map((u): Volume => ({ u: [u - 1.6, u + 1.6], w: [281.5, GF], eave: 5.6, roof: "gable", ridge: GABLE_RISE, ridgeAlong: "w", solidWall: "white", roofColor: "slate" })),
  ],
  slabs: [
    G.glass([-1215.4, -1201.8], 0.35, 2.55),
    ...[-1215.6, -1210.8, -1206.6, -1201.6].map((u) => G.pier([u - 0.175, u + 0.175], 3.05, "white")), // white piers, three bays
    ...[-1214.2, -1213.0, -1211.8, -1205.4, -1204.2, -1203.0].map((u) => G.pier([u - 0.04, u + 0.04], 2.55, "iron", 0.35)), // dark mullions
    ...[-1215.6, -1201.6].map((u): Slab => ({ u: [u - 0.3, u + 0.3], w: [283.5, 284.1], y0: 6.6, h: 0.9, tone: "white" })), // end chimneys, estimate
    G.awning([-1215.8, -1201.4], 3.05, 0.9, "white", 0.35),
    ...GREENERY_GABLES.flatMap(whiteGable),
  ],
  featureWindows: [
    ...[-1214.0, -1211.9, -1209.6, -1207.3, -1205.4, -1202.9].map((u) => G.window(u, 3.75, 0.9, 1.35)),
    ...GREENERY_GABLES.map((u) => G.window(u, 5.65, 0.7, 0.8)),
  ],
  doors: [G.door(-1208.85, 1.5, 2.5)],
}, { levels: 2, floorHeight: 3 });

// Rebecca James: two fronts. North: pale blue painted brick with a black awning over a full-width shop window.
// South: rough stone lower front with an arched wooden door, dark grey upper panel.
const RF = 286.9;
const R = front(RF);
const REBECCA_JAMES: Override = shop({
  volumes: [body([-1228.1, -1216], RF, 4.6, { roofColor: "membrane" })],
  slabs: [
    R.skin([-1221, -1216], 6.5, "sky"),
    { u: [-1216.12, -1216], w: [GF, RF], h: 6.5, tone: "sky" }, // north return beside the set-back Greenery front
    R.glass([-1220.6, -1219.5], 0.4, 2.5),
    R.glass([-1218.2, -1216.4], 0.4, 2.5),
    R.awning([-1221, -1216], 2.4, 1.3, "iron", 1.2),
    R.skin([-1228.1, -1221], 3.2, "paving"), // tan and brown rubble stone
    R.skin([-1228.1, -1221], 2.8, "deck", 3.2),
    R.glass([-1227.6, -1226.2], 0.8, 1.8),
    R.glass([-1222.8, -1221.5], 0.8, 1.8),
  ],
  doors: [R.door(-1218.85, 1.25, 2.5), R.door(-1224.5, 1.6, 2.7, { arch: 0.6 })],
});

// Peacock Jewelers: two black painted fronts. North: sign front with a tan stone pier on its south edge and a tan band under
// the plain sign panel. South: black front with a wide shop window and a door at the south end.
const PF = 286.9;
const P = front(PF);
const PEACOCK: Override = shop({
  volumes: [body([-1238.5, -1228.1], PF, 4.5, { roofColor: "membrane" })],
  slabs: [
    P.skin([-1238.5, -1228.1], 5.8, "iron"),
    P.pier([-1233.4, -1232.8], 5.9, "stone"),
    P.pier([-1228.7, -1228.1], 6.4, "iron"), // black pilaster at the north end
    { u: [-1232.05, -1231.95], w: [279.95, 280.05], y0: 4.5, h: 5.9, tone: "iron" }, // roof flagpole behind the parapet, estimate
    P.pier([-1232.8, -1228.3], 0.2, "stone", 2.9),
    P.pier([-1232.6, -1228.5], 0.45, "stone"),
    P.glass([-1232.3, -1230.4], 0.5, 2.3),
    P.glass([-1229.4, -1228.6], 0.5, 2.3),
    P.glass([-1237.0, -1233.8], 0.4, 2.6),
  ],
  doors: [P.door(-1229.9, 1.0, 2.5), P.door(-1237.7, 1.0, 2.5)],
});

// The Village Tavern: dark green framed front, taller than its neighbours with a raised centre step, a cream upper panel
// (a painted flag in reality, plain here), door in the middle with a window each side.
const TF = 286.85;
const T = front(TF);
const TAVERN: Override = shop({
  volumes: [body([-1243.9, -1238.5], TF, 5.0)],
  slabs: [
    T.skin([-1243.9, -1238.5], 7.2, "umbrellaGreen"),
    { u: [-1243.9, -1243.78], w: [286.35, TF], h: 7.2, tone: "umbrellaGreen" }, // south return beside the set-back Pangaea front
    T.skin([-1242.2, -1240.2], 0.6, "umbrellaGreen", 7.2),
    T.pier([-1243.2, -1239.2], 2.5, "patio", 3.5),
    T.pier([-1243.9, -1238.5], 0.12, "patio", 6.9), // cream trim lines
    T.pier([-1243.9, -1238.5], 0.12, "patio", 3.25),
    T.pier([-1243.9, -1243.78], 6.9, "patio"),
    T.pier([-1238.62, -1238.5], 6.9, "patio"),
    T.glass([-1243.3, -1240.8], 0.6, 2.2),
  ],
  doors: [T.door(-1239.7, 1.1, 2.5)],
});

// Pangaea: pink painted brick, front parapet 6 m over a 5 m body, two big shop windows and a centre door.
// Its south side is the long mural wall on Belcourt Ave, plain pink here.
const AF = 286.35;
const A = front(AF);
const PANGAEA: Override = shop({
  volumes: [
    { u: [-1250.8, -1243.9], w: [REAR, AF], eave: 5.0, roof: "flat", roofColor: "slateBlue" },
    { u: [-1250.8, -1243.9], w: [285.6, AF], eave: 6.0, roof: "flat" },
  ],
  slabs: [
    A.glass([-1250.3, -1248.0], 0.5, 3.3),
    A.glass([-1246.6, -1244.4], 0.5, 3.3),
    ...[-1249.5, -1248.7, -1245.8, -1245.0].map((u) => A.pier([u - 0.04, u + 0.04], 3.3, "door", 0.5)), // wood mullions
  ],
  baseH: 0,
  doors: [A.door(-1247.3, 1.1, 2.5)],
}, { wall: "brick_paint_pink" });

export const HILLSBORO_ROW: Record<string, Override> = {
  "way/544397699": GREENERY,
  "way/544397706": REBECCA_JAMES,
  "way/544397708": PEACOCK,
  "way/544397711": TAVERN,
  "way/544397704": PANGAEA,
};
