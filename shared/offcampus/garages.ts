import type { Override } from "../buildingSpecs";
import { BRICK_GARAGE_823263997 } from "../fitBrickGarage823263997";
import { RAISED_DECK_682961621 } from "../fitRaisedDeck682961621";

// Unnamed parking garages, keyed by OSM id because they have no OSM name for LANDMARKS to match.
// Type imports only from buildingSpecs, a value import would be a cycle. Each massing lives in its own shared/fit*.ts file.

const garage = (recipe: string, levels: number, massing: NonNullable<Override["massing"]>): Override => ({
  family: "F6", recipe, levels, roof: "flat", wall: "concrete", parapet: false, parts: ["P30", "P31", "P33"],
  confidence: "medium", needsPhoto: false, massing,
});

export const OFFCAMPUS_GARAGES: Record<string, Override> = {
  // Small brick garage on the alley east of 21st Ave S, by the stone retaining wall (data/reference/garage-823263997).
  "way/823263997": garage("garage-823263997", 3, BRICK_GARAGE_823263997),
  // Raised one-level surface deck behind the Broadway shops, by the big open-deck garage (data/reference/garage-682961621).
  "way/682961621": garage("garage-682961621", 1, RAISED_DECK_682961621),
};
