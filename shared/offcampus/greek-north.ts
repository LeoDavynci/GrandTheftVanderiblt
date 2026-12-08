import type { FeatureWindow, FittedDoor, Massing, Override, Slab, SlabTone, Stair } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row, south-west end on Vanderbilt Pl, from 25th Ave S: Sigma Chi, Chi Omega, Alpha Chi Omega, Alpha Delta Pi.
// References: data/reference/greek-north (Street View Jan 2025, Maps satellite). Each massing uses its own lidar grid bearing
// (about 59 degrees), so +u runs east-north-east along the row and +w faces the street (south-south-east). The rears were not
// seen (no Street View on the campus path), so they follow the satellite and lidar only. Letters, banners and crests are left out.

const house = (massing: Massing, extra: Partial<Override> = {}): Override => ({
  family: "F7", recipe: "greek-north", levels: 2, floorHeight: 3.1, wall: "brick_warm", trim: "white_column", roof: "gable", parapet: false,
  parts: [], confidence: "medium", needsPhoto: false, massing, ...extra,
});

const post = (u: number, w: number, h: number, tone: SlabTone, size = 0.4, y0 = 0): Slab =>
  ({ u: [u - size / 2, u + size / 2], w: [w - size / 2, w + size / 2], y0, h, tone });
/** Door or window on a +w (street) face at w. */
const door = (u: number, w: number, width: number, height: number, extra: Partial<FittedDoor> = {}): FittedDoor =>
  ({ u, w, y: 0, width, height, axis: "w", ...extra });
const win = (u: number, w: number, y: number, width: number, height: number, extra: Partial<FeatureWindow> = {}): FeatureWindow =>
  ({ u, w, y, width, height, axis: "w", ...extra });
/** Entrance steps climbing toward -w onto a front at w. */
const steps = (u: number, w: number, width: number, rise: number): Stair => ({ u, w, width, axis: "w", rise, light: true });

// Sigma Chi (way/544597246), grid 59, at the corner of 25th Ave S. A one-storey flat-roofed block with windowless fluted
// cream panel walls (west wall on 25th Ave S) and a white square-column colonnade across the street front over a terrace.
// Lidar: 6 m flat over the whole roof. The 9 to 10 m strip on the west edge and the 14 to 15 m patch near the east end are
// treated as tree canopy, not roof: the west one sits under the crape myrtles that overhang that wall, and a 15 m mass
// 13 m behind the front would show above the colonnade in sigmachi-sv-front-far-h315, where only sky and trees are seen.
const SC_FRONT = 110.6; // wall behind the colonnade
const SC_PORCH = 115.3; // colonnade line (OSM footprint edge)
const SC_COLUMNS = [-480.2, -476.8, -473.4, -470.0, -466.6, -463.2, -459.8];
const SIGMA_CHI = house({
  grid: 59, baseH: 0,
  volumes: [
    { u: [-482, -458.4], w: [87.3, SC_FRONT], eave: 6.2, roof: "flat", solidWall: "towerConcrete", roofColor: "bronze" },
  ],
  slabs: [
    { u: [-481.2, -459.2], w: [SC_FRONT, SC_PORCH + 0.3], y0: 5.5, h: 0.7, tone: "white" }, // colonnade roof and fascia, flush with the main roof (nothing shows above it in the photos)
    ...SC_COLUMNS.map((u) => post(u, SC_PORCH - 0.1, 5.5, "white", 0.5)),
    { u: [-482, -481.2], w: [SC_FRONT, SC_PORCH + 0.3], h: 6.2, tone: "white" }, // closed west end of the porch
    { u: [-459.2, -458.4], w: [SC_FRONT, SC_PORCH + 0.3], h: 6.2, tone: "white" }, // closed east end
    { u: [-481.2, -459.2], w: [SC_FRONT, SC_FRONT + 0.06], y0: 0.3, h: 5.2, tone: "white" }, // white painted wall under the porch
    { u: [-481.2, -459.2], w: [SC_FRONT, SC_PORCH + 0.3], h: 0.3, tone: "patio" }, // porch floor
    { u: [-481.5, -460], w: [SC_PORCH + 0.3, 119.5], h: 0.15, tone: "patio" }, // front terrace, satellite
    { u: [-481.5, -472.2], w: [119.5, 120.0], h: 0.7, tone: "white" }, // low white terrace walls with a gap for the walk
    { u: [-468.8, -460], w: [119.5, 120.0], h: 0.7, tone: "white" },
    { u: [-481.5, -481.0], w: [SC_PORCH + 0.3, 119.5], h: 0.7, tone: "white" },
    { u: [-470, -465], w: [95, 99], y0: 6.2, h: 0.8, tone: "towerConcrete" }, // rooftop units, satellite
  ],
  doors: [door(-470.5, SC_FRONT + 0.06, 1.8, 2.6, { glazed: true }), door(-475.6, SC_FRONT + 0.06, 1.0, 2.4, { glazed: true }), door(-465.2, SC_FRONT + 0.06, 1.0, 2.4, { glazed: true })],
  featureWindows: [-478.4, -473.4, -467.8, -462.0].map((u) => win(u, SC_FRONT + 0.06, 0.9, 1.6, 2.0)),
}, { levels: 1, floorHeight: 6.2, wall: "concrete", roof: "flat" });

