import type { Override } from "./buildingSpecs";
import { exterior, site } from "./siteFit";

// Keep the four offsets and bearings independent: the end units step back
// from the center rows, and each foundation follows a different court.
const west = site(5.6, -971, 513);
const south = site(7.4, -980, 559);
const east = site(6.1, -954, 583);
const north = site(6.4, -918, 551);
const stapleton = site(58.8, -353, 260);
const staff = site(60.3, -405, -104);

export const VILLAGE_SITES: Record<string, Override> = {
  "way/544597184": exterior("townhomes-west", "F7", "var_house_brick", 2, {
    ...west.entry("east", [0, 9.4], 1.53, [[0, 11.9]], 1.18, 2.35, 1.05),
    volumes: [
      west.roof(-21.5, -10.9, -9.8, 2.1, 8.1, 1.6),
      west.roof(-10.9, 11.2, -2.7, 9.4, 8.2, 1.6),
      west.roof(11.2, 22.4, -4.5, 6.9, 8.5, 1.4),
      west.roof(-4.5, 4.5, 5, 9.4, 8.2, 1.1, "gable"),
    ],
  }),
  "way/544597185": exterior("townhomes-south", "F7", "var_house_brick", 2, {
    ...south.entry("north", [3.8, -5], 0.5, [[4.8, -5]], 1.18, 2.35, 0.78),
    volumes: [
      south.roof(-7.3, 3.8, -11.1, -0.7, 6.9, 1.65),
      south.roof(-5.5, 6.4, -0.7, 11.5, 7.7, 1.55),
    ],
  }),
  "way/544597188": exterior("townhomes-east", "F7", "var_house_brick", 2, {
    ...east.entry("west", [0, -7.8], 0.17, [[0, -11]], 1.18, 2.35, 1),
    volumes: [
      east.roof(-27.6, -6.6, -6.1, 3.6, 8, 1.5),
      east.roof(-6.6, 15, -7.8, 3.6, 7.7, 1.8),
      east.roof(15, 27.3, -3.8, 7.6, 8.8, 1.45),
      east.roof(0, 9, -7.8, -1, 7.7, 1.1, "gable"),
    ],
  }),
  "way/544597190": exterior("townhomes-north", "F7", "var_house_brick", 2, {
    ...north.entry("south", [-8.2, 0], 1.26, [[-10.1, 0]], 1.18, 2.35, 1.05),
    volumes: [
      north.roof(-8.2, -2, -4.5, 7.9, 7.5, 1.9),
      north.roof(-2, 3.6, -6.6, 4.5, 7.7, 1.4),
      north.roof(3.6, 8.7, -8.2, 2.5, 7.5, 1.4),
    ],
  }),
  // Historic Branscomb outline, not the construction visible in the 2026 aerial.
  "way/1052134886": exterior("stapleton", "F3", "brick_wilson_windows", 3, {
    ...stapleton.entry("east", [0, 10], 1.37, [[0, 18]], 2.15, 2.55, 1.8),
    volumes: [
      stapleton.flat(-36.4, 35.4, -3.9, 10, 10.1, { floors: 3, parapet: true }),
      stapleton.flat(-33, -24, -12.8, -3.9, 4.1, { floors: 1 }),
      stapleton.flat(-23, -9.4, 10, 13.4, 13.3, { floors: 4 }),
      stapleton.flat(8.4, 21.7, 10, 13.4, 13.3, { floors: 4 }),
    ],
  }),
  // This is the narrow projecting return at Zeppos, not a detached house.
  "way/1389195623": exterior("staff-apartment", "F10", "brick_rothschild", 5, {
    ...staff.entry("north", [1.8, 0], 0.32, [[8.4, -0.3]], 1.35, 2.65, 0),
    volumes: [{ ...staff.roof(-1.6, 1.8, -4.3, 4.3, 22.2, 2.1, "gable"), floors: 5, brickDiaper: true }],
    featureWindows: [4.3, 8.5, 12.7, 16.9].flatMap(y => [-2.4, 0, 2.4].map(offset => ({
      u: -403.2, w: -104 + offset, y, width: 1.24, height: 2.18, columns: 2, profile: "sash" as const,
    }))),
  }),
};
