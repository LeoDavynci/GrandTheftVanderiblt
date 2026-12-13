// Only retired OSM objects, never names or coordinates: new buildings can reuse a site.
// Sources and scope: docs/fit-reports/campus-sites.md.
export const DEMOLISHED: ReadonlyMap<string, string> = new Map([
  ["way/544597260", "Community Partnership House"],
  ["way/1052134886", "Stapleton House"],
]);
