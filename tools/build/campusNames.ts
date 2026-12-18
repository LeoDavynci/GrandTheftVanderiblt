// Residence 7 is still labelled with its former use in the OSM snapshot.
// Use the same campus directory name in search, entrance prompts and specs.
export function campusName(id: string, name?: string): string | undefined {
  return id === "way/544597159" ? "Center for Student Wellbeing" : name;
}
