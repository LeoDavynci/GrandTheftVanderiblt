import type { Massing, Slab, Volume } from './buildingSpecs';

// Main wing courses land below the window sills in the 4.56 m rendered rows.
const bands = [1.28, 5.84, 10.4, 14.96, 18.2];

const wing = (u: Volume['u'], w: Volume['w'], ridgeAlong: 'u' | 'w', ridge: number): Volume =>
  ({ u, w, eave: 18.8, roof: 'gable', ridge, ridgeAlong, smoothRoof: true, bands });

const dormer = (u: Volume['u'], w: Volume['w'], ridgeAlong: 'u' | 'w', y0: number): Volume =>
  ({ u, w, y0, eave: y0 + 1.7, roof: 'gable', ridge: 1.45, ridgeAlong, smoothRoof: true });

// The West End elevation's two projecting gables have tall, stone-framed window stacks.
const gableTrim = (u: number): Slab[] => [
  ...[-2.45, 2.45].map((offset): Slab => ({
    u: [u + offset - 0.16, u + offset + 0.16], w: [-108.75, -108.45], y0: 1.1, h: 17.7, tone: 'stone',
  })),
  ...[4.1, 8, 11.9, 15.8].flatMap((y0): Slab[] => [
    { u: [u - 1.55, u + 1.55], w: [-108.76, -108.45], y0, h: 2.55, tone: 'stone' },
    ...[-0.97, 0, 0.97].map((offset): Slab => ({
      u: [u + offset - 0.35, u + offset + 0.35], w: [-108.82, -108.75], y0: y0 + 0.2, h: 2.15, tone: 'glass',
    })),
  ]),
];

