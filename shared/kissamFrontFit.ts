import type { Pavement, Stair } from "./buildingSpecs";
import { gridPoint, toGrid } from "./grid";

export const KISSAM_GRID = 58.7;

// The campus path divides beside the rain garden. Rail lines follow the two sides of the eastern walk.
const westRail: Pavement["points"] = [[129.9, -33.03], [130.07, -34.25], [130.4, -36.5], [130.89, -38.7], [131.61, -40.76], [132.73, -42.64], [134.32, -44.36], [136.26, -45.7], [137.15, -46.02]];
const eastRail: Pavement["points"] = [[132.83, -33.03], [132.92, -34.25], [133.3, -36.08], [133.59, -37.76], [134.16, -39.56], [135, -41.22], [136.25, -42.87], [137.92, -44.11], [139.36, -44.9], [140.1, -45.22]];

export const KISSAM_FRONT_RAILS = [westRail, eastRail];

export const KISSAM_FRONT_STAIR: Stair = {
  u: 126.85, w: -42.5, y0: 2.46, rise: 0.29, width: 2.75, axis: "w", rails: true, tone: "paving",
  brickCheeks: true, slopedCheeks: true, cheekHeight: 0.11, cheekWidth: 0.14,
};

export const KISSAM_FRONT_PAVING: Pavement[] = [
  // Continuous porch apron, from the west glass hall and the curved lawn edge to the Delbruck arch.
  { tone: "paving", points: [
    [114.95, -68.55], [117.25, -69.37], [120.9, -70], [120.9, -69.08], [123.85, -69.08],
    [123.85, -52.46], [141, -52.46], [141.7, -53.3], [144.3, -53.44], [147.1, -52.38],
    [149.05, -51.09], [149.05, -47.72], [146.35, -46.06], [143.25, -45.17], [140.48, -44.05],
    [138.2, -43.94], [135.8, -45.1], [133.8, -46.05], [131.15, -46.35], [129.1, -45.79],
    [128.22, -42.5], [125.48, -42.5], [123.96, -42.4], [121.85, -41.8], [118.83, -39.27],
    [117.32, -40.44], [118.55, -42.61], [115.34, -43.1], [111.46, -43.35], [107.22, -43.50],
    [107.2, -45.57], [112.3, -45.98], [116.12, -46.55], [118.82, -47.59], [120.4, -49.32],
    [120.57, -51.38], [119.76, -54.3], [118.42, -58.26], [117.4, -62.13], [116.04, -64.99],
  ] },
  // The ramp surface follows the terrain, with no raised sides cutting into the walk.
  { tone: "paving", points: [
    [129.63, -32.3], [129.92, -34.4], [130.25, -36.54], [130.73, -38.76], [131.46, -40.85],
    [132.62, -42.76], [134.25, -44.51], [136.2, -45.86], [138.7, -46.5], [139.55, -44.8],
    [138.02, -43.96], [136.36, -42.76], [135.14, -41.13], [134.31, -39.51], [133.75, -37.72],
    [133.45, -36.03], [133.06, -34.14], [132.85, -32.3],
  ] },
  // The campus sidewalk fans out at the foot of both approaches.
  { tone: "paving", points: [
    [131.08, -29.74], [133.51, -31.38], [132.9, -33.24], [129.98, -34.45], [128.86, -35.53],
    [128.45, -38.13], [128.23, -40.25], [125.47, -40.25], [125.76, -37.39], [126.76, -34.61],
    [128.18, -32.23],
  ] },
  // The Delbruck bike walk branches below the ramp and rejoins the upper forecourt.
  { tone: "paving", points: [
    [132.4, -31.7], [134.12, -30.92], [136.2, -32.04], [138.18, -33.36], [139.3, -34.74],
    [139.42, -42.45], [139.67, -43.86], [141.05, -44.58], [142.08, -44.85], [140.86, -46.35],
    [138.8, -45.79], [137.42, -43.78], [136.38, -42.1], [135.9, -40.5], [135.17, -38.08],
    [134.57, -35.86], [133.92, -33.86], [132.82, -33.12],
  ] },
  { tone: "paving", points: [[103.63, -76.75], [110.92, -71.83], [110.45, -70.91], [108.7, -71.85], [103.02, -75.55]] },
  { tone: "paving", points: [[119.72, -86.61], [123.94, -86.72], [124.03, -84.82], [120.47, -84.51], [119.48, -84.94]] },
];

export const KISSAM_FRONT_BENCHES = [
  { u: 113.1, w: -45.45, yaw: 141 },
  { u: 116.0, w: -46.12, yaw: 134 },
  { u: 118.67, w: -47.1, yaw: 116 },
  { u: 142.85, w: -51.96, yaw: 148.7 },
  { u: 145.4, w: -51.74, yaw: 156 },
];

export const KISSAM_FRONT_LAMPS = [
  [122.2, -48.67], [130.84, -45.42], [134.7, -37.44], [143.6, -46.5],
].map(([u, w]) => {
  const [x, z] = gridPoint(KISSAM_GRID, u!, w!);
  return { x, z };
});

// Each square rack post can be reached from the paved side of its row.
const rackRows = [
  { from: [134.72, -33.93], to: [136.78, -41.12], count: 8 },
  { from: [137.92, -34.22], to: [138.98, -41.57], count: 8 },
  { from: [110.12, -71.64], to: [104.07, -75.71], count: 7 },
  { from: [120.55, -85.56], to: [123.52, -85.74], count: 4 },
] as const;

export const KISSAM_BIKE_RACKS = rackRows.flatMap(({ from: [u0, w0], to: [u1, w1], count }) => {
  const [x0, z0] = gridPoint(KISSAM_GRID, u0, w0);
  const [x1, z1] = gridPoint(KISSAM_GRID, u1, w1);
  const dx = x1 - x0, dz = z1 - z0;
  const yaw = Math.atan2(dx, dz);
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return { x: x0 + t * dx, z: z0 + t * dz, yaw, t };
  });
});

export function inKissamFront(x: number, z: number): boolean {
  const [u, w] = toGrid(KISSAM_GRID, x, z);
  return u >= 106 && u <= 150 && w >= -56 && w <= -29.4;
}
