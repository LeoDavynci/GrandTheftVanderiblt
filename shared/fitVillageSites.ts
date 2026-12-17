import { northTower, southTower, westBank } from "./villageApartments";
import type { Override } from "./buildingSpecs";
import { exterior, site } from "./siteFit";
import { townhouses } from "./villageTownhouses";

const staff = site(60.3, -405, -104);

export const VILLAGE_SITES: Record<string, Override> = {
  "way/234871499": southTower,
  "way/234871500": northTower,
  "way/730806661": westBank,
  ...townhouses,
  // This is the narrow projecting return at Zeppos, not a detached house.
  "way/1389195623": exterior("staff-apartment", "F10", "brick_rothschild", 5, {
    ...staff.entry("north", [1.8, 0], 0.32, [[8.4, -0.3]], 1.35, 2.65, 0),
    volumes: [{ ...staff.roof(-1.6, 1.8, -4.3, 4.3, 22.2, 2.1, "gable"), floors: 5, brickDiaper: true }],
    featureWindows: [4.3, 8.5, 12.7, 16.9].flatMap(y => [-2.4, 0, 2.4].map(offset => ({
      u: -403.2, w: -104 + offset, y, width: 1.24, height: 2.18, columns: 2, profile: "sash" as const,
    }))),
  }),
};
