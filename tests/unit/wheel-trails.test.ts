import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { bodyMiddle } from "../../src/vehicles/carPhysics";
import {
  snowStrength, speedFromMove, splashFade, splashKick, splashLife, splashRate, splashSize, trackAlpha, trackHeight, trackStep, trackWidth, wheelContacts,
} from "../../src/vehicles/wheelTrailMath";

const SN = CONFIG.wheelTrails.snow, SP = CONFIG.wheelTrails.splash;

describe("wheel contacts", () => {
  it("puts a bike's wheels on its centerline at the model's front and rear offsets", () => {
    const out: number[] = [];
    expect(wheelContacts("bike", 10, 20, 0, out)).toBe(2); // facing north
    expect(out[0]).toBeCloseTo(10); expect(out[1]).toBeCloseTo(20 + CONFIG.rideModel.bike.frontZ);
    expect(out[2]).toBeCloseTo(10); expect(out[3]).toBeCloseTo(20 + CONFIG.rideModel.bike.rearZ);
    wheelContacts("scooter", 0, 0, Math.PI / 2, out); // facing east
    expect(out[0]).toBeCloseTo(CONFIG.rideModel.scooter.frontZ); expect(out[1]).toBeCloseTo(0);
    expect(out[2]).toBeCloseTo(CONFIG.rideModel.scooter.rearZ);
  });

  it("puts a car's four wheels at the corners around the body middle, front pair first", () => {
    const out: number[] = [], m = CONFIG.traffic.models.sedan;
    expect(wheelContacts("car", 0, 0, 0, out)).toBe(4);
    const mid = bodyMiddle(0, 0, 0);
    expect(out[0]).toBeCloseTo(mid.x - m.wheelX); expect(out[1]).toBeCloseTo(mid.z + m.axleF); // front left
    expect(out[2]).toBeCloseTo(mid.x + m.wheelX); expect(out[3]).toBeCloseTo(mid.z + m.axleF); // front right
    expect(out[4]).toBeCloseTo(mid.x - m.wheelX); expect(out[5]).toBeCloseTo(mid.z + m.axleR); // rear left
    expect(out[6]).toBeCloseTo(mid.x + m.wheelX); expect(out[7]).toBeCloseTo(mid.z + m.axleR);
  });

  it("turns with the car, and uses the narrower FSAE layout when asked", () => {
    const out: number[] = [], wide: number[] = [];
    wheelContacts("car", 0, 0, Math.PI / 2, out); // facing east: front left is ahead and north
    const mid = bodyMiddle(0, 0, Math.PI / 2);
    expect(out[0]).toBeCloseTo(mid.x + CONFIG.traffic.models.sedan.axleF); expect(out[1]).toBeCloseTo(mid.z + CONFIG.traffic.models.sedan.wheelX);
    wheelContacts("car", 0, 0, 0, wide, true);
    expect(wide[2]! - wide[0]!).toBeCloseTo(2 * CONFIG.fsae.wheelX);
  });
});

