import type { FittedDoor, Override, Slab } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row east block between 24th Ave S (now a footpath) and Vanderbilt Pl (data/reference/greek-east).
// Each house keeps its own lidar grid: +u runs ENE (bearing about 59), +w runs SSE toward Vanderbilt Pl.
// Heights from the raw lidar grid (0.5 m cells, bldg05 minus dtm). Letters, crests and flags are left off.
// The 24th Ave S Street View is 2021 construction imagery, so the Lambda Chi and AEPi east sides are estimates.

const house = (grid: number, massing: Omit<NonNullable<Override["massing"]>, "grid">, extra: Partial<Override> = {}): Override => ({
  family: "F7", recipe: "greek-east", levels: 2, floorHeight: 3.2, wall: "brick_red", trim: "white_column", roof: "gable", parapet: false,
  parts: [], confidence: "medium", needsPhoto: false, massing: { grid, baseH: 0, ...massing }, ...extra,
});

const post = (u: number, w: number, h: number, tone: Slab["tone"] = "white"): Slab => ({ u: [u - 0.13, u + 0.13], w: [w - 0.13, w + 0.13], h, tone });

// Beta Theta Pi: one storey mid-century brick house. OSM says 3.9 m and the lidar agrees (eaves about 3 m, ridges 4.3 to 4.9 m),
// so the low height is real. West wing runs NNW-SSE with a plain gable end on Vanderbilt Pl, east wing is a long low hip.
const BETA: Override = house(58.6, {
  volumes: [
    { u: [-280.3, -269.7], w: [91.8, 113], eave: 3.0, roof: "gable", ridge: 1.8, ridgeAlong: "w", roofColor: "slate", floors: 1 },
    { u: [-269.7, -244.2], w: [95, 108.5], eave: 3.0, roof: "hip", ridge: 1.4, ridgeAlong: "u", roofColor: "slate", floors: 1 },
    { u: [-269.7, -260.1], w: [108.5, 111.5], eave: 2.8, roof: "flat", roofColor: "slate", floors: 1 },
  ],
  doors: [{ u: -265, w: 111.5, y: 0, width: 1.0, height: 2.2, axis: "w", glazed: true }],
}, { levels: 1, floorHeight: 3.0 });

// Lambda Chi Alpha: two storey brick, main gable running NNW-SSE (ridge about 10 m) with its gable end toward Vanderbilt Pl,
// front to 24th Ave S with a recessed centre entry, a cross gable and two one storey porches on the ENE side (lidar 3.9 m).
const LAMBDA_CHI: Override = house(59.1, {
  volumes: [
    { u: [-283.2, -273], w: [63.7, 83.6], eave: 6.8, roof: "gable", ridge: 3.0, ridgeAlong: "w", roofColor: "slate" },
    { u: [-285.4, -283.2], w: [63.7, 68.6], eave: 6.8, roof: "hip", ridge: 1.0, ridgeAlong: "w", roofColor: "slate" },
    { u: [-285.4, -283.2], w: [76.3, 83.6], eave: 6.8, roof: "hip", ridge: 1.0, ridgeAlong: "w", roofColor: "slate" },
    { u: [-273, -270.3], w: [68, 79], eave: 6.8, roof: "gable", ridge: 2.3, ridgeAlong: "u", roofColor: "slate" },
    { u: [-273, -270.3], w: [63.7, 68], eave: 3.6, roof: "flat", roofColor: "slate", floors: 1 },
    { u: [-273, -270.3], w: [79, 83.6], eave: 3.6, roof: "flat", roofColor: "slate", floors: 1 },
  ],
  slabs: [{ u: [-285.4, -283.2], w: [68.6, 76.3], y0: 3.0, h: 0.25, tone: "white" }], // entry porch roof in the recess
  doors: [{ u: -283.2, w: 72.45, y: 0, width: 1.2, height: 2.4, flip: true, fanlight: true } satisfies FittedDoor],
});

