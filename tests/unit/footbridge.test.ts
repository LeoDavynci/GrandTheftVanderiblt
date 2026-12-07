import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { archHeight, corridorHeight, deckStations, footbridgeMeshes } from "../../src/world/footbridgeGeometry";
import { spiralSteps } from "../../src/world/spiralStair";

const B = CONFIG.footbridge;

describe("footbridge geometry", () => {
  it("arch springs from the deck and peaks at mid span", () => {
    expect(archHeight(0)).toBeCloseTo(B.arch.spring);
    expect(archHeight(1)).toBeCloseTo(B.arch.spring);
    expect(archHeight(0.5)).toBeCloseTo(B.arch.spring + B.arch.rise);
  });

  it("lowers a lidar ridge in the corridor to the line between the probes and never raises ground", () => {
    const ridge = (x: number, z: number) => { // road at -4.7 with a deck-shaped ridge along the bridge line
      const [ax, az] = B.flatten.from, [bx, bz] = B.flatten.to, len = Math.hypot(bx - ax, bz - az);
      const d = Math.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / len;
      return d < 2 ? 0 : -4.7;
    };
    const [x, z] = [(B.flatten.from[0] + B.flatten.to[0]) / 2, (B.flatten.from[1] + B.flatten.to[1]) / 2];
    expect(corridorHeight(x, z, ridge(x, z), ridge)).toBeCloseTo(-4.7);
    expect(corridorHeight(x, z, -9, ridge)).toBe(-9);
    expect(corridorHeight(x + 50, z + 50, 3, ridge)).toBe(3); // outside the corridor
  });

  it("deck ends without a fixed height sit on the ground, and every piece is built", () => {
    const flat = () => -2;
    const lines = deckStations(flat);
    expect(lines[0]![0]![1]).toBeCloseTo(-2 + B.groundLift);
    expect(lines[1]![1]![1]).toBe(B.deck[1]![1]![2]);
    const { solid, mesh } = footbridgeMeshes(flat);
    expect(solid.indices.length).toBeGreaterThan(0);
    expect(mesh.indices.length).toBeGreaterThan(0);
    expect(solid.colors.length / 4).toBe(solid.positions.length / 3);
  });
});

describe("spiral stair", () => {
  it("winds evenly from the top down to the foot", () => {
    const steps = spiralSteps(1.5, -3.1, 270, -540);
    expect(steps[0]).toEqual({ theta: 270, y: 1.5 });
    const rise = steps[0]!.y - steps[1]!.y;
    expect(rise).toBeLessThanOrEqual(CONFIG.student.stepHeight);
    const last = steps[steps.length - 1]!;
    expect(last.y - -3.1).toBeCloseTo(rise);
    expect(270 - 540 - last.theta).toBeCloseTo(-540 / steps.length);
  });
});