// Chi Omega (way/544597244), grid 59.3. White painted brick, one tall storey, flat white roof (satellite) with a dark
// sloped edge seen from the street, a raised white entry bay with a small plain pediment in the middle of the front.
// Lidar: 6.5 to 7 m flat out to the edges, a 3 m rear entry block on the north side.
const CO_FRONT = 112.7;
const CO_U: [number, number] = [-449.2, -430.3];
const CO_W: [number, number] = [96.3, CO_FRONT];
const CO_EDGE = 0.25; // dark roof edge band, proud of the wall
const CHI_OMEGA = house({
  grid: 59.3, baseH: 0,
  volumes: [
    { u: CO_U, w: CO_W, eave: 6.8, roof: "flat", roofColor: "membrane", solidWall: "white" },
    { u: [-442.9, -436.8], w: [94.5, 96.3], eave: 3.0, roof: "flat", roofColor: "membrane", solidWall: "white" },
  ],
  slabs: [
    { u: [CO_U[0] - CO_EDGE, CO_U[1] + CO_EDGE], w: [CO_W[1], CO_W[1] + CO_EDGE], y0: 6.2, h: 0.6, tone: "slate" },
    { u: [CO_U[0] - CO_EDGE, CO_U[1] + CO_EDGE], w: [CO_W[0] - CO_EDGE, CO_W[0]], y0: 6.2, h: 0.6, tone: "slate" },
    { u: [CO_U[0] - CO_EDGE, CO_U[0]], w: CO_W, y0: 6.2, h: 0.6, tone: "slate" },
    { u: [CO_U[1], CO_U[1] + CO_EDGE], w: CO_W, y0: 6.2, h: 0.6, tone: "slate" },
    { u: [-441.6, -437.6], w: [CO_FRONT, CO_FRONT + 0.5], h: 7.0, tone: "white" }, // entry bay
    { u: [-440.8, -438.4], w: [CO_FRONT, CO_FRONT + 0.6], y0: 7.0, h: 0.5, tone: "white" }, // pediment block, plain
  ],
  stairs: [steps(-439.6, CO_FRONT + 0.5, 3.2, 0.5)],
  doors: [door(-439.6, CO_FRONT + 0.5, 1.3, 2.6, { glazed: true, fanlight: true, y: 0.5 })],
  featureWindows: [
    ...[-447.2, -445.0, -434.2, -432.0].map((u) => win(u, CO_FRONT, 1.1, 1.4, 2.5)),
    ...[-444.6, -440.0, -434.8].map((u) => win(u, CO_W[0], 1.5, 1.2, 1.8, { flip: true })),
  ],
}, { levels: 1, floorHeight: 6.8, roof: "flat" });

