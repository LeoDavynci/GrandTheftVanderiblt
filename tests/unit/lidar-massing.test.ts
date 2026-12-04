import { describe, expect, it } from "vitest";
import { fitMassing, fitRoof, gridBearing, inPolygon, largestRect, NODATA, type Chm } from "../../shared/lidarMassing";
import { gridPoint, toGrid } from "../../shared/grid";
import { fitBuildings, trusted, type LidarEntry } from "../../tools/build/lidarMassing";

// A synthetic axis-aligned roof grid: x from 0 to 40 m, z from 0 to 20 m, 0.5 m cells, row 0 is the north edge (z = 20).
function chmOf(height: (x: number, z: number) => number | null, w = 40, d = 20): Chm {
  const cell = 0.5, cols = w / cell + 8, rows = d / cell + 8;
  const dm: number[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = -2 + (c + 0.5) * cell, z = d + 2 - (r + 0.5) * cell;
    const h = height(x, z);
    dm.push(h === null ? NODATA : Math.round(h * 10));
  }
  return { x0: -2, z0: d + 2, cell, w: cols, h: rows, dm };
}
const rect = (w: number, d: number): [number, number][] => [[0, 0], [w, 0], [w, d], [0, d]];

describe("grid", () => {
  it("round trips gridPoint and toGrid", () => {
    const [x, z] = gridPoint(59, 12, -7);
    const [u, w] = toGrid(59, x, z);
    expect(u).toBeCloseTo(12); expect(w).toBeCloseTo(-7);
  });
});

describe("gridBearing", () => {
  it("folds an axis-aligned box to 0 and a rotated one to its bearing", () => {
    expect(gridBearing(rect(40, 20))).toBeCloseTo(0, 3);
    const ring = [[0, 0], [20, 0], [20, 10], [0, 10]].map(([u, w]) => gridPoint(59, u!, w!));
    expect(gridBearing(ring)).toBeCloseTo(59, 1);
  });
});

describe("inPolygon and largestRect", () => {
  it("tests a point against a ring", () => {
    expect(inPolygon(rect(10, 10), 5, 5)).toBe(true);
    expect(inPolygon(rect(10, 10), 15, 5)).toBe(false);
  });
  it("finds the biggest all-true rectangle in an L shape", () => {
    const nu = 6, nw = 6, m = new Uint8Array(nu * nw);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) m[i * nw + j] = i < 3 || j < 2 ? 1 : 0; // L: top band plus left column
    const r = largestRect(m, nu, nw)!;
    expect((r.i1 - r.i0) * (r.j1 - r.j0)).toBe(18); // the 3 x 6 top band beats the 6 x 2 left column
  });
});

describe("fitRoof", () => {
  it("calls a level roof flat at its median", () => {
    const R = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 12));
    expect(fitRoof(R)).toEqual({ eave: 12, roof: "flat" });
  });
  it("finds a gable and the direction of its ridge", () => {
    // height rises then falls along u (rows), constant along w, so the ridge runs along w
    const R = Array.from({ length: 10 }, (_, i) => Array.from({ length: 12 }, () => 10 + 4 - Math.abs(i - 4.5) * (4 / 4.5)));
    const f = fitRoof(R);
    expect(f.roof).toBe("gable"); expect(f.ridgeAlong).toBe("w");
    expect(f.eave).toBeCloseTo(10, 0); expect(f.ridge!).toBeGreaterThan(3);
  });
  it("calls a roof that tents on both axes a hip", () => {
    const R = Array.from({ length: 12 }, (_, i) => Array.from({ length: 12 }, (_, j) => 10 + 4 - Math.max(Math.abs(i - 5.5), Math.abs(j - 5.5)) * (4 / 5.5)));
    expect(fitRoof(R).roof).toBe("hip");
  });
});

describe("fitMassing", () => {
  it("splits a two-height building into two volumes with the right eaves", () => {
    const chm = chmOf((x) => (x < 20 ? 15 : 9));
    const f = fitMassing(chm, rect(40, 20))!;
    expect(f).not.toBeNull();
    const eaves = f.massing.volumes.map((v) => v.eave).sort((a, b) => a - b);
    expect(eaves).toEqual([9, 15]);
    expect(f.coverage).toBeGreaterThan(0.95); expect(f.rmse).toBeLessThan(0.3); expect(f.planCover).toBeGreaterThan(0.9);
  });
  it("finds a gabled box", () => {
    const chm = chmOf((_x, z) => 10 + 4 * (1 - Math.abs(z - 10) / 10)); // ridge along x (east), tent across z
    const f = fitMassing(chm, rect(40, 20))!;
    const v = f.massing.volumes[0]!;
    expect(v.roof).toBe("gable");
    expect(f.rmse).toBeLessThan(0.8);
  });
  it("returns null when the lidar saw no roof", () => {
    expect(fitMassing(chmOf(() => null), rect(40, 20))).toBeNull();
  });
});

describe("fitBuildings", () => {
  it("excludes courtyard returns and area when fitting a ring of roof", () => {
    // The west courtyard edge crosses a fit cell between its center and a sampling point.
    const courtyard: [number, number][] = [[4.6, 4], [4.6, 10], [10, 10], [10, 4]];
    const chm = chmOf((x, z) => inPolygon(courtyard, x, z) ? 30 : 9, 14, 14);
    const building = { id: "test", footprint: rect(14, 14), holes: [courtyard], height: 9 };
    const { out } = fitBuildings([building], { cell: chm.cell, grids: { test: { ...chm, base: 0 } } });
    const f = out.test!;
    const area = f.massing.volumes.reduce((sum, v) => sum + (v.u[1] - v.u[0]) * (v.w[1] - v.w[0]), 0);

    expect(f.massing.volumes.every((v) => v.eave === 9)).toBe(true);
    expect(area).toBe(14 * 14 - 5 * 6);
    expect(f).toMatchObject({ coverage: 1, rmse: 0, overshoot: 0, planCover: 1 });
  });
  it("flags a narrow return cluster far above the building height", () => {
    const chm = chmOf((x, z) => x < 4 && z < 4 ? 72 : 12, 18, 16);
    const building = { id: "test", footprint: rect(18, 16), height: 12 };
    const { out } = fitBuildings([building], { cell: chm.cell, grids: { test: { ...chm, base: 0 } } });
    expect(out.test?.heightOutlier).toBe(true);
    expect(trusted(out.test!)).toBe(false);
  });
  it("preserves report trust decisions when fits are round-tripped through JSON", () => {
    const chm = chmOf((x, z) => x < 23 && z < 13 ? 10 : 0, 25, 16);
    const building = { id: "test", footprint: rect(25, 16), height: 10 };
    const { out, rows } = fitBuildings([building], { cell: chm.cell, grids: { test: { ...chm, base: 0 } } });
    const reportFit = rows[0]!.f;
    const stored = JSON.parse(JSON.stringify(out)) as Record<string, LidarEntry>;

    expect(reportFit.planCover).toBe(299 / 400);
    expect(trusted(reportFit)).toBe(false);
    expect(trusted(stored.test!)).toBe(false);
    expect(stored.test).toEqual(reportFit);
  });
});
