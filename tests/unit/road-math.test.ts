import { describe, expect, it } from "vitest";
import { advance, buildRoadNet, inPath, lanePose } from "../../src/props/roadMath";

const net = buildRoadNet([
  { width: 8, points: [[0, 0], [0, 100]] },
  { width: 8, points: [[0, 100], [100, 100]] },
]);

describe("road math", () => {
  it("keeps right in both directions", () => {
    expect(lanePose(net, { road: 0, s: 50, dir: 1 })).toMatchObject({ x: 2, z: 50, yaw: 0 }); // northbound, east side
    expect(lanePose(net, { road: 0, s: 50, dir: -1 }).x).toBeCloseTo(-2); // southbound, west side
  });
  it("continues onto a joined road and turns round at a dead end", () => {
    expect(advance(net, { road: 0, s: 99, dir: 1 }, 5, () => 0)).toEqual({ road: 1, s: 0, dir: 1 });
    expect(advance(net, { road: 1, s: 99, dir: 1 }, 5, () => 0)).toEqual({ road: 1, s: 99, dir: -1 });
  });
  it("sees only what is ahead and in the lane", () => {
    const car = { x: 0, z: 0, yaw: 0 };
    expect(inPath(car, 0, 5, 8, 1.5)).toBe(true);
    expect(inPath(car, 0, -5, 8, 1.5)).toBe(false);
    expect(inPath(car, 3, 5, 8, 1.5)).toBe(false);
  });
});
