// Pure checks on the lidar report written by tools/python/lidar.py. Errors fail the run, warnings flag gaps.
export interface LidarReport {
  gridCells: number; dsmValidFrac: number; coreValidFrac: number; dtmNodataFrac: number; originElevation: number;
  dsmMinusDtmMedian: number; dsmMinusDtmMax: number;
  treeCount: number; treeHeightMin: number; treeHeightMedian: number; treeHeightMax: number;
  buildingCount: number; buildingsWithHeight: number; maxBuildingHeight: number;
}
export interface Finding { level: "error" | "warn"; message: string }

// Limits for Nashville. Ground is about 120 to 210 m above sea level, and no tree or building here tops 150 m.
export const LIMITS = { originElevation: [100, 250], treeHeight: [3, 60], maxBuildingHeight: 150, minTrees: 1000, coreCoverageWarn: 0.95, heightCoverageWarn: 0.9 } as const;

export function checkLidar(r: LidarReport): Finding[] {
  const f: Finding[] = [];
  const err = (message: string) => f.push({ level: "error", message });
  const warn = (message: string) => f.push({ level: "warn", message });
  const [e0, e1] = LIMITS.originElevation;
  if (r.originElevation < e0 || r.originElevation > e1) err(`origin elevation ${r.originElevation} m is outside ${e0} to ${e1} m (wrong vertical units?)`);
  if (r.dtmNodataFrac > 0) err(`DTM has ${(r.dtmNodataFrac * 100).toFixed(1)}% nodata, the ground model must be complete`);
  if (r.dsmMinusDtmMedian < 0) err(`median DSM minus DTM is ${r.dsmMinusDtmMedian} m, surface should not sit below ground (unit mismatch?)`);
  if (r.treeCount < LIMITS.minTrees) err(`only ${r.treeCount} trees detected, expected at least ${LIMITS.minTrees}`);
  const [t0, t1] = LIMITS.treeHeight;
  if (r.treeHeightMin < t0 || r.treeHeightMax > t1) err(`tree heights ${r.treeHeightMin} to ${r.treeHeightMax} m are outside ${t0} to ${t1} m`);
  if (r.maxBuildingHeight > LIMITS.maxBuildingHeight) err(`tallest building height ${r.maxBuildingHeight} m exceeds ${LIMITS.maxBuildingHeight} m`);
  if (r.coreValidFrac < LIMITS.coreCoverageWarn) warn(`lidar surface covers only ${(r.coreValidFrac * 100).toFixed(0)}% of the 1 km core around the origin, a point cloud tile is probably missing`);
  const withH = r.buildingCount ? r.buildingsWithHeight / r.buildingCount : 1;
  if (withH < LIMITS.heightCoverageWarn) warn(`${r.buildingCount - r.buildingsWithHeight} of ${r.buildingCount} buildings have no lidar height (${(withH * 100).toFixed(0)}% covered)`);
  return f;
}
