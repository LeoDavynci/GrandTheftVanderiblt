import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { classifyLedge, vaultPos } from "../../src/player/mantle";

const M = CONFIG.moves;

describe("classifyLedge", () => {
  it("returns none when there is no top, no headroom, or out of height range", () => {
    expect(classifyLedge({ feetY: 0, topY: null, headRoomOk: true, thickness: 1, movingIn: true, speed: 6, grounded: true })).toBe("none");
    expect(classifyLedge({ feetY: 0, topY: 1, headRoomOk: false, thickness: 1, movingIn: true, speed: 6, grounded: true })).toBe("none");
    expect(classifyLedge({ feetY: 0, topY: 0.3, headRoomOk: true, thickness: 1, movingIn: true, speed: 6, grounded: true })).toBe("none");
    expect(classifyLedge({ feetY: 0, topY: M.ledgeReach + 0.5, headRoomOk: true, thickness: Infinity, movingIn: true, speed: 6, grounded: false })).toBe("none");
  });

  it("vaults waist-high thin obstacles at run/sprint speed", () => {
    expect(classifyLedge({ feetY: 0, topY: 0.5, headRoomOk: true, thickness: 1.1, movingIn: true, speed: 5.5, grounded: true })).toBe("vault");
    expect(classifyLedge({ feetY: 0, topY: 1.1, headRoomOk: true, thickness: 1.4, movingIn: true, speed: 8, grounded: true })).toBe("vault");
  });

  it("auto-mantles thick ledges or slow approaches under mantleMax", () => {
    expect(classifyLedge({ feetY: 0, topY: 1.0, headRoomOk: true, thickness: Infinity, movingIn: true, speed: 6, grounded: true })).toBe("mantle");
    expect(classifyLedge({ feetY: 0, topY: 0.5, headRoomOk: true, thickness: 1.0, movingIn: true, speed: 2.0, grounded: true })).toBe("mantle");
    expect(classifyLedge({ feetY: 0, topY: 1.9, headRoomOk: true, thickness: Infinity, movingIn: true, speed: 5, grounded: false })).toBe("mantle");
  });

  it("grabs higher ledges or airborne ledges without W held", () => {
    expect(classifyLedge({ feetY: 0, topY: M.ledgeReach - 0.1, headRoomOk: true, thickness: Infinity, movingIn: true, speed: 5, grounded: false })).toBe("grab");
    expect(classifyLedge({ feetY: 0, topY: 1.5, headRoomOk: true, thickness: Infinity, movingIn: false, speed: 0, grounded: false })).toBe("grab");
    expect(classifyLedge({ feetY: 0, topY: 1.5, headRoomOk: true, thickness: Infinity, movingIn: false, speed: 0, grounded: true })).toBe("none");
  });

  it("arcs smoothly over the obstacle in vaultPos", () => {
    const mid = vaultPos([0, 1, 0], [0, 1, 2], 1.6, 0.5);
    expect(mid[2]).toBeCloseTo(1, 5);
    expect(mid[1]).toBeCloseTo(1.6, 5);
    expect(vaultPos([0, 1, 0], [0, 1, 2], 1.6, 1)).toEqual([0, 1, 2]);
  });
});
