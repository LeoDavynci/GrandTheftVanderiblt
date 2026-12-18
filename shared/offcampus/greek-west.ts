import { ATO } from "./alpha-tau-omega";
import { SAE } from "./sae";
import { PHI_DELTA_THETA } from "./phi-delta-theta";
import { ZBT } from "./zbt";
import { KKG } from "./kappa-kappa-gamma";
import type { Override } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row west block, 25th Ave S at Kensington Pl (data/reference/greek-west). Each house keeps its own lidar grid.
// Heights from the raw class 6 lidar grid (data/lidar/out/building-chm.json, 0.5 m cells read on a 1 m u/w raster).
// Street View: SAE and ATO Jan 2025, PiKA front Jan 2025, ZBT and the PiKA north side only Feb 2017 (older).
// OSM way/544597220 is the house Google now labels Phi Delta Theta.

export const GREEK_WEST: Record<string, Override> = {
  "way/544597251": SAE,
  "way/544597218": ATO,
  "way/544597217": KKG,
  "way/544597220": PHI_DELTA_THETA,
  "way/544597222": ZBT,
};