describe("snow tracks", () => {
  it("leaves nothing on bare ground and grows with the snow", () => {
    expect(snowStrength(0)).toBe(0);
    expect(snowStrength(SN.minCover / 2)).toBe(0);
    expect(snowStrength(0.5)).toBeCloseTo(0.5);
    expect(snowStrength(1)).toBe(1);
    expect(trackAlpha(0, snowStrength(1))).toBeGreaterThan(trackAlpha(0, snowStrength(0.4)));
  });

  it("is full when laid, fades evenly and is gone by lifeSec (about five seconds)", () => {
    expect(SN.lifeSec).toBeGreaterThanOrEqual(4); expect(SN.lifeSec).toBeLessThanOrEqual(6);
    expect(trackAlpha(0, 1)).toBeCloseTo(SN.alpha);
    expect(trackAlpha(SN.lifeSec / 2, 1)).toBeCloseTo(SN.alpha / 2);
    expect(trackAlpha(SN.lifeSec, 1)).toBe(0);
    expect(trackAlpha(SN.lifeSec * 3, 1)).toBe(0);
    expect(trackAlpha(-1, 1)).toBeCloseTo(SN.alpha); // never brighter than a fresh mark
  });

  it("spaces marks by minStep, joins them, and restarts after a jump", () => {
    expect(trackStep(SN.minStep / 2)).toBe("wait");
    expect(trackStep(SN.minStep)).toBe("lay");
    expect(trackStep(SN.maxGap)).toBe("lay");
    expect(trackStep(SN.maxGap + 0.1)).toBe("restart");
  });

  it("follows the terrain, or the ride's own height on a deck or bridge", () => {
    expect(trackHeight(10.1, 10)).toBeCloseTo(10.1 + SN.lift);
    expect(trackHeight(2, 10)).toBeCloseTo(10 + SN.lift);
  });

  it("draws a car's track wider than a bike's, and a bike's wider than a scooter's", () => {
    expect(trackWidth("car")).toBeGreaterThan(trackWidth("bike"));
    expect(trackWidth("bike")).toBeGreaterThan(trackWidth("scooter"));
  });

  it("reads speed from the move, 0 for a stall, a long frame or a teleport", () => {
    expect(speedFromMove(0.5, 1 / 60)).toBeCloseTo(30);
    expect(speedFromMove(1, 0)).toBe(0);
    expect(speedFromMove(1, 1)).toBe(0);
    expect(speedFromMove(SN.maxGap + 1, 1 / 60)).toBe(0);
  });
});

describe("rain splash", () => {
  it("sprays nothing standing still or in a drizzle, and more the faster the ride", () => {
    expect(splashRate("bike", 0, 1)).toBe(0);
    expect(splashRate("bike", SP.minSpeed - 0.1, 1)).toBe(0);
    expect(splashRate("bike", 8, SP.minRain / 2)).toBe(0);
    const slow = splashRate("bike", 4, 1), fast = splashRate("bike", 10, 1);
    expect(slow).toBeGreaterThan(0); expect(fast).toBeGreaterThan(slow);
    expect(splashRate("bike", 100, 1)).toBeCloseTo(SP.rate.bike); // caps at the full rate
    expect(splashRate("bike", 10, 0.5)).toBeCloseTo(fast / 2);
    expect(splashRate("car", 100, 1)).toBeGreaterThan(splashRate("scooter", 100, 1));
  });

  it("flicks drops back against the heading and up, harder when faster", () => {
    const slow: number[] = [0, 0, 0], fast: number[] = [0, 0, 0];
    splashKick(0, 3, 0.5, 0.5, 0.5, slow); // heading north, no sideways push at r3 = 0.5
    expect(slow[2]).toBeLessThan(0); expect(slow[1]).toBeGreaterThan(0); expect(slow[0]).toBeCloseTo(0);
    splashKick(0, SP.fullSpeed, 0.5, 0.5, 0.5, fast);
    expect(fast[2]).toBeLessThan(slow[2]!); expect(fast[1]).toBeGreaterThan(slow[1]!);
    const east: number[] = [0, 0, 0];
    splashKick(Math.PI / 2, 8, 0.5, 0.5, 0.5, east); // heading east, so back is west
    expect(east[0]).toBeLessThan(0); expect(east[2]).toBeCloseTo(0);
    const left: number[] = [0, 0, 0], right: number[] = [0, 0, 0];
    splashKick(0, 8, 0.5, 0.5, 0, left); splashKick(0, 8, 0.5, 0.5, 1, right);
    expect(left[0]).toBeLessThan(0); expect(right[0]).toBeGreaterThan(0); // spread goes both sides
  });

  it("drops live about half a second, fade out and are small", () => {
    expect(splashLife(0)).toBeCloseTo(SP.lifeSec[0]); expect(splashLife(1)).toBeCloseTo(SP.lifeSec[1]);
    expect(SP.lifeSec[1]).toBeLessThanOrEqual(0.6);
    expect(splashFade(0, 0.5)).toBe(1);
    expect(splashFade(0.5, 0.5)).toBe(0);
    expect(splashFade(0.35, 0.5)).toBeGreaterThan(0); expect(splashFade(0.35, 0.5)).toBeLessThan(1);
    expect(splashSize(0)).toBeCloseTo(SP.size[0]); expect(splashSize(1)).toBeCloseTo(SP.size[1]);
  });
});