// Alpha Epsilon Pi: two storey brick with grey hip roofs (satellite), main body 7 to 8 m, a one storey wing toward Vanderbilt Pl
// (lidar 5 to 6 m) and a white octagonal glazed conservatory with a lantern roof off the south-west corner (lidar about 4 m).
const AEPI: Override = house(58.1, {
  volumes: [
    { u: [-346.5, -319.3], w: [64.3, 73.8], eave: 6.4, roof: "hip", ridge: 1.8, ridgeAlong: "u", roofColor: "slate" },
    { u: [-332.7, -322.8], w: [62.5, 64.3], eave: 3.4, roof: "flat", roofColor: "slate", floors: 1 },
    { u: [-340.4, -325.9], w: [73.8, 77.7], eave: 4.6, roof: "hip", ridge: 1.0, ridgeAlong: "u", roofColor: "slate", floors: 1 },
    { u: [-343, -337.6], w: [77.7, 83.1], eave: 3.0, roof: "hip", ridge: 1.2, ridgeAlong: "u", solidWall: "white", glazedHip: true, floors: 1 },
  ],
  slabs: [
    { u: [-342.8, -337.8], w: [83.1, 83.15], y0: 0.7, h: 2.1, tone: "glass" },
    { u: [-343.05, -343.0], w: [77.9, 82.9], y0: 0.7, h: 2.1, tone: "glass" },
    { u: [-337.6, -337.55], w: [77.9, 82.9], y0: 0.7, h: 2.1, tone: "glass" },
  ],
  doors: [{ u: -330, w: 77.7, y: 0, width: 1.1, height: 2.3, axis: "w", glazed: true }],
});

// Kappa Sigma: two storey brick, main gable NNW-SSE (ridge 10 m) with an oculus gable end on Vanderbilt Pl over a full width porch
// on white posts, a brick stair tower with a glazed clerestory at the south-east corner, and a one storey hip wing on the west side.
// The ENE side has a white sided upper storey over an arched brick loggia and a brick-walled patio (Street View Jan 2025).
const KAPPA_SIGMA: Override = house(60.2, {
  volumes: [
    { u: [-319.7, -306.6], w: [95.7, 124], eave: 6.8, roof: "gable", ridge: 3.2, ridgeAlong: "w", roofColor: "slate" },
    { u: [-311.2, -306.6], w: [120.4, 125.4], eave: 8.4, roof: "flat", roofColor: "slate", floors: 2 },
    { u: [-323.7, -319.7], w: [101, 115.3], eave: 3.6, roof: "hip", ridge: 1.3, ridgeAlong: "w", roofColor: "slate", floors: 1 },
  ],
  slabs: [
    { u: [-311.3, -306.5], w: [120.3, 125.5], y0: 7.6, h: 0.8, tone: "glass" }, // tower clerestory
    { u: [-311.4, -306.4], w: [120.2, 125.6], y0: 8.4, h: 0.3, tone: "white" }, // tower cornice
    { u: [-319.7, -311.2], w: [124, 126.8], y0: 3.0, h: 0.2, tone: "slate" }, // porch roof
    ...[-319.4, -317, -314.5, -312].map((u) => post(u, 126.6, 3.0)),
    { u: [-306.6, -304.6], w: [104, 118], h: 0.9, tone: "brick", cap: true }, // patio wall (approximate)
  ],
  featureWindows: [{ u: -313.2, w: 124.02, y: 8.3, width: 0.9, height: 0.9, axis: "w", round: true }],
  doors: [{ u: -315.5, w: 124, y: 0, width: 1.0, height: 2.3, axis: "w", glazed: true }],
});

export const GREEK_EAST: Record<string, Override> = {
  "way/544597201": BETA,
  "way/1052259460": LAMBDA_CHI,
  "way/544597235": AEPI,
  "way/1052134889": KAPPA_SIGMA,
};
