import type { TourStop } from "./mapMath";

// Title screen tour: the buildings that have been photo-fitted or reconstructed.
// x and z are OSM footprint centroids in world meters (origin at Kirkland Hall); r and h are the orbit radius and camera height.
export const TOUR_STOPS: readonly TourStop[] = [
  { name: "Kirkland Hall", x: -1, z: 1, r: 55, h: 28 },
  { name: "Alumni Hall", x: -48, z: -29, r: 48, h: 22 },
  { name: "E. Bronson Ingram College", x: -72, z: 50, r: 75, h: 38 },
  { name: "Warren, Moore and Kissam Center", x: 90, z: 134, r: 80, h: 40 },
  { name: "Rand Hall", x: -21, z: -195, r: 50, h: 24 },
  { name: "Oliver C. Carmichael College", x: -259, z: -77, r: 65, h: 32 },
  { name: "Rothschild College", x: -349, z: -118, r: 70, h: 34 },
  { name: "Nicolas S. Zeppos College", x: -423, z: -145, r: 75, h: 36 },
  { name: "Highland Houses", x: -291, z: -837, r: 70, h: 45 },
  { name: "Wyatt Center", x: 344, z: -904, r: 55, h: 28 },
  { name: "Commons Houses", x: 430, z: -855, r: 130, h: 55 },
  { name: "Commons Center", x: 509, z: -722, r: 50, h: 26 },
];
