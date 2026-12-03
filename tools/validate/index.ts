// npm run data:validate. Prints a report and exits 1 on any error. Warnings only flag gaps.
import { existsSync, readFileSync } from "node:fs";
import { checkLidar, type LidarReport } from "./lidarChecks";

const path = "data/lidar/out/report.json";
if (!existsSync(path)) { console.error(`missing ${path}, run npm run data:lidar first`); process.exit(1); }
const r = JSON.parse(readFileSync(path, "utf8")) as LidarReport;

console.log("Lidar report");
console.log(`  origin ground elevation   ${r.originElevation} m`);
console.log(`  surface coverage          ${(r.dsmValidFrac * 100).toFixed(0)}% of bbox, ${(r.coreValidFrac * 100).toFixed(0)}% of 1 km core`);
console.log(`  trees                     ${r.treeCount} (height ${r.treeHeightMin} / ${r.treeHeightMedian} / ${r.treeHeightMax} m min / median / max)`);
console.log(`  buildings with height     ${r.buildingsWithHeight} of ${r.buildingCount} (tallest ${r.maxBuildingHeight} m)`);

const findings = checkLidar(r);
for (const x of findings) console.log(`${x.level === "error" ? "ERROR" : "warn "} ${x.message}`);
const errors = findings.filter((x) => x.level === "error").length;
console.log(errors ? `FAILED with ${errors} error(s)` : findings.length ? "passed with warnings" : "clean");
process.exit(errors ? 1 : 0);
