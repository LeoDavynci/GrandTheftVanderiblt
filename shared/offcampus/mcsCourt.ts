// MCS-001. The retaining wall, paving and terrain cut share one boundary.
export const courtEdge: [number, number][] = [
  [-400.26, 31.2],
  [-400.34, 33.3],
  [-400.33, 35.4],
  [-400.14, 37.6],
  [-399.86, 39.35],
  [-399.42, 41.2],
  [-399.03, 43.1],
  [-398.86, 45.2],
  [-398.9, 47.2],
  [-398.82, 49.25],
  [-398.58, 51.42],
  [-397.88, 53.9],
];

// Cut convex strips along the curved wall. The two returns follow ZTA's stepped footprint.
export const courtCut = {
  grid: 59.5,
  depth: 1,
  parts: [
    ...courtEdge.slice(1).map(([u, w], i) => {
      const [a, b] = courtEdge[i]!;
      return [
        [a, b],
        [u, w],
        [-396.8, w],
        [-396.8, b],
      ] as [number, number][];
    }),
    [
      [-396.8, 31.2],
      [-392, 31.2],
      [-392, 39.1],
      [-396.8, 39.1],
    ],
    [
      [-396.8, 46.6],
      [-396.1, 46.6],
      [-396.1, 53.9],
      [-396.8, 53.9],
    ],
  ] as [number, number][][],
};
