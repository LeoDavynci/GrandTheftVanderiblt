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
  grid: MCN_GRID,
  baseH: 0, // brick to grade, no grey stone plinth
  volumes: PARTS.flatMap((p) => p.volumes),
  slabs: PARTS.flatMap((p) => p.slabs ?? []),
  featureWindows: PARTS.flatMap((p) => p.featureWindows ?? []),
  doors: PARTS.flatMap((p) => p.doors ?? []),
  signs: PARTS.flatMap((p) => p.signs ?? []),
  walks: PARTS.flatMap((p) => p.walks ?? []),
  pavements: PARTS.flatMap((p) => p.pavements ?? []),
  shrubs: PARTS.flatMap((p) => p.shrubs ?? []),
};
