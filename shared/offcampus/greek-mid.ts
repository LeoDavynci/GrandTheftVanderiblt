import { SIGMA_NU } from "./sigma-nu";
import { PI_BETA_PHI } from "./pi-beta-phi";
import { MCS } from "./mcs";
import { ZETA_TAU_ALPHA } from "./zta";
import { NPHC } from "./nphc";
import type { Override } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row middle block on Kensington Promenade (data/reference/greek-mid). Each house keeps its own lidar grid:
// +u runs ENE, +w runs SSE. Plans follow the OSM rings, heights the raw lidar grid (0.5 m cells, heights above base).
// Street View inside the block is Feb 2017 only, before ZTA and NPHC were built (2019), so those two come from
// Google Earth 3D (Oct 2025) and lidar. NPHC was later surveyed on foot (IMG_6044 to IMG_6083).

export const GREEK_MID: Record<string, Override> = {
  "way/544597215": PI_BETA_PHI,
  "way/544597216": SIGMA_NU,
  "way/544597224": MCS,
  "way/856050857": ZETA_TAU_ALPHA,
  "way/856050858": NPHC,
};
