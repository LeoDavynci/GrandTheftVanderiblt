import { gridPoint } from "./grid";

// South Tower, in the same north/east survey coordinates as Village Main.
// IMG_5954 and IMG_6010 show the mouths. Interior stall counts are inferred.
export const garageRuns = [
  { across: false, start: -22, center: 62.5, bays: 3, cars: [-2, 4, -7, 9] },
  { across: true, start: 74.5, center: -29, bays: 6, cars: [1, -4, 7, -9, 11, -14, 17] },
  { across: false, start: -22, center: 134, bays: 3, cars: [2, -3, 6, -8] },
] as const;

export const stallWidth = 2.7;
export const halfAisle = 3.25;
export const stallDepth = 5.4;

// Signed, one-based stall indices keep car centers tied to the painted rows.
export const garageCars = garageRuns.flatMap(({ across, start, center, cars }) =>
  cars.map(index => {
    const along = start + (Math.abs(index) - 0.5) * stallWidth;
    const side = Math.sign(index);
    const cross = center + side * (halfAisle + stallDepth / 2);
    const [u, w] = across ? [cross, along] : [along, cross];
    const [x, z] = gridPoint(7.1, u - 938, w + 358);
    const yaw = (7.1 + (across ? 0 : 90) + (side > 0 ? 180 : 0)) * Math.PI / 180;
    return { x, z, yaw };
  }),
);

// Townhouse parking courts (IMG_5990 and the aerial). Occupancy is illustrative.
export const townhouseStalls = {
  east: { start: -18, count: 12, edge: 12.4, occupied: [0, 1, 3, 5, 6, 9, 11] },
  west: { start: -19, count: 5, edge: -16, occupied: [0, 2, 3] },
};
export const townhouseCars = Object.values(townhouseStalls).flatMap(({start,edge,occupied}) =>
  occupied.map(i => {
    const [x,z] = gridPoint(6.5, start + (i + .5) * stallWidth - 950, edge + 562.5);
    return { x, z, yaw: (6.5 + (edge > 0 ? -90 : 90)) * Math.PI / 180 };
  }),
);
