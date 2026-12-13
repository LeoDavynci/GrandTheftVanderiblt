import type { Override } from "./buildingSpecs";
import { MEDICAL_SITES } from "./fitMedicalSites";
import { VILLAGE_SITES } from "./fitVillageSites";
import { exterior, site } from "./siteFit";

const art = site(75, -349, 406);
const bishop = site(83.6, -60, 272);
const curb = site(8, -472, 664);
const kennedy = site(6.3, -520, 359);
const werthan = site(6.5, -473, 284);
const house = site(58.9, -323, 298);
const school = site(6.4, -359, 428);
const stage = site(15.8, -100, -709);

export const CAMPUS_SITES: Record<string, Override> = {
  ...MEDICAL_SITES,
  ...VILLAGE_SITES,
  // Two skew wings and a cylindrical end. Do not roof over the triangular court.
  "relation/10033309": exterior("studio-art", "F3", "concrete_olin_ribbon", 3, {
    ...art.entry("west", [-3, -13], 0.45, [[-3.3, -14.1]], 2.3, 2.7, 1.1),
    volumes: [
      art.polygon([[-25, -11], [-6, -13], [0, -13], [26, -25], [32, -16], [26, -19], [-6.2, -9.7], [-19.5, -7], [-24, 1]], 6),
      art.polygon([[-6.2, -9.7], [26, -19], [32, -16], [34, -8], [29, -4], [15, 0], [7, 2.2], [6, 5.2], [-3, 1.4]], 15.9, { parapet: true }),
      art.polygon([[-25, 4], [-22, -6.3], [27, 14], [29, 18], [26, 25]], 15.2, { parapet: true }),
      art.polygon(Array.from({ length: 24 }, (_, i) => [-27.2 + 7 * Math.cos(i * Math.PI / 12), -5.1 + 7 * Math.sin(i * Math.PI / 12)]), 17.6, { roofColor: "membrane" }),
      ...[0, 6, 12, 18].map(a => art.flat(a, a + 1.8, -13 - a * 0.29, -8 - a * 0.29, 16.8, { y0: 15.9, solidWall: "libraryDarkGlass" })),
    ],
  }),
  "way/544597161": exterior("bishop-johnson", "F3", "brick_wilson_windows", 2, {
    ...bishop.entry("north", [1.5, 0], 1.43, [[25.2, 4.9], [8, 0]], 1.8, 2.55, 1.6),
    volumes: [
      bishop.roof(-15, 1.5, -23, -9, 6.7, 2.7),
      bishop.flat(-5, 1.5, -9, 11, 6.1),
      bishop.flat(-5, 15, 11, 23, 6.7, { parapet: true }),
      bishop.roof(-5, -2, 12, 18, 16.3, 1.3),
      bishop.plant(12, 15, 11, 14, 6.7, 8.6),
    ],
  }),
  "way/544597169": exterior("curb-center", "F2", "brick_peabody", 3, {
    ...curb.entry("east", [4, 21], 0.65, [[3.8, 33.9]], 2.3, 2.8, 2.4),
    volumes: [
      curb.roof(-45, 26, -23, -1, 11.7, 3.6),
      curb.roof(-46, -23, -1, 23, 15, 3.4),
      curb.roof(-23, -1, -1, 3, 13, 1.6, "gable"),
      curb.roof(-23, -19, 3, 14, 14.9, 1.5, "gable"),
      curb.roof(-15, -8, 3, 6, 10.1, 1.3),
      curb.roof(-1, 26, -1, 16, 10, 3.4, "gable"),
      curb.roof(-1, 17, 16, 21, 10.5, 1.9, "gable"),
      curb.roof(26, 44, -23, -5, 10.1, 3.2, "gable"),
      curb.roof(26, 44, 2, 19, 10.5, 3.2),
      curb.flat(26, 44, -5, 2, 9.8), curb.flat(44, 50, 7, 13, 5.1),
    ],
  }),
  "way/544597179": exterior("kennedy-center", "F2", "concrete_mrb", 4, {
    ...kennedy.entry("east", [0, 15], 4.04, [[0.2, 21.8]], 2.4, 2.65, 2),
    volumes: [
      kennedy.flat(-36, 37, -16, -11, 4.1, { floors: 1 }),
      kennedy.flat(-36, -25, -11, 1, 4), kennedy.flat(26, 37, -11, 0, 4.1),
      kennedy.flat(-25, 26, -11, 11, 15.9, { parapet: true }),
      kennedy.flat(-21, 23, 11, 15, 15.9, { groundFacade: "glass_owen" }),
      kennedy.plant(-4, 11, -1, 8, 15.9, 19.7), kennedy.plant(16, 24, 1, 6, 15.9, 18.8),
      kennedy.plant(-25, -16, 2, 6, 15.9, 18.8),
    ],
  }),
  "way/544597155": exterior("werthan", "F2", "concrete_olin_ribbon", 11, {
    ...werthan.entry("east", [0, 14], 6.84, [[0, 18]], 2.8, 2.9, 2),
    volumes: [
      werthan.flat(-27, 30, -15, 4, 47.8, { floors: 11, parapet: true }),
      werthan.flat(-28, 31, 4, 9, 42.6, { floors: 10 }),
      werthan.flat(-33, 33, 9, 14, 37.2, { floors: 9, groundFacade: "glass_owen" }),
      werthan.flat(-33, -28, 1, 9, 31.7), werthan.flat(31, 33, 1, 9, 37.2),
      werthan.plant(-27, -24, -5, 4, 47.8, 50), werthan.plant(23, 29, -15, -10, 47.8, 49.6),
      werthan.plant(13, 22, -1, 2, 47.8, 49.5),
    ],
  }),
  // Historical OSM snapshot. The house was removed for Central Neighborhood in 2025.
  "way/544597260": exterior("community-partnership", "F7", "var_house_brick", 2, {
    ...house.entry("west", [0, -11], 0.09, [[0, -19.4]], 1.24, 2.4, 1.35),
    volumes: [
      house.roof(-7, 7, -8, 5, 8.4, 2.8, "gable"), house.flat(-7, 0, 5, 12, 8.1),
      house.roof(-2, 3, -11, -8, 12.4, 1.25), house.roof(3, 7, -11, -8, 8.1, 1.2),
      house.roof(7, 9, -5, 2, 7.3, 1.1),
    ],
  }),
  "way/544413715": exterior("university-school", "F2", "brick_peabody", 4, {
    ...school.entry("south", [-37, 3], 6.06, [[-57.1, -0.2], [-43, 3]], 3, 3, 2.8),
    volumes: [
      school.flat(-37, -15, 0, 21, 20.5, { parapet: true }), school.flat(-15, 9, 1, 21, 19.8),
      school.flat(-34, -15, -17, 0, 20.5), school.flat(-31, -17, -26, -17, 17.5),
      school.flat(-30, 2, -59, -26, 16.1, { parapet: true }),
      school.flat(-52, -40, -75, -34, 19.2), school.roof(-52, -30, -34, -25, 16.6, 2.7, "gable"),
      school.flat(2, 8, -63, -56, 16.1), school.flat(8, 35, -67, -50, 16.1), school.flat(35, 53, -67, -53, 16.1),
      school.roof(-32, -19, 21, 51, 20.4, 2.2, "gable"),
      school.roof(-54, -14, 51, 72, 19.6, 2.9),
      school.flat(-54, -32, 48, 51, 17), school.plant(-27, -24, 15, 21, 20.5, 23.1),
    ],
  }),
  "way/469868216": exterior("amphitheatre", "F8", "concrete_olin", 1, {
    ...stage.entry("east", [2, 1], 0.35, [[10.8, 17.5], [2, 7]], 1.35, 2.34, 0),
    volumes: [
      stage.flat(-4, 4, -4, 1, 5.2),
      stage.polygon([[-6, -7], [5, -4], [7, 5], [3, 7], [-6, -1]], 7.1,
        { y0: 5.2, slopeU: -0.55, solidWall: "white", roofColor: "membrane" }),
    ],
    slabs: [stage.point([3, 5]), stage.point([5, 3])].map(([u, w]) => ({
      u: [u - 0.14, u + 0.14], w: [w - 0.14, w + 0.14], tone: "towerConcrete", y0: 0, h: 5.2,
    })),
  }),
};
