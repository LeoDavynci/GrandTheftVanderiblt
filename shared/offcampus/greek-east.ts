import { BCM } from "./bcm";
import { LEADERSHIP_SERVICE } from "./leadership-service";
import { KAPPA_SIGMA } from "./kappa-sigma";
import { AEPI } from "./aepi";
import { COMMUNITY_EVENT_SPACE } from "./community-event-space";
import { BETA, BETA_PAVILION } from "./beta-theta-pi";
import { LAMBDA_CHI } from "./lambda-chi-alpha";
import type { Override } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
// Greek row east block between 24th Ave S (now a footpath) and Vanderbilt Pl (data/reference/greek-east).
// Each house keeps its own lidar grid: +u runs ENE (bearing about 59), +w runs SSE toward Vanderbilt Pl.

export const GREEK_EAST: Record<string, Override> = {
  "way/1052259461": COMMUNITY_EVENT_SPACE,
  "way/544597201": BETA,
  "way/1052259459": BETA_PAVILION,
  "way/1052259460": LAMBDA_CHI,
  "way/544597235": AEPI,
  "way/544597238": BCM,
  "way/1052134888": LEADERSHIP_SERVICE,
  "way/1052134889": KAPPA_SIGMA,
};
