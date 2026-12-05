import { gridPoint } from "../../shared/grid";

// y values are meters ABOVE THE TERRAIN at that x,z (the harness adds terrain height). Named camera presets for the screenshot harness. Meters, +x east, +y up, +z north, origin at Kirkland Hall.
export interface View { name: string; pos: [number, number, number]; target: [number, number, number] }

// Building centers and outward bearings in the individual Commons fit grids.
const COMMONS: { slug: string; grid: number; u: number; w: number; bearing: number; span: number; height: number }[] = [
  { slug: "west-house", grid: 6.1, u: -821, w: 375.44, bearing: 0, span: 56, height: 15 },
  { slug: "north-house", grid: 6.9, u: -741, w: 385.4, bearing: 180, span: 56, height: 20 },
  { slug: "east-house", grid: 6.1, u: -822, w: 498.72, bearing: 0, span: 56, height: 15 },
  { slug: "gillette-house", grid: 7.2, u: -736, w: 512.8, bearing: 180, span: 58, height: 21 },
  { slug: "memorial-house", grid: 6, u: -784.86, w: 541, bearing: -90, span: 38, height: 15 },
  { slug: "hank-ingram-house", grid: 7.3, u: -754.95, w: 644.5, bearing: -90, span: 68, height: 24 },
  { slug: "stambaugh-house", grid: 6.2, u: -819, w: 585.42, bearing: 0, span: 48, height: 21 },
  { slug: "murray-house", grid: 7.9, u: -833.39, w: 652, bearing: -90, span: 46, height: 19 },
  { slug: "crawford-house", grid: 6.1, u: -853.2, w: 544, bearing: 90, span: 46, height: 23 },
  { slug: "sutherland-house", grid: 6.6, u: -880, w: 592, bearing: 0, span: 48, height: 20 },
  { slug: "center", grid: 5.3, u: -668, w: 575, bearing: 180, span: 64, height: 22 },
];

function commonsViews(): View[] {
  return COMMONS.flatMap(({ slug, grid, u, w, bearing, span, height }) => {
    const [x, z] = gridPoint(grid, u, w);
    const center = slug === "center";
    const view = (angle: string, turn: number, distance: number, eye: number, aim: number, aimDistance = 0): View => {
      const [dx, dz] = gridPoint(grid + bearing + turn, distance, 0);
      const [tx, tz] = gridPoint(grid + bearing, aimDistance, 0);
      return { name: `fit-commons-${slug}-${angle}`, pos: [x + dx, eye, z + dz], target: [x + tx, aim, z + tz] };
    };
    return [
      view("front", 0, span * 0.94, 2.5, height * 0.4),
      view("rear", 180, span * 0.94, 2.5, height * 0.4),
      view("oblique", 38, span * 0.81, height * 1.46, height * 0.4),
      view("rear-oblique", 222, span * 0.82, height * 1.58, height * 0.4),
      view("top", 0, 0.8, span * 1.45, 0),
      view("approach", 0, center ? 34 : 17, 2.0, 4.4, center ? 24 : 6.5),
    ];
  });
}

function peabodyView(name: string, grid: number, eye: [number, number, number], aim: [number, number, number]): View {
  const point = ([u, w, y]: [number, number, number]): [number, number, number] => {
    const [x, z] = gridPoint(grid, u, w);
    return [x, y, z];
  };
  return { name: `fit-peabody-${name}`, pos: point(eye), target: point(aim) };
}

