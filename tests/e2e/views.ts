// y values are meters ABOVE THE TERRAIN at that x,z (the harness adds terrain height). Named camera presets for the screenshot harness. Meters, +x east, +y up, +z north, origin at Kirkland Hall.
export interface View { name: string; pos: [number, number, number]; target: [number, number, number] }

export const VIEWS: View[] = [
  { name: "aerial-campus", pos: [0, 420, -330], target: [0, 0, 0] }, // layout check against a map
  { name: "aerial-topdown", pos: [0, 600, -1], target: [0, 0, 0] },
  { name: "ground-kirkland", pos: [0, 3, -70], target: [0, 18, 0] }, // landmark from the south lawn
  { name: "ground-spawn", pos: [0, 1.65, -30], target: [0, 1.65, 40] }, // what the student sees on spawn
  { name: "lowflight-quad", pos: [0, 35, -120], target: [0, 0, 20] }, // paths and trees from low altitude
  // shortcut: no scooter view yet, add it when the scooter lands in Phase 3.
];
