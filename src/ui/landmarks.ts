// Each landmark is matched to an OSM building by its exact OSM name (see docs/decisions.md).
// Facts are intentionally absent: the PRD asks for one short fact each but supplies none, so none are invented here.
// Hero landmarks (Zeppos, Roth, ...) are added once their OSM names are confirmed.
// Every other named building in the map data is added at load by addCampusLandmarks, so discovery covers the whole campus.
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

/** Every named building that is not a hero landmark, one per name. Filled once building data arrives. */
const CAMPUS: Landmark[] = [];

/** The hero landmarks, then every other named building. */
export const allLandmarks = (): readonly Landmark[] => [...LANDMARKS, ...CAMPUS];

/** Register each named building (id = its OSM id) that is not already a hero landmark and whose name is new. */
export function addCampusLandmarks(buildings: readonly { id: string; name?: string }[]): void {
  CAMPUS.length = 0;
  const names = new Set(LANDMARKS.map((l) => l.osmName));
  for (const b of buildings) {
    if (!b.name || names.has(b.name)) continue;
    names.add(b.name);
    CAMPUS.push({ id: b.id, name: b.name, osmName: b.name });
  }
  CAMPUS.sort((a, b) => a.name.localeCompare(b.name));
}