export const VIEWS: View[] = [
  ...commonsViews(),
  peabodyView("wyatt-mall", 6.4, [-786, 442, 3.5], [-845, 442, 12]),
  peabodyView("wyatt-portico", 6.4, [-819, 421, 2.6], [-843, 442, 8.5]),
  peabodyView("wyatt-annex", 6.4, [-895, 392, 3], [-881, 414, 5]),
  peabodyView("deans-quad", 6.1, [-717, 595, 3.2], [-704, 620, 6]),
  peabodyView("administration-mall", 5.8, [-656, 436, 3.3], [-651, 398, 7]),
  peabodyView("payne-mall", 4.5, [-606, 419, 3.2], [-607, 456, 7]),
  peabodyView("mayborn-connector", 5.5, [-584, 470, 9.4], [-566, 512, 6.5]),
  peabodyView("wyatt-south", 6.4, [-926, 408, 22], [-878, 444, 11]),
  peabodyView("commons-west", 5.3, [-686, 517, 3.1], [-656, 543, 8]),
  peabodyView("commons-east-aerial", 5.3, [-650, 750, 100], [-650, 605, 6]),
  peabodyView("hobbs-lawn", 6.1, [-660, 532, 2.8], [-696, 529, 8]),
  peabodyView("jesup-mall", 4.9, [-695, 429, 2.6], [-710, 462, 7]),
  peabodyView("cohen-mall", 5.7, [-728, 429, 2.6], [-703, 392, 7]),
  peabodyView("library-mall", 4.8, [-641, 421, 2.6], [-603, 384, 7]),
  { name: "fit-commons-west-house-loggia", pos: [318.95, 2.0, -864.39], target: [323.37, 2.6, -867.27] },
  { name: "fit-commons-east-house-loggia", pos: [375.19, 2.0, -870.90], target: [370.47, 2.6, -872.96] },
  { name: "fit-commons-district", pos: [647, 109, -996], target: [460, 4, -807] },
  { name: "in-tree-crown", pos: [-8, 11, -24], target: [-8, 11, 10] }, // camera inside a tree crown (dither check)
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
  { name: "fit-alumni-site-front", pos: [-104, 45, -39], target: [-52, 4.5, -29] },
  { name: "fit-alumni-site-lawn", pos: [-88.1, 4, -55.3], target: [-58.5, 3, -33] },
  { name: "fit-alumni-site-front-north", pos: [-83, 17, -8], target: [-58.2, 2.5, -31] },
  { name: "fit-alumni-site-rear", pos: [-1.7, 39, -12.7], target: [-42.4, 4.5, -24.5] },
  { name: "fit-alumni-site-rear-ground", pos: [-22.84, 1.65, -22.45], target: [-52.6, 3.5, -18.4] },
  { name: "fit-alumni-site-rear-side", pos: [-30.4, 8, -1.9], target: [-39.7, 2, -26.5] },
  { name: "fit-alumni-site-top", pos: [-48, 74, -27], target: [-50, 0, -27] },
  { name: "fit-alumni-entrances-lawn", pos: [-89.16, 1.65, -48.4], target: [-54.47, 4.5, -31.09] },
  { name: "fit-alumni-entrances-terrace", pos: [-64.58, 2.5, -37.17], target: [-54.47, 2.8, -31.09] },
  { name: "fit-alumni-entrances-edge", pos: [-70.04, 6, -28.08], target: [-56.44, 1.8, -32.28] },
  { name: "fit-alumni-entrances-kirkland", pos: [-22.84, 1.65, -22.45], target: [-52.6, 3.5, -18.4] },
  // EBI comparison views use the four aerial bearings and the sidewalk panorama positions.
  { name: "fit-ebi-campus", pos: [-65.7, 128, -108.1], target: [-72, 8, 47] },
  { name: "fit-ebi-kirkland", pos: [109.6, 128, 67.2], target: [-72, 8, 54] },
  { name: "fit-ebi-west-end", pos: [-66.4, 128, 241.8], target: [-72, 8, 56] },
  { name: "fit-ebi-23rd", pos: [-241.8, 128, 66.5], target: [-72, 8, 54] },
  { name: "fit-ebi-plan", pos: [-72, 178, 50], target: [-72, 5, 51] },
  { name: "fit-ebi-tower", pos: [-125.45, 1.65, 2.61], target: [-104.8, 16, -2.48] },
  { name: "fit-ebi-entrance", pos: [-12.58, 1.65, 84.62], target: [-24, 3, 79.5] },
  { name: "fit-ebi-steps", pos: [-12.58, 1.65, 84.62], target: [-25.6, 2.5, 77.1] },
  { name: "fit-ebi-overlook", pos: [-117, 81, -46], target: [-72, 7, 43] },
  { name: "fit-ebi-raised-walk", pos: [-8, 3.2, 107], target: [-25, 2.8, 94] },
  { name: "fit-ebi-north-ground", pos: [-83.99, 1.65, 121.41], target: [-63, 8, 82.5] },
  { name: "fit-ebi-south-ground", pos: [-92, 2.5, -8.5], target: [-82, 8, 26] },
  { name: "fit-ebi-west-ground", pos: [-130, 2.5, 13], target: [-108, 6, 37] },
  { name: "fit-ebi-front-path", pos: [-65, 1.65, -2.06], target: [-71.28, 3.1, 8.39] },
  { name: "fit-ebi-front-patio", pos: [-75, 32, -13.2], target: [-79.8, 1.7, 2.3] },
  { name: "fit-rand-overhead", pos: [-22, 110, -195], target: [-22, 0, -194] },
  { name: "fit-rand-oblique-campus", pos: [37, 44, -158], target: [-22, 5, -193] },
  { name: "fit-rand-oblique-service", pos: [-80, 42, -220], target: [-25, 5, -193] },
  { name: "fit-rand-patio-east", pos: [16, 29, -162], target: [-20, 2.8, -159] },
  { name: "fit-rand-patio-street-entry", pos: [-6.16, 2.5, -161.74], target: [-24.91, 2.3, -168.68] },
  { name: "fit-rand-patio-street-walls", pos: [-14.83, 2.5, -160.54], target: [-34.22, 2.1, -155.64] },
  { name: "fit-rand-patio-plan", pos: [-17, 34, -158], target: [-17, 0, -157] },
  { name: "fit-rand-terrace", pos: [-4, 2.5, -153], target: [-24, 3, -165] },
  { name: "fit-rand-concrete-service", pos: [-44.25, 2.5, -225.95], target: [-39.55, 2.5, -201.4] },
  { name: "fit-rand-concrete-overhead", pos: [-22, 104, -195], target: [-22, 0, -194] },
  { name: "fit-rand-concrete-campus", pos: [1.45, 6, -177.9], target: [9.27, 1, -208.2] },
  { name: "fit-rand-north-stairs", pos: [-23.2, 2.7, -142.8], target: [-42, 2, -152] },
  { name: "fit-rand-north-deck", pos: [-51, 8, -136], target: [-39, 2, -150] },
  { name: "fit-rand-north-plan", pos: [-39, 35, -149], target: [-39, 0, -150] },
  // Lidar massing checks (compare npm run build:specs -- --no-lidar against the default).
  { name: "lidar-wilson", pos: [147.2, 24, 41.2], target: [189.2, 6, 83.2] },
  { name: "lidar-furman", pos: [95.5, 24, -78.0], target: [137.5, 6, -36.0] },
  { name: "lidar-calhoun", pos: [80.6, 24, -145.3], target: [122.6, 6, -103.3] },
  { name: "lidar-garland", pos: [72.2, 24, -228.0], target: [114.2, 6, -186.0] },
  { name: "lidar-buttrick", pos: [-20.7, 24, -308.4], target: [21.3, 6, -266.4] },
  { name: "fit-zeppos-nw", pos: [-493, 61, -61], target: [-431, 32, -151] },
  { name: "fit-zeppos-tower-s", pos: [-340, 49, -230], target: [-395, 43, -150] },
  { name: "fit-zeppos-bird", pos: [-381, 145, -279], target: [-435, 24, -148] },
  { name: "fit-zeppos-gate", pos: [-468, 3, -240], target: [-445, 8, -196] },
  { name: "miss-zeppos", pos: [-428, 90, -230], target: [-428, 6, -155] },
  { name: "miss-zeppos-top", pos: [-428, 180, -160], target: [-428, 0, -155] },
  { name: "miss-carmichael", pos: [-261, 90, -140], target: [-261, 6, -67] },
  { name: "miss-rothschild", pos: [-356, 50, -170], target: [-356, 6, -129] },
  // Visual samples of the campus-wide mesh build, with the camera aimed at each cluster.
  { name: "campus-fit-west", pos: [-402, 60, -189], target: [-337, 16, -108] },
  { name: "campus-fit-ingram", pos: [-150, 56, -22], target: [-73, 12, 45] },
  { name: "campus-fit-core", pos: [-110, 57, -268], target: [-53, 12, -196] },
  { name: "campus-fit-kissam", pos: [146, 67, 65], target: [93.5, 14, 130.6] },
  { name: "campus-fit-library", pos: [171, 58, -323], target: [224, 11, -275] },
  { name: "campus-fit-peabody", pos: [418, 66, -665], target: [345, 9, -648] },
  { name: "campus-fit-commons", pos: [575, 57, -771], target: [509, 10, -722] },
  { name: "campus-fit-wyatt", pos: [396, 69, -945], target: [344, 11, -904] },
  { name: "fit-carmichael-bird", pos: [-258, 116, -73], target: [-258, 12, -67] },
  { name: "fit-carmichael-west-end", pos: [-310, 12, 1], target: [-277, 11, -32] },
  { name: "fit-carmichael-courts", pos: [-233, 57, -128], target: [-258, 13, -67] },
  { name: "fit-carmichael-west-end-east", pos: [-266.95, 2.5, 10.83], target: [-277.73, 12, -35.20] },
  { name: "fit-carmichael-west-end-street", pos: [-299.54, 2.5, -10.62], target: [-283.82, 10, -38.62] },
  { name: "fit-carmichael-24th", pos: [-295.66, 2.3, -97.80], target: [-281.16, 9, -92.62] },
  { name: "fit-carmichael-admissions", pos: [-225.00, 2.4, -48.12], target: [-236.60, 9, -58.85] },
  { name: "fit-carmichael-plaza", pos: [-205.47, 3, -114.70], target: [-244.89, 9, -100.85] },
  { name: "fit-carmichael-oblique-west", pos: [-278.35, 65, -132.40], target: [-262.05, 11, -68.39] },
  { name: "fit-carmichael-oblique-east", pos: [-244.24, 64, -1.43], target: [-261.43, 10, -68.56] },
  { name: "fit-carmichael-24th-portal", pos: [-292.35, 2.35, -105.75], target: [-278.39, 8.2, -97.92] },
  { name: "fit-carmichael-admissions-portal", pos: [-216.26, 2.5, -56.93], target: [-229.90, 8.25, -64.59] },
  { name: "fit-carmichael-court-patio", pos: [-265.63, 6.7, -88.33], target: [-243.54, 13, -72.24] },
  { name: "fit-carmichael-court-lawn", pos: [-271.77, 3.1, -63.29], target: [-266.62, 8, -64.94] },
  { name: "fit-carmichael-west-vault", pos: [-275.34, 6.65, -96.42], target: [-263.06, 5.7, -89.53] },
  { name: "fit-carmichael-east-vault", pos: [-232.51, 2.8, -65.95], target: [-246.47, 2.7, -73.78] },
  { name: "fit-carmichael-lobby-entry", pos: [-272.81, 6.8, -94.89], target: [-273.94, 6.8, -91.94] },
  { name: "fit-carmichael-joins-west-low", pos: [-278.66, 1.6, -100.08], target: [-272.86, 6.8, -94.81] },
  { name: "fit-carmichael-joins-west-vault", pos: [-274.62, 6.7, -95.80], target: [-266.52, 7, -91.26] },
  { name: "fit-carmichael-joins-lawn-west", pos: [-285.08, 1.55, -69.28], target: [-281.51, 3.85, -67.18] },
  { name: "fit-carmichael-joins-lawn-west-floor", pos: [-285.08, 5.1, -69.28], target: [-281.51, 3.85, -67.18] },
  { name: "fit-carmichael-joins-east-north", pos: [-227.64, 2.25, -55.83], target: [-231.59, 4.2, -65.33] },
  { name: "fit-carmichael-joins-east-south", pos: [-219.66, 2.65, -68.55], target: [-231.08, 3.9, -65.67] },
  { name: "fit-carmichael-joins-lawn-east", pos: [-257.74, 2.5, -50.88], target: [-251.45, 4.15, -47.25] },
  { name: "fit-carmichael-joins-west-end", pos: [-325.29, 2.35, -39.89], target: [-306.59, 2.5, -63.84] },
  { name: "fit-carmichael-joins-promenade", pos: [-279.77, 12.7, -110.51], target: [-299.85, 1.5, -73.78] },
  { name: "fit-carmichael-joins-promenade-eye", pos: [-282.94, 1.9, -105.43], target: [-297.96, 1.6, -79.04] },
  { name: "fit-rothschild-bird", pos: [-301, 106, -209], target: [-341, 12, -116] },
  { name: "fit-rothschild-courts", pos: [-307, 58, -181], target: [-341, 13, -116] },
  { name: "fit-rothschild-overhead", pos: [-333.9, 125, -109.1], target: [-333.9, 0, -108.1] },
  { name: "fit-rothschild-east-oblique", pos: [-259.3, 76, -129.1], target: [-333.8, 10, -108.2] },
  { name: "fit-rothschild-west-end-oblique", pos: [-349.5, 76, -18.7], target: [-333.8, 11, -108.2] },
  { name: "fit-rothschild-west-end", pos: [-368.7, 2.3, -53.9], target: [-352.5, 10, -80.9] },
  { name: "fit-rothschild-24th", pos: [-310.1, 2.3, -61.7], target: [-303.3, 7.5, -86.5] },
  { name: "fit-rothschild-zeppos-side", pos: [-377.1, 2.3, -131.6], target: [-368.0, 7.0, -120.4] },
  { name: "fit-rothschild-campus", pos: [-300.2, 2.5, -153.8], target: [-316.9, 9.0, -126.1] },
  { name: "fit-rothschild-gateway", pos: [-348.0, 2.3, -139.0], target: [-331.2, 9.0, -128.9] },
  { name: "fit-rothschild-public-court", pos: [-307.0, 2.2, -112.0], target: [-321.2, 5.0, -124.3] },
  { name: "fit-rothschild-west-tunnel", pos: [-326.49, 2.0, -126.06], target: [-323.17, 4.05, -123.94] },
  { name: "fit-rothschild-east-tunnel", pos: [-296.82, 2.0, -108.17], target: [-294.49, 3.6, -106.76] },
  { name: "fit-rothschild-east-mouth", pos: [-288.71, 2.5, -103.27], target: [-296.82, 3.2, -108.17] },
  { name: "fit-rothschild-west-vault-left", pos: [-326.98, 1.9, -126.36], target: [-330.07, 1.55, -124.62] },
  { name: "fit-rothschild-west-vault-right", pos: [-325.91, 1.9, -125.71], target: [-322.82, 1.55, -127.44] },
  { name: "fit-rothschild-east-vault-left", pos: [-297.49, 1.9, -108.57], target: [-300.57, 1.55, -106.84] },
  { name: "fit-rothschild-east-vault-right", pos: [-296.25, 1.9, -107.82], target: [-293.16, 1.55, -109.54] },
  { name: "fit-rothschild-main-entry", pos: [-340.2, 2.2, -130.3], target: [-344.3, 2.2, -123.9] },
  { name: "main-fit-memorial", pos: [-396, 113, -505], target: [-399, 13, -409] },
  { name: "main-fit-mcgugin", pos: [-722, 97, -687], target: [-553, 14, -632] },
  { name: "main-fit-blair", pos: [-411, 101, -1064], target: [-292, 11, -1060] },
  { name: "main-fit-law", pos: [302, 69, -77], target: [221, 13, -23] },
  { name: "main-fit-owen", pos: [246, 92, -215], target: [252, 13, -113] },
  { name: "main-fit-owen-street", pos: [326, 16, -149], target: [271, 15, -115] },
  { name: "main-fit-furman", pos: [182, 46, -85], target: [136, 13, -35] },
  { name: "main-fit-stevenson", pos: [104, 101, -510], target: [102, 17, -381] },
  { name: "main-fit-medical-north", pos: [224, 144, -591], target: [127, 18, -496] },
  { name: "main-fit-medical-hospital", pos: [148, 134, -850], target: [91, 35, -686] },
  { name: "main-fit-medical-hospital-west", pos: [-83, 149, -674], target: [96, 31, -688] },
  { name: "main-fit-old-gym", pos: [-179, 34, -29], target: [-158, 10, 22] },
  { name: "main-fit-west-houses", pos: [-430, 71, -337], target: [-334, 7, -240] },
  { name: "main-fit-central-houses", pos: [-121, 56, -174], target: [-187, 7, -107] },
  // shortcut: no scooter view yet, add it when the scooter lands in Phase 3.
];
