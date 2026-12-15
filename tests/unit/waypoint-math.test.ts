import { describe, expect, it } from "vitest";
import { edgeMark, entranceStand, formatDistance, waypointReached } from "../../src/ui/waypointMath";

describe("waypoint math", () => {
  it("formats distance in meters, then kilometers", () => {
    expect(formatDistance(340)).toBe("340 m");
    expect(formatDistance(347.6)).toBe("348 m");
    expect(formatDistance(42)).toBe("40 m"); // steps of 5 under 100 m
    expect(formatDistance(999.4)).toBe("999 m");
    expect(formatDistance(1234)).toBe("1.2 km");
  });
  it("is reached inside the radius, or at any wall of the building it points at", () => {
    expect(waypointReached(5, Infinity, 6)).toBe(true);
    expect(waypointReached(7, Infinity, 6)).toBe(false);
    expect(waypointReached(80, 3, 6)).toBe(true); // the door is far but the player stands at the wall
    expect(waypointReached(80, 9, 6)).toBe(false);
  });
  it("stands outside the door along its normal", () => {
    expect(entranceStand({ x: 10, z: 20, nx: 0, nz: 2 }, 3)).toEqual({ x: 10, z: 23 });
    expect(entranceStand({ x: 0, z: 0, nx: 0, nz: 0 }, 3)).toEqual({ x: 0, z: 0 }); // no normal: no push, no NaN
  });
  it("keeps an on-screen target where it is", () => {
    const m = edgeMark(400, 200, false, 800, 600, 50);
    expect(m).toMatchObject({ x: 400, y: 200, onScreen: true });
  });
  it("pushes an off-screen target to the edge box along the line from the center", () => {
    const right = edgeMark(2000, 300, false, 800, 600, 50);
    expect(right.onScreen).toBe(false);
    expect(right.x).toBe(750); expect(right.y).toBe(300);
    expect(right.angle).toBeCloseTo(Math.PI / 2); // points right
    const up = edgeMark(400, -900, false, 800, 600, 50);
    expect(up.y).toBe(50); expect(up.x).toBe(400); expect(up.angle).toBeCloseTo(0);
    const corner = edgeMark(2000, 1500, false, 800, 600, 50); // diagonal: lands on the bottom edge, still inside the box
    expect(corner.x).toBeLessThanOrEqual(750); expect(corner.y).toBeLessThanOrEqual(550);
    expect(Math.max(corner.x - 400 > 349.9 ? 1 : 0, corner.y - 300 > 249.9 ? 1 : 0)).toBe(1);
  });
  it("a target behind the camera shows opposite its mirrored projection and is never on screen", () => {
    const m = edgeMark(500, 300, true, 800, 600, 50); // mirrored projection right of center, so it is really to the left
    expect(m.onScreen).toBe(false);
    expect(m.x).toBe(50);
    expect(m.angle).toBeCloseTo(-Math.PI / 2);
    const dead = edgeMark(400, 300, true, 800, 600, 50); // dead behind: pick the bottom
    expect(dead.y).toBe(550); expect(Number.isFinite(dead.angle)).toBe(true);
  });
});

describe("edge insets", () => {
  it("can keep the arrow farther from the bottom than from the other sides", () => {
    const m = edgeMark(400, 5000, false, 800, 600, { left: 50, top: 50, right: 50, bottom: 130 });
    expect(m.y).toBe(470); expect(m.x).toBeCloseTo(400, 0);
    expect(edgeMark(400, -5000, false, 800, 600, { left: 50, top: 50, right: 50, bottom: 130 }).y).toBeCloseTo(50);
    expect(edgeMark(400, 500, false, 800, 600, { left: 50, top: 50, right: 50, bottom: 130 }).onScreen).toBe(false); // inside the screen but in the hotbar band
  });
});