// Alpha Chi Omega (way/544597243), grid 58.9. Red-brown brick, two storeys. Two front gables: the west one comes forward
// as a lower bay with big ground-floor windows, the east one is a full two-storey gable. A flat white-trimmed porch roof
// spans the recessed centre, a chimney rises at the east gable's shoulder. Lidar: 8 m ridges over both gables and the
// centre, 5 to 6 m over the forward west bay.
const AXO = house({
  grid: 58.9, baseH: 0.4,
  volumes: [
    { u: [-425.4, -418.8], w: [90.7, 105.8], eave: 5.9, roof: "gable", ridge: 2.3, ridgeAlong: "w", roofColor: "slate" },
    { u: [-425.4, -418.8], w: [105.8, 112.8], eave: 4.0, roof: "gable", ridge: 2.3, ridgeAlong: "w", roofColor: "slate", floors: 1 },
    { u: [-418.8, -414.6], w: [90.8, 105.9], eave: 5.9, roof: "gable", ridge: 2.1, ridgeAlong: "u", roofColor: "slate" },
    { u: [-414.6, -409.0], w: [89.6, 105.9], eave: 5.9, roof: "gable", ridge: 2.3, ridgeAlong: "w", roofColor: "slate" },
  ],
  slabs: [
    { u: [-418.8, -414.6], w: [105.9, 107.6], y0: 3.0, h: 0.35, tone: "white" }, // porch roof over the recessed centre
    post(-418.5, 107.4, 3.0, "white", 0.25), post(-414.9, 107.4, 3.0, "white", 0.25),
    { u: [-415.0, -414.1], w: [99.5, 100.5], h: 9.6, tone: "brick" }, // chimney, photo estimate
  ],
  stairs: [steps(-416.7, 107.6, 2.4, 0.4)],
  doors: [door(-416.7, 105.9, 1.1, 2.4, { glazed: true })],
  featureWindows: [-424.1, -422.1, -420.1].map((u) => win(u, 112.8, 0.6, 1.5, 2.2)),
});

// Alpha Delta Pi (way/544597241), grid 58.4. Red brick, two storeys and an attic under a hip roof along the row, with a
// front-facing gable wing at the east end (half-round gable window) and a tall chimney on the wing's west side. Lidar: hip ridge 10 m,
// wing ridge 10 m. The 4 to 7 m returns in front of the wing (w 107 to 110) read as shrubs and the entry stoop, since the
// photo shows one flush gable face to the ground, so the wing front stops at w 107.
const ADPI = house({
  grid: 58.4, baseH: 0.4,
  volumes: [
    { u: [-403.6, -386.0], w: [89.0, 102.4], eave: 6.3, roof: "hip", ridge: 3.7, ridgeAlong: "u", roofColor: "slate" },
    { u: [-396.3, -386.1], w: [94.0, 107.0], eave: 6.3, roof: "gable", ridge: 3.6, ridgeAlong: "w", roofColor: "slate" },
  ],
  slabs: [
    { u: [-397.6, -396.3], w: [103.0, 104.6], h: 11.2, tone: "brick" }, // west chimney of the gable wing, photo estimate
  ],
  stairs: [steps(-391.4, 107.0, 2.4, 0.4)],
  doors: [door(-391.4, 107.0, 1.2, 2.4, { glazed: true })],
  featureWindows: [win(-391.2, 107.0, 7.4, 1.8, 1.0, { arch: 0.9 })],
}, { roof: "hip" });

export const GREEK_NORTH: Record<string, Override> = {
  "way/544597246": SIGMA_CHI,
  "way/544597244": CHI_OMEGA,
  "way/544597243": AXO,
  "way/544597241": ADPI,
};
