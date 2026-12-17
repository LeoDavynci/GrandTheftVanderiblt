import { CHI_OMEGA } from "./chio";
import { AXO } from "./axo";
import { ADPI } from "./adpi";
import type { FeatureWindow, FittedDoor, Massing, Override, Slab, SlabTone } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row, south-west end on Vanderbilt Pl, from 25th Ave S: Sigma Chi, Chi Omega, Alpha Chi Omega, Alpha Delta Pi.
// References: data/reference/greek-north (Street View Jan 2025, Maps satellite). Each massing uses its own lidar grid bearing
// (about 59 degrees), so +u runs east-north-east along the row and +w faces the street (south-south-east). For Sigma Chi, the rear was not
// seen (no Street View on the campus path), so its rear follows the satellite and lidar only.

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

export const GREEK_NORTH: Record<string, Override> = {
  "way/544597246": SIGMA_CHI,
  "way/544597244": CHI_OMEGA,
  "way/544597243": AXO,
  "way/544597241": ADPI,
};
