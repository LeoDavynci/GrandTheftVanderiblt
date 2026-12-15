// Level 2 floor plan of Rand, scaled from room 225 (111 sq ft) and pinned to the 2026 county orthophoto.
// The plan's x runs along +u and its y along +w. (1666, 652) is the outer corner of the dining wing.
const METERS = 0.0232;
export const planU = (x: number): number => -104.4 + (x - 1666) * METERS;
export const planW = (y: number): number => 114.7 + (y - 652) * METERS;
export const planBox = (x0: number, x1: number, y0: number, y1: number): { u: [number, number]; w: [number, number] } =>
  ({ u: [planU(x0), planU(x1)], w: [planW(y0), planW(y1)] });