// OSM relation/19167610 projects to u -293.2..-227.3 and w -107.7..-25.7 on this grid.
// Keep its taper as setbacks. Court divisions, height, and details are estimates from visual references.
export const CARMICHAEL: Massing = {
  grid: 60.7,
  baseH: 1.1,
  bayWidth: 2.9,
  volumes: [
    // West End wing, with shorter gabled ends and the two projecting street gables.
    wing([-291.4, -228.4], [-107.7, -91.6], 'u', 5.2),
    { ...wing([-293.2, -285.8], [-107, -96.6], 'w', 3.6), eave: 17, bands: [3.3, 7.1, 11, 14.9] },
    { ...wing([-234.4, -227.3], [-107.2, -96.6], 'w', 3.6), eave: 17, bands: [3.3, 7.1, 11, 14.9] },
    wing([-285.5, -278.1], [-108.5, -98.4], 'w', 4.4),
    wing([-241.7, -234.3], [-108.5, -98.4], 'w', 4.4),
    { u: [-263.1, -257.9], w: [-109.05, -105.1], eave: 17.4, roof: 'flat', chamfer: 0.65, bands: [3.3, 7.1, 11, 14.9, 16.9] },
    dormer([-263.45, -257.55], [-107.8, -101.6], 'w', 18.8),
    ...[-274.5, -268.8, -252.9, -247.1].map((u) => dormer([u - 1.35, u + 1.35], [-106.3, -101.7], 'w', 19.3)),

    // 24th Avenue and east spines. Set the south part of the west spine further in.
    wing([-291.4, -280.5], [-99.2, -73.8], 'w', 4.8),
    wing([-286.8, -274.7], [-70.9, -34.9], 'w', 4.8),
    wing([-240.6, -228.45], [-99.2, -71.9], 'w', 5),
    wing([-241.1, -228.7], [-70.8, -34.9], 'w', 4.8),
    { u: [-289.7, -274.7], w: [-75, -68.8], eave: 21.8, roof: 'flat', roofColor: 'membrane', bands: [...bands, 21.1] },
    { u: [-242.9, -228.45], w: [-75.1, -68.8], eave: 22.1, roof: 'flat', roofColor: 'membrane', bands: [...bands, 21.4] },
    { u: [-291.8, -284.2], w: [-76.1, -70.2], eave: 24.6, roof: 'flat', chamfer: 0.85, roofColor: 'membrane', bands: [...bands, 23.9] },
    { u: [-244.8, -238.2], w: [-70.8, -64.1], eave: 24.3, roof: 'flat', chamfer: 0.8, roofColor: 'membrane', bands: [...bands, 23.6] },
    ...[-88.5, -81.4].map((w) => dormer([-290.8, -285.5], [w - 1.65, w + 1.65], 'u', 19.1)),
    ...[-85.6, -78.7, -57.5, -50.9].map((w) => dormer([-234.2, -229.1], [w - 1.55, w + 1.55], 'u', 19.1)),
    ...[-60.1, -52.7].map((w) => dormer([-286.3, -280.3], [w - 1.55, w + 1.55], 'u', 19.1)),

    // Cross wing closes the two open courts. The north lawn court is wider.
    { u: [-281.1, -239.7], w: [-72.8, -60.2], eave: 16.5, roof: 'gable', ridge: 4.7, ridgeAlong: 'u', smoothRoof: true, bands: [3.3, 7.1, 11, 15.9] },
    ...[-270.5, -261.2, -251.9].map((u) => dormer([u - 1.5, u + 1.5], [-65.1, -60.6], 'w', 16.8)),

    // Plaza wing, with cross gables and a flat-capped corner bay.
    wing([-284.5, -228.7], [-42.7, -28], 'u', 5),
    wing([-284.5, -276.3], [-38.9, -26.7], 'w', 4.6),
    wing([-239.3, -231.7], [-38.5, -27.2], 'w', 4.3),
    { u: [-236.6, -230.6], w: [-32.2, -26], eave: 21.2, roof: 'flat', chamfer: 0.95, roofColor: 'membrane', bands: [...bands, 20.6] },
    ...[-270.1, -261.8, -253.5, -245.2].map((u) => dormer([u - 1.7, u + 1.7], [-41.9, -37.1], 'w', 19.1)),
    ...[-266.7, -250.8].map((u) => dormer([u - 1.65, u + 1.65], [-33.3, -28.65], 'w', 19.1)),
  ],
  stair: { u: -260.7, w: -60.2, axis: 'w', width: 3.8, rise: 0.64, light: true, brickCheeks: true },
  portal: true,
  stairs: [
    { u: -284.15, w: -108.5, axis: 'w', flip: true, width: 2.4, rise: 0.96, light: true, brickCheeks: true },
    { u: -242.9, w: -107.7, axis: 'w', flip: true, width: 3, rise: 0.64, light: true, brickCheeks: true },
    { u: -256.2, w: -28, axis: 'w', width: 3.2, rise: 0.48, light: true, brickCheeks: true },
  ],
  walks: [
    { points: [[-279.6, -80.4], [-268.4, -81.5], [-260.6, -85.2], [-251, -86.3], [-241.2, -85.6]], width: 1.8 },
    { points: [[-273.8, -56.9], [-242, -56.9]], width: 4.9 },
    // The two approaches provide a continuous paved edge, clear of the main road.
    { points: [[-292, -111.3], [-275, -111.3], [-255, -110.9], [-227.8, -110.9]], width: 2.3 },
    { points: [[-286.9, -26.4], [-276.5, -26.4], [-262.4, -25.8], [-250, -25.8], [-230.3, -24.9]], width: 3.3 },
    { points: [[-256.2, -26], [-256.2, -21.3], [-252, -18.25]], width: 3 },
    { points: [[-273.5, -56.8], [-273.5, -45], [-242.4, -45], [-242.4, -56.8]], width: 1.7 },
  ],
  slabs: [
    // Light flat sections along the slate ridges sit above the slopes.
    { u: [-286.8, -263.5], w: [-100.8, -98.5], y0: 23.65, h: 0.37, tone: 'patio' },
    { u: [-257.6, -232.3], w: [-100.8, -98.5], y0: 23.65, h: 0.37, tone: 'patio' },
    { u: [-287, -284.9], w: [-98.6, -75], y0: 23.25, h: 0.38, tone: 'patio' },
    { u: [-281.8, -279.7], w: [-68.8, -36], y0: 23.25, h: 0.38, tone: 'patio' },
    { u: [-235.7, -233.4], w: [-98.6, -75.1], y0: 23.39, h: 0.43, tone: 'patio' },
    { u: [-236, -233.8], w: [-68.8, -36], y0: 23.25, h: 0.38, tone: 'patio' },
    { u: [-279.8, -241.3], w: [-67.6, -65.4], y0: 20.89, h: 0.42, tone: 'patio' },
    { u: [-281.4, -233.6], w: [-36.5, -34.2], y0: 23.39, h: 0.43, tone: 'patio' },
    ...gableTrim(-281.8),
    ...gableTrim(-238),
    // Sills and mullions on the central three-storey oriel.
    ...[5.2, 9.15, 13.1].flatMap((y0): Slab[] => [
      { u: [-262.44, -258.56], w: [-109.24, -109], y0, h: 2.6, tone: 'stone' },
      ...[-1.27, 0, 1.27].map((offset): Slab => ({
        u: [-260.5 + offset - 0.45, -260.5 + offset + 0.45],
        w: [-109.3, -109.23], y0: y0 + 0.27, h: 2.06, tone: 'glass',
      })),
    ]),
    { u: [-285.27, -283.03], w: [-108.69, -108.48], y0: 0.96, h: 2.8, tone: 'stone' },
    { u: [-284.99, -283.31], w: [-108.74, -108.68], y0: 0.96, h: 2.46, tone: 'door' },
    { u: [-244.12, -241.68], w: [-107.91, -107.68], y0: 0.64, h: 2.8, tone: 'stone' },
    { u: [-243.82, -241.98], w: [-107.97, -107.9], y0: 0.64, h: 2.46, tone: 'door' },
    { u: [-257.55, -254.85], w: [-28.04, -27.78], y0: 0.48, h: 2.9, tone: 'stone' },
    { u: [-257.28, -255.12], w: [-27.8, -27.72], y0: 0.48, h: 2.55, tone: 'door' },
  ],
};
