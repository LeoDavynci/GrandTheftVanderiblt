// y values are meters ABOVE THE TERRAIN at that x,z (the harness adds terrain height). Named camera presets for the screenshot harness. Meters, +x east, +y up, +z north, origin at Kirkland Hall.
export interface View { name: string; pos: [number, number, number]; target: [number, number, number] }

export const VIEWS: View[] = [
  { name: "aerial-campus", pos: [0, 420, -330], target: [0, 0, 0] }, // layout check against a map
  { name: "aerial-topdown", pos: [0, 600, -1], target: [0, 0, 0] },
  { name: "ground-kirkland", pos: [0, 3, -70], target: [0, 18, 0] }, // landmark from the south lawn
  { name: "ground-spawn", pos: [0, 1.65, -30], target: [0, 1.65, 40] }, // what the student sees on spawn
  { name: "lowflight-quad", pos: [0, 35, -120], target: [0, 0, 20] }, // paths and trees from low altitude
  // Photo-fit views: same angles as data/reference/kirkland-gmaps (Street View pano position and heading, eye height 2.5 m).
  { name: "fit-kirkland-east", pos: [57.9, 2.5, 4.9], target: [-2.1, 8, 4.9] },
  { name: "fit-kirkland-se", pos: [57.3, 2.5, -28.3], target: [0.9, 8, -7.8] },
  { name: "fit-kirkland-north", pos: [2.6, 2.5, 47.7], target: [2.6, 8, -12.3] },
  { name: "fit-kirkland-south", pos: [2.8, 2.5, -41.0], target: [2.8, 8, 19.0] },
  { name: "fit-kirkland-front", pos: [37.8, 3, 24.5], target: [15.7, 6, 11.2] },
  { name: "fit-kirkland-portal", pos: [30.5, 2.2, 17.2], target: [15.7, 5, 11.2] },
  { name: "fit-kirkland-bird-front", pos: [62, 55, 40], target: [0, 8, 0] },
  { name: "fit-kirkland-bird-back", pos: [-55, 55, -35], target: [0, 8, 0] },
  { name: "fit-kirkland-bird-top", pos: [0, 110, -1], target: [0, 0, 0] },
  { name: "fit-kirkland-aerial", pos: [-40, 70, -70], target: [0, 8, 0] },
  // Alumni Hall fit views: eye level 42 m out from the building center on each compass heading (name = side the camera is on).
  { name: "fit-alumni-n", pos: [-47.8, 2.5, 13.5], target: [-47.8, 8, -28.5] },
  { name: "fit-alumni-ne", pos: [-18.1, 2.5, 1.2], target: [-47.8, 8, -28.5] },
  { name: "fit-alumni-e", pos: [-5.8, 2.5, -28.5], target: [-47.8, 8, -28.5] },
  { name: "fit-alumni-se", pos: [-18.1, 2.5, -58.2], target: [-47.8, 8, -28.5] },
  { name: "fit-alumni-s", pos: [-47.8, 2.5, -70.5], target: [-47.8, 8, -28.5] },
  { name: "fit-alumni-sw", pos: [-77.5, 2.5, -58.2], target: [-47.8, 8, -28.5] },
  { name: "fit-alumni-w", pos: [-89.8, 2.5, -28.5], target: [-47.8, 8, -28.5] },
  { name: "fit-alumni-nw", pos: [-77.5, 2.5, 1.2], target: [-47.8, 8, -28.5] },
  { name: "fit-alumni-bird-front", pos: [-90, 55, -75], target: [-47.8, 6, -28.5] },
  { name: "fit-alumni-bird-top", pos: [-48, 110, -29], target: [-47.8, 0, -28.5] },
  // Alumni Hall oblique views matching the two Google 3D references (camera at bearing 285 and 112 degrees from the building center local (-47.8, -28.5)).
  { name: "fit-alumni-oblique-wsw", pos: [-77.7, 21, -20.5], target: [-47.8, 5, -26] },
  { name: "fit-alumni-stair-rear", pos: [-21, 6, -22], target: [-31.6, 0.5, -33.6] },
  { name: "fit-alumni-oblique-ene", pos: [-19.1, 21, -40.1], target: [-47.8, 5, -28.5] },
  // shortcut: no scooter view yet, add it when the scooter lands in Phase 3.
];
