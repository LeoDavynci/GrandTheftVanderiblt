import type { Override } from "./buildingSpecs";
import { exterior, site } from "./siteFit";

const garage = site(59.1, 351, -52);
const power = site(60.5, -208, 198);
const maintenance = site(7, -547, 608);
const village = site(7.1, -938, 358);
const marriott = site(59.4, -660, -18);
const loews = site(58.8, 190, -199);
const holiday = site(58.7, -827, -68);
const grille = site(4.3, -1059, 250);

export const COMMERCIAL_SITES: Record<string, Override> = {
  "way/402074282": exterior("terrace-garage", "F6", "var_garage", 7, {
    ...garage.entry("east", [0, 19], 1.68, [[0.1, 26.7]], 2.2, 2.65, 1.6),
    volumes: [
      garage.flat(-46, 44, -19, 19, 22.7, { floors: 7, parapet: true }),
      garage.plant(-45, -39, -18, -13, 22.7, 26.3),
      garage.plant(38, 44, -19, -14, 22.7, 26.3),
      garage.plant(-6, 6, 15, 18, 22.7, 32.7),
    ],
  }),
  "way/544662573": exterior("power-house", "F3", "brick_wilson_windows", 3, {
    ...power.entry("north", [26, -11], 0.83, [[32.7, -12]], 1.65, 2.7, 1.3),
    volumes: [
      power.flat(-25, -9, -24, 8, 19.6),
      power.flat(-9, 17, -24, -2, 22.1),
      power.flat(17, 26, -18, -4, 16),
      power.flat(-17, -6, 8, 23, 19),
      power.flat(-6, 24, 5, 23, 12.1),
      power.flat(-5, 24, 23, 27, 10.3),
      power.plant(-24, -19, -20, -17, 19.6, 23.2),
      power.plant(-23, -19, -14, -3, 19.6, 23.2),
    ],
  }),
  "way/544597167": exterior("peabody-maintenance", "F3", "brick_benson_plain", 1, {
    ...maintenance.entry("north", [-16, 1], 1.08, [[-9, 1]], 1.25, 2.4, 1.1),
    volumes: [
      maintenance.flat(-28, -16, -28, 0, 5.6),
      maintenance.flat(-32, -16, 0, 18, 5.5),
      maintenance.flat(-29, -18, 18, 28, 5.3),
      maintenance.flat(-18, 3, 19, 26, 4.9),
      maintenance.flat(-16, 0, -28, -17, 7.8),
      maintenance.flat(0, 31, -26, -13, 7.9),
      maintenance.plant(-13, -4, -22, -17, 7.8, 16.9),
      maintenance.plant(3, 23, -22, -15, 7.9, 16.3),
    ],
  }),
  "way/234871502": exterior("village-commercial", "F9", "var_shop_cream", 4, {
    ...village.entry("west", [0, -16], 2.13, [[-0.2, -23.9]], 2.5, 3.23, 2.1),
    volumes: [
      village.flat(-47, 56, -16, 19, 15.2, { groundFacade: "var_storefront", parapet: true }),
      village.polygon([[-30, -16], [-30, -20], [-47, -20], [-52, -18], [-55, -15], [-56, -10], [-55, -7], [-52, -4], [-47, -2], [-47, -16]], 13.4, { groundFacade: "var_storefront" }),
      village.plant(-32, -24, -12, 2, 15.2, 15.9),
      village.plant(-24, -1, -12, -9, 15.2, 15.9),
    ],
  }),
  "way/544397720": exterior("marriott", "F9", "var_mid_buff", 10, {
    ...marriott.entry("east", [0, 25], 0.56, [[-0.4, 27.4]], 2.8, 3.15, 1.8),
    volumes: [
      marriott.polygon([[-24, 14], [-16, 14], [-19, 22], [-6, 25], [7, 25], [19, 25], [26, 22], [26, 14], [39, 14], [38, -23], [24, -25], [24, -15], [-2, -15], [-2, -27], [-15, -27], [-15, -16], [-28, -13], [-28, 9], [-24, 9]], 7.8, { groundFacade: "var_storefront" }),
      marriott.flat(-28, 38, -14, 14, 36, { y0: 7.8, floors: 8, parapet: true }),
      marriott.polygon([[-28, -8], [-34, -9], [-38, -5], [-39, 0], [-37, 6], [-34, 9], [-28, 9]], 16.7, { facade: "glass_owen" }),
      marriott.plant(-17, -1, -14, -11, 36, 41.4),
      marriott.plant(-21, -11, -4, 6, 36, 40.6),
      marriott.plant(-14, -1, -11, -6, 36, 40.8),
    ],
  }),
  "way/544658976": exterior("loews-plaza", "F9", "var_office_grey", 12, {
    ...loews.entry("south", [-17, 12], 4.94, [[-34.1, 8.7], [-24, 12]], 2.65, 3.15, 2.5),
    volumes: [
      loews.flat(-52, -10, -44, -2, 45.2, { parapet: true }),
      loews.flat(-10, 52, -18, 2, 44.9, { parapet: true }),
      loews.polygon([[-17, 2], [52, 2], [52, 34], [49, 37], [32, 38], [-9, 38], [-15, 33], [-17, 28]], 14.5, { groundFacade: "var_storefront" }),
      loews.flat(-12, 8, 6, 29, 44.8, { y0: 14.5, floors: 9 }),
      loews.plant(-37, -10, -30, -10, 45.2, 56.2),
      loews.plant(-37, -11, -37, -31, 45.2, 53.4),
      loews.plant(-9, 19, -18, 2, 44.9, 50),
    ],
  }),
  "way/765336722": exterior("holiday-inn", "F9", "var_mid_buff", 10, {
    ...holiday.entry("west", [0, -16], 0.42, [[0, -21]], 2.75, 3, 2.4),
    volumes: [
      holiday.flat(-30, 25, -16, 11, 4.8, { groundFacade: "var_storefront" }),
      holiday.flat(-12, 0, -27, -16, 6.4),
      holiday.flat(-12, 25, 11, 23, 4.7),
      holiday.flat(-30, 25, -11, 11, 36.6, { y0: 4.8, floors: 9, parapet: true }),
      holiday.flat(25, 30, -9, 13, 37.7, { parapet: true }),
      holiday.plant(-20, -9, -4, 4, 36.6, 41.4),
      holiday.plant(-25, -10, 7, 11, 36.6, 38.4),
      holiday.plant(25, 30, -4, 4, 37.7, 41.1),
    ],
  }),
  "way/544658929": exterior("sportsmans-grille", "F3", "var_shop_charcoal", 2, {
    ...grille.entry("north", [6, -6], 1.0, [[12.3, -6]], 1.8, 2.6, 1.5),
    volumes: [
      grille.polygon([[-7, -16], [1, -16], [1, -13], [6, -13], [6, 12], [3, 15], [-6, 15], [-8, 12], [-8, -3]], 9.9, { roofColor: "membrane", parapet: true, groundFacade: "var_storefront" }),
      grille.flat(6, 8, 1, 11, 4.5),
    ],
  }),
};
