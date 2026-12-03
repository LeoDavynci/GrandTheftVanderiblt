// Each landmark is matched to an OSM building by its exact OSM name (see docs/decisions.md).
// Facts are intentionally absent: the PRD asks for one short fact each but supplies none, so none are invented here.
// Hero landmarks (Zeppos, Roth, ...) are added once their OSM names are confirmed.
export interface Landmark { id: string; name: string; osmName: string; fact?: string }

export const LANDMARKS: readonly Landmark[] = [
  { id: "kirkland", name: "Kirkland Hall", osmName: "Kirkland Hall" },
  { id: "kissam", name: "Kissam Center", osmName: "Kissam Center" },
  { id: "rand", name: "Rand Hall", osmName: "Rand Hall" },
  { id: "alumni", name: "Alumni Hall", osmName: "Alumni Hall" },
  { id: "sarratt", name: "Sarratt", osmName: "Sarratt Student Center" },
  { id: "commons", name: "Commons Center", osmName: "Commons Center" },
  { id: "heard", name: "Heard Library", osmName: "Jean & Alexander Heard Library" },
];
