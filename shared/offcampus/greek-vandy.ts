import { KA } from "./kappa-alpha";
import { THETA } from "./theta";
import { KD } from "./kappa-delta";
import { ST_AUGUSTINE } from "./st-augustine";
import { TRI_DELTA } from "./tri-delta";
import { PHI_PSI } from "./phi-psi";
import type { Override } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row on 24th Ave S by the St Augustine's lot (data/reference/greek-vandy). Each house keeps the lidar grid of its
// own footprint: +u runs about ENE, +w about SSE. Tri Delt and Theta face 24th Ave S on their west (-u) side,
// KA and KD face it on their east (+u) side. Heights are from the raw lidar grid (0.5 m cells, above the building base), not the
// fitted seeds. The ground climbs toward 24th Ave, so front doors and porches sit on the sampled grade (G_ values, game terrain).


export const GREEK_VANDY: Record<string, Override> = {
  "way/544597229": PHI_PSI,
  "way/544597198": ST_AUGUSTINE,
  "way/544597197": TRI_DELTA,
  "way/544597199": THETA,
  "way/544597231": KA,
  "way/856050859": KD,
};
