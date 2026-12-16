import { THETA } from "./theta";
import { KD } from "./kappa-delta";
import { ST_AUGUSTINE } from "./st-augustine";
import { TRI_DELTA } from "./tri-delta";
import { PHI_PSI } from "./phi-psi";
import type { Override, Volume } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row on 24th Ave S by the St Augustine's lot (data/reference/greek-vandy). Each house keeps the lidar grid of its
// own footprint: +u runs about ENE, +w about SSE. Tri Delt and Theta face 24th Ave S on their west (-u) side,
// KA and KD face it on their east (+u) side. Heights are from the raw lidar grid (0.5 m cells, above the building base), not the
// fitted seeds. The ground climbs toward 24th Ave, so front doors and porches sit on the sampled grade (G_ values, game terrain).


const house = (wall: string, massing: Override["massing"], extra: Partial<Override> = {}): Override => ({
  family: "F9", recipe: "greek-vandy", levels: 2, floorHeight: 3.4, wall, trim: "white_column", roof: "gable", parapet: false,
  parts: [], confidence: "medium", needsPhoto: false, massing, ...extra,
});

const two = (v: Volume): Volume => ({ floors: 2, ...v });
const painted = (v: Volume): Volume => two({ gableTone: "white", ...v }); // painted gable ends on the light houses

// Kappa Alpha: two storey light painted walls (2019; grey in 2013), gable roof along u (lidar ridge 10.4, eaves 7.3) with a gable
// end west and a hipped east end, a cross gable at mid length (ridge 11.2 along w) with a chimney on its south end,
// a raised one storey porch on the 24th Ave front with a small pediment over the steps.
const KA_FRONT = -315.8;
const KA_STEP = 19;
const KA_G = 2.7; // grade along the porch front above base (2.8 to 3.1)
const KA_DECK = KA_G + 0.9; // porch floor about 0.9 m over the walk, estimate
const KA: Override = house("greek_vandy_paint", {
  grid: 59.4, baseH: 0.5,
  volumes: [
    painted({ u: [-347, -321], w: [14.3, 29.5], eave: 7.3, roof: "gable", ridge: 3.1, ridgeAlong: "u", roofColor: "slate" }),
    painted({ u: [-325, KA_FRONT], w: [14.3, 29.5], eave: 7.3, roof: "hip", ridge: 3.1, ridgeAlong: "u", roofColor: "slate" }),
    painted({ u: [-328, -320.5], w: [13.1, 31], eave: 7.3, roof: "gable", ridge: 3.9, ridgeAlong: "w", roofColor: "slate" }),
    painted({ u: [-346.5, -339.7], w: [10.9, 14.3], eave: 6.8, roof: "gable", ridge: 1.0, ridgeAlong: "w", roofColor: "slate" }),
  ],
  porticos: [
    { u: KA_FRONT, w: 22, width: 13.5, depth: 2.6, base: KA_DECK, eave: KA_DECK + 3.2, ridge: 0, columns: 6, cornice: true },
    { u: KA_FRONT, w: KA_STEP, width: 4.6, depth: 2.9, base: KA_DECK, eave: KA_DECK + 3.2, ridge: 1.2, columns: 2, cornice: true, roofColor: "slate", gableTone: "white" },
  ],
  slabs: [
    { u: [KA_FRONT, KA_FRONT + 2.6], w: [15.25, 28.75], y0: KA_G, h: KA_DECK - KA_G, tone: "white", foundation: true }, // porch on a light plinth wall
    { u: [-324.6, -323.4], w: [29.4, 30.6], y0: 0, h: 12.3, tone: "brick" }, // chimney (lidar spike 12.2)
  ],
  stairs: [{ u: KA_FRONT + 2.6, w: KA_STEP, width: 2.2, y0: KA_G, rise: KA_DECK - KA_G, light: true }],
  doors: [{ u: KA_FRONT, w: KA_STEP, y: KA_DECK, width: 1.4, height: 2.4, glazed: true }],
});

export const GREEK_VANDY: Record<string, Override> = {
  "way/544597229": PHI_PSI,
  "way/544597198": ST_AUGUSTINE,
  "way/544597197": TRI_DELTA,
  "way/544597199": THETA,
  "way/544597231": KA,
  "way/856050859": KD,
};
