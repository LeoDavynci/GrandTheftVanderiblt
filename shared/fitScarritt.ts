import type { FeatureWindow, Massing, Slab, Volume } from "./buildingSpecs";

const hall = (u: Volume["u"], w: Volume["w"], eave: number, ridge: number, ridgeAlong: "u" | "w"): Volume =>
  ({ u, w, eave, ridge, ridgeAlong, roof: "gable", roofColor: "slate", bands: [], gableTrim: 0.18 });

// Opposite sides of the same wing share bay centers. Keep the end bays clear of returns.
function bays(axis: "u" | "w", faces: [number, number], centers: number[], levels: number[]): FeatureWindow[] {
  return faces.flatMap((face, i) => centers.flatMap(center => levels.map((y): FeatureWindow => ({
    u: axis === "u" ? face : center, w: axis === "w" ? face : center, axis, flip: i === 0,
    y, width: 1.85, height: 2.55, columns: 2, lancets: true, arch: 0.56, trimTone: "limestone",
  }))));
}

export const SCARRITT: Massing = {
  grid: 8.4, baseH: 1.9, baseTone: "stone", closedEaves: true,
  volumes: [
    hall([-124.2, -111.2], [551.4, 585.3], 10.3, 3.2, "w"),
    hall([-122.1, -113.5], [548.9, 551.4], 9.2, 2, "w"),
    hall([-172.2, -136.5], [575.7, 585.5], 10.6, 3.1, "u"),
    hall([-171.2, -136.7], [585.5, 589.5], 12.1, 1.3, "u"),
    hall([-189.7, -176.5], [552.2, 590.8], 14.1, 2.4, "w"),
    hall([-192.8, -189.7], [552.2, 557.2], 8.4, 1.4, "w"),
    hall([-187, -180.2], [590.8, 595.5], 11.7, 1.2, "w"),
    hall([-131, -121.6], [591.9, 629.4], 9.8, 1.8, "w"),
    hall([-129.3, -121.9], [629.4, 636.9], 8.7, 1.6, "w"),
    hall([-121.6, -108.2], [616.1, 629.4], 7.9, 3.2, "u"),
    hall([-110.8, -54.3], [604.5, 615.6], 8.1, 2.2, "u"),
    hall([-114.8, -110.8], [608, 616.1], 6, 1.6, "u"),
    // Both cross-campus sidewalks run under the links, not into solid end walls.
    { u: [-176.5, -172.2], w: [579.7, 584.1], y0: 5.6, eave: 7.8, roof: "flat", bands: [] },
    { u: [-136.5, -130], w: [580.8, 585.5], y0: 5.6, eave: 9.4, roof: "flat", bands: [] },
    { u: [-129, -124.2], w: [585.5, 591.9], y0: 5.6, eave: 8.2, roof: "flat", bands: [] },
    { u: [-130, -124.2], w: [578.6, 585.5], eave: 33.4, roof: "flat", battlement: true, bands: [] },
  ],
  featureWindows: [
    ...bays("w", [575.7, 589.5], [-168.8, -164.8, -160.8, -157.1, -150.7, -146.8, -142.8, -139.3], [2.8, 6.65]),
    ...bays("u", [-124.2, -111.2], [554, 557.6, 561.2, 564.8, 571.2, 574.8], [2.5, 6.4]),
    ...bays("u", [-189.7, -176.5], [555, 559, 563, 567, 571, 575, 579, 583, 587], [2.7, 6.45, 10.15]),
    ...bays("u", [-131, -121.6], [594.5, 598.2, 602, 605.8, 609.6, 613.4], [2.65, 6.4]),
    ...bays("w", [604.5, 615.6], Array.from({ length: 13 }, (_, i) => -107.2 + i * 4.1), [1.95, 5.05]),
    ...bays("u", [-130, -124.2], [580.75, 583.35], [25.9]),
    ...bays("w", [578.6, 585.5], [-128.3, -125.9], [25.9]),
  ],
  slabs: [
    ...[10, 24.7, 31.8].map((y0): Slab => ({ u: [-130.18, -124.02], w: [578.42, 585.68], y0, h: 0.3, tone: "limestone" })),
    ...[-130, -124.2].flatMap(u => [578.6, 585.5].map((w): Slab => ({
      u: [u - 0.36, u + 0.36], w: [w - 0.36, w + 0.36], y0: 0, h: 34, tone: "limestone",
    }))),
  ],
  doors: [
    { u: -153.9, w: 575.7, axis: "w", flip: true, y: 1.93, width: 2.16, height: 3.48, arch: 0.85, pointed: true },
    { u: -124.2, w: 568, flip: true, y: 1.82, width: 2.04, height: 3.4, arch: 0.8, pointed: true },
  ],
  walks: [
    { points: [[-153.9, 573.6], [-153.9, 575.7]], width: 2.3, tone: "sidewalk" },
    { points: [[-133.2, 568], [-124.2, 568]], width: 2.25, tone: "sidewalk" },
  ],
};
