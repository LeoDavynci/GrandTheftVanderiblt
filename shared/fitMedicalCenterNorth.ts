// Medical Center North (relation/10973063), photo-fit from Google Earth 3D 10/2025, Street View 2013 to 2025, a 2018 quad
// photo and 0.5 m lidar. One part file per area of the complex. No floor plans.
import type { Massing } from "./buildingSpecs";
import { CHAPMAN_QUAD } from "./medicalCenterNorthChapman";
import { EAST_WINGS } from "./medicalCenterNorthEast";
import { MCN_GRID, type Part } from "./medicalCenterNorthKit";
import { CORE_WINGS } from "./medicalCenterNorthQuad";
import { ROUND_WING } from "./medicalCenterNorthRound";
import { SITE } from "./medicalCenterNorthSite";
import { SOUTH_WINGS } from "./medicalCenterNorthSouth";

const PARTS: Part[] = [ROUND_WING, SOUTH_WINGS, CORE_WINGS, CHAPMAN_QUAD, EAST_WINGS, SITE];

export const MEDICAL_CENTER_NORTH: Massing = {
  grid: MCN_GRID, medicalDrive: "plaza",
  baseH: 0, // brick to grade, no grey stone plinth
  volumes: PARTS.flatMap((p) => p.volumes),
  slabs: PARTS.flatMap((p) => p.slabs ?? []),
  canted: PARTS.flatMap((p) => p.canted ?? []),
  featureWindows: PARTS.flatMap((p) => p.featureWindows ?? []),
  doors: PARTS.flatMap((p) => p.doors ?? []),
  signs: PARTS.flatMap((p) => p.signs ?? []),
  walks: PARTS.flatMap((p) => p.walks ?? []),
  pavements: PARTS.flatMap((p) => p.pavements ?? []),
  shrubs: PARTS.flatMap((p) => p.shrubs ?? []),
};

/** Entrance canopies and porches that stand outside the walls, [u0, u1, w0, w1] in the massing grid: tree crowns keep off them. */
export const MEDICAL_CENTER_NORTH_CANOPIES: readonly (readonly [number, number, number, number])[] = [
  [-506, -501.6, 111.5, 141.5], // hospital entrance
  [-541, -515, 136.8, 142.4], // main doors
  [-537.6, -535.5, 204, 232], // walk canopy by the low block
  [-495.1, -488.5, 76.4, 78.9], // Round Wing door
];

