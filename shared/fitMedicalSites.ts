import type { Override } from "./buildingSpecs";
import { exterior, site } from "./siteFit";

const rehab = site(3.2, -1089, 106);
const psych = site(6.8, -1083, 18);
const arts = site(6.6, -613, 286);
const white = { roofColor: "membrane", parapet: true } as const;

export const MEDICAL_SITES: Record<string, Override> = {
  // Leave the garden between the rounded west wing and the diagonal east wing open.
  "way/544658950": exterior("stallworth", "F6", "concrete_mrb", 3, {
    ...rehab.entry("west", [2, -37], 0.95, [[3.3, -57.5], [2, -42]], 2.6, 2.85, 2.4),
    volumes: [
      rehab.polygon([[-33, -55], [-39, 35], [-36, 47], [-32, 47], [-32, 52], [-13, 54],
        [-13, -38], [-19, -38], [-19, -54]], 14.1, white),
      rehab.polygon([[-13, -38], [-9, -38], [-1, -37], [8, -37], [31, -35], [37, -35], [38, -26],
        [37, -15], [35, -7], [15, -10], [14, -17], [-9, -17], [-9, -9], [-13, -9]], 9.8, { ...white, floors: 2 }),
      rehab.polygon([[-19, -54], [-13, -54], [-9, -46], [-2, -45], [-2, -38], [-19, -38]], 5.8, { ...white, floors: 1 }),
      rehab.polygon([[-13, 30], [2, 28], [5, 48], [-2, 52], [-13, 51]], 9.8, white),
      rehab.polygon([[2, 28], [15, 22], [9, 2], [14, -1], [21, 20], [29, 44], [5, 48]], 9.8, white),
      rehab.polygon([[9, 2], [7, -17], [14, -17], [15, -10], [14, -1]], 6.2, { ...white, floors: 1 }),
      rehab.plant(-33, -28, -36, -28, 14.1, 18.7), rehab.plant(-32, -29, -49, -39, 14.1, 18.9),
      rehab.plant(-24, -20, -53, -41, 14.1, 18.9),
    ],
  }),
  "way/544658951": exterior("psychiatric-hospital", "F6", "brick_wilson_windows", 4, {
    ...psych.entry("north", [25, 1], 0.16, [[45.8, 1]], 2.2, 2.75, 2.7),
    volumes: [
      psych.flat(-11, 5, -56, 56, 15.2, { roofColor: "slate", floors: 4 }),
      psych.flat(-9, -1, 56, 61, 15.7, { roofColor: "slate" }),
      psych.flat(-6, 5, -60, -56, 15.2, { roofColor: "slate" }),
      psych.polygon([[5, -44], [12, -38], [31, -38], [31, -27], [28, -20], [25, -20],
        [25, 10], [31, 17], [31, 28], [29, 31], [23, 47], [5, 47]], 15.3, { roofColor: "slate" }),
      psych.polygon([[-11, -36], [-18, -28], [-31, -28], [-31, -18], [-27, -11],
        [-19, -11], [-19, -6], [-11, -6]], 15.2, { roofColor: "slate" }),
      psych.polygon([[-11, 2], [-27, 2], [-27, 8], [-31, 8], [-31, 19], [-17, 19], [-11, 24]], 15.2, { roofColor: "slate" }),
      psych.plant(5, 23, -30, -27, 15.3, 17.6),
    ],
  }),
  "way/370611108": exterior("medical-arts", "F6", "var_mid_buff", 6, {
    ...arts.entry("east", [0, 9], 0.17, [[0, 11.9]], 2.25, 2.9, 1.8),
    bayWidth: 3.05,
    volumes: [
      arts.flat(-30.5, 30, -9.5, 9, 23.5, { floors: 6, parapet: true, groundFacade: "stone_owen" }),
      arts.plant(-4, 9, -8, 7, 23.5, 28.7), arts.plant(-11, -5, 0, 7, 23.5, 29.8),
      arts.plant(-9, -4, -8, -1, 23.5, 28.7),
    ],
  }),
};
