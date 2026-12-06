import { describe, expect, it } from "vitest";
import { boundsOfChunks, centroid, chunkAvailable, mapToWorld, nearestNamed, orbitPose, tourPose, worldToMap } from "../../src/ui/mapMath";

describe("mapMath", () => {
  it("bounds cover whole chunks", () => {
    expect(boundsOfChunks(["-1,-2", "2,0"])).toEqual({ minX: -128, maxX: 384, minZ: -256, maxZ: 128 });
    expect(boundsOfChunks([])).toEqual({ minX: 0, maxX: 0, minZ: 0, maxZ: 0 });
  });
  it("round trips and puts north at the top", () => {
    const b = { minX: -100, maxX: 100, minZ: -50, maxZ: 50 };
    expect(worldToMap(b, 2, -100, 50)).toEqual([0, 0]);
    const [px, py] = worldToMap(b, 2, 30, -10);
    expect(mapToWorld(b, 2, px, py)).toEqual([30, -10]);
  });
  it("only drops on chunks with terrain", () => {
    const a = new Set(["0,0", "-1,0"]);
    expect(chunkAvailable(a, 5, 5)).toBe(true);
    expect(chunkAvailable(a, -5, 127)).toBe(true);
    expect(chunkAvailable(a, 5, 130)).toBe(false);
  });
  it("finds the nearest named place within range", () => {
    const l = [{ name: "A", x: 0, z: 0 }, { name: "B", x: 10, z: 0 }];
    expect(nearestNamed(l, 8, 0, 5)?.name).toBe("B");
    expect(nearestNamed(l, 100, 0, 5)).toBeNull();
  });
  it("orbit stays on its radius and looks at the center", () => {
    const p = orbitPose(30, { x: 5, z: -5 }, 70, 40, 120);
    expect(Math.hypot(p.pos[0] - 5, p.pos[2] + 5)).toBeCloseTo(70);
    expect(p.target[0]).toBe(5);
  });
  it("tour advances through the stops, wraps, and is covered right after each jump and never fades out before the next one", () => {
    const stops = [{ name: "a", x: 0, z: 0, r: 10, h: 5 }, { name: "b", x: 100, z: 0, r: 10, h: 5 }];
    expect(tourPose(0.5, stops, 10, 100, 1, 1).fade).toBe(1);
    expect(tourPose(5, stops, 10, 100, 1, 1).fade).toBe(0);
    expect(tourPose(9.9, stops, 10, 100, 1, 1).fade).toBe(0); // no fade to black ahead of the jump
    expect(tourPose(10.2, stops, 10, 100, 1, 1).stop.name).toBe("b");
    expect(tourPose(20.2, stops, 10, 100, 1, 1).index).toBe(0);
    const p = tourPose(15, stops, 10, 100, 1, 1);
    expect(Math.hypot(p.pose.pos[0] - 100, p.pose.pos[2])).toBeCloseTo(10);
  });
  it("centroid averages vertices", () => { expect(centroid([[0, 0], [4, 0], [4, 2], [0, 2]])).toEqual({ x: 2, z: 1 }); });
});
