// Rotated building grid shared by the game and the lidar fitter. u runs along the grid bearing (degrees, 0 = north, clockwise),
// w runs 90 degrees clockwise from u. Local axes: +x east, +z north.
const RAD = Math.PI / 180;

export function gridPoint(grid: number, u: number, w: number): [number, number] {
  const s = Math.sin(grid * RAD), c = Math.cos(grid * RAD);
  return [u * s + w * c, u * c - w * s];
}

/** Inverse of gridPoint. */
export function toGrid(grid: number, x: number, z: number): [number, number] {
  const s = Math.sin(grid * RAD), c = Math.cos(grid * RAD);
  return [x * s + z * c, x * c - z * s];
}
