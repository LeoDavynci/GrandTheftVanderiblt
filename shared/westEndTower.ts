import type { FittedDoor, Volume } from "./buildingSpecs";

// All elevations are relative to the Zeppos building datum.
export const WEST_END_TOWER = {
  center: [-401.065, -87.30] as const,
  shaft: { u: [-410.0, -392.13], w: [-97.0, -77.60], chamfer: 2.9 } satisfies Pick<Volume, "u" | "w" | "chamfer">,
  chamber: 82.0,
  deck: 91.38,
  rim: 93.02,
  peak: 94.46,
  apothem: 6.53,
  groundDoor: { u: -392.13, w: -87.25, y: 1.66 },
  elevator: { u: -404.55, w: -90.82, axis: "u", width: 1.40, height: 2.53, iron: true },
  lowerHatch: { u: -397.56, w: -90.96, axis: "w", width: 1.18, height: 2.48, iron: true },
  upperHatch: { u: -397.56, w: -90.96, axis: "w", width: 1.18, height: 2.14, iron: true },
} as const;

const t = WEST_END_TOWER;

// Three brick tiers step inward from the shaft to the limestone crown.
export const WEST_END_TOWER_SHOULDERS = [
  { u: [-409.605, -392.525], w: [-96.34, -78.26], chamfer: 3.45,
    y0: 62, eave: 70.5, bands: [62, 70.34], roof: "flat", roofColor: "slate" },
  { u: [-409.195, -392.935], w: [-95.66, -78.94], chamfer: 3.94,
    y0: 70.5, eave: 74.65, bands: [72.95, 74.49], roof: "flat", roofColor: "slate" },
  { u: [-408.775, -393.355], w: [-94.98, -79.62], chamfer: 4.43,
    y0: 74.65, eave: t.chamber, bands: [81.78], roof: "flat", roofColor: "slate" },
] satisfies Volume[];

export const WEST_END_TOWER_ACCESS: FittedDoor[] = [
  { ...t.groundDoor, width: 2.12, height: 3.05, arch: 0.66, pointed: true, glazed: true, hood: true,
    travel: { u: t.elevator.u + 0.96, w: t.elevator.w, y: t.chamber, turn: 0, prompt: "Ride elevator to the bell chamber" } },
  { ...t.elevator, y: t.chamber,
    travel: { u: t.groundDoor.u + 1.08, w: t.groundDoor.w, y: t.groundDoor.y - 0.05, turn: 0, prompt: "Ride elevator to the ground" } },
  { ...t.lowerHatch, y: t.chamber,
    travel: { u: t.upperHatch.u, w: t.upperHatch.w + 0.95, y: t.deck, turn: 90, prompt: "Climb to the roof balcony" } },
  { ...t.upperHatch, y: t.deck,
    travel: { u: t.lowerHatch.u, w: t.lowerHatch.w + 0.95, y: t.chamber, turn: 90, prompt: "Descend to the bell chamber" } },
];
