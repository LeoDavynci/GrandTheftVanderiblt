import type { Override } from "../buildingSpecs";

// Keyed by OSM id. Type imports only from buildingSpecs, a value import would be a cycle.
export const WESTEND_STRIP: Record<string, Override> = {};
