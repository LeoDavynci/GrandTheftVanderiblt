import { describe, expect, it } from "vitest";
import { checkLidar, type LidarReport } from "../../tools/validate/lidarChecks";

const good: LidarReport = {
  gridCells: 3_200_000, dsmValidFrac: 0.99, coreValidFrac: 1, dtmNodataFrac: 0, originElevation: 166.9, dsmMinusDtmMedian: 6.7, dsmMinusDtmMax: 90,
  treeCount: 6000, treeHeightMin: 3, treeHeightMedian: 14, treeHeightMax: 42, buildingCount: 488, buildingsWithHeight: 480, maxBuildingHeight: 89,
};
const levels = (r: Partial<LidarReport>) => checkLidar({ ...good, ...r }).map((x) => x.level);

describe("lidar checks", () => {
  it("a good report has no findings", () => expect(checkLidar(good)).toEqual([]));
  it("catches the feet-versus-meters bug as errors", () => {
    // Real symptom: surface and vegetation in feet, ground in meters, so heights come out around 400.
    const bad = checkLidar({ ...good, treeHeightMin: 219, treeHeightMax: 531, maxBuildingHeight: 636, originElevation: 547 });
    expect(bad.filter((x) => x.level === "error").length).toBeGreaterThanOrEqual(3);
  });
  it("flags a missing point cloud tile as a warning, not an error", () => {
    expect(levels({ coreValidFrac: 0.7, buildingsWithHeight: 283 })).toEqual(["warn", "warn"]);
  });
  it("fails on an incomplete ground model or too few trees", () => {
    expect(levels({ dtmNodataFrac: 0.2 })).toEqual(["error"]);
    expect(levels({ treeCount: 10 })).toEqual(["error"]);
  });
});
