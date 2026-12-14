import type { Massing, Slab, Volume } from "./buildingSpecs";

// The OSM record includes the research floors over the auditorium. The 59.3 m
// footprint height is not the roof of either the plaza wing or the plant.
const plant = (u: Volume["u"], w: Volume["w"], y0: number, eave: number): Volume => ({
  u, w, y0, eave, roof: "flat", roofColor: "membrane", solidWall: "towerConcrete",
});

export const LANGFORD: Massing = {
  grid: 6, bayWidth: 3.55, baseH: 0.52,
  volumes: [
    { u: [-604.5, -576.4], w: [69, 126.5], roof: "flat", eave: 54.1, floors: 13,
      roofColor: "membrane", groundFacade: "glass_owen", parapet: true },
    { u: [-604.5, -579.7], w: [61.6, 69], roof: "flat", eave: 54.1, floors: 13, roofColor: "membrane" },
    { u: [-617, -604.5], w: [67.9, 126.5], roof: "flat", eave: 65.1, floors: 15, roofColor: "membrane" },
    { u: [-625.2, -617], w: [85.2, 126.5], roof: "flat", eave: 9.5, floors: 2 },
    { u: [-633.1, -617], w: [73.3, 85.2], roof: "flat", eave: 9.5, floors: 2 },
    { u: [-631.6, -626], w: [67.2, 73.3], roof: "flat", eave: 4.9, floors: 1 },
    plant([-625.2, -617], [94, 115], 9.5, 73.6),
    plant([-617, -610], [94, 115], 65.1, 73.6),
    plant([-602, -592], [75, 83], 54.1, 61.8),
    plant([-602, -592], [109, 115], 54.1, 60),
    plant([-602, -592], [83, 109], 54.1, 58.9),
  ],
  doors: [{ u: -576.4, w: 104, width: 3.65, height: 3.27, y: 0.43, glazed: true, storefront: true }],
  slabs: [
    { u: [-576.5, -573.3], w: [96, 112], y0: 4, h: 0.34, tone: "limestone" },
    ...[96.4, 111.2].map((w): Slab => ({ u: [-574.1, -573.7], w: [w, w + 0.4], y0: 0, h: 4, tone: "towerConcrete" })),
    // Five pairs of fan openings inside the recessed mechanical well.
    ...[85.5, 90.7, 95.9, 101.1, 106.3].flatMap(w => [-599.5, -594.5].flatMap((u): Slab[] => [
      { u: [u - 2, u + 2], w: [w - 2, w + 2], y0: 58.9, h: 0.5, tone: "slate" },
      { u: [u - 1.34, u + 1.34], w: [w - 1.34, w + 1.34], y0: 59.4, h: 0.09, turn: 45, tone: "iron" },
    ])),
  ],
  pavements: [{ points: [[-576.4, 69], [-576.4, 126.5], [-571.5, 126.5], [-571, 69]], tone: "flagstone" }],
};
