import { describe, expect, it } from "vitest";
import { skyState } from "../../src/world/sky";

describe("skyState", () => {
  it("noon: sun high in the south, bright and neutral", () => {
    const s = skyState(12.75);
    expect(s.elevationDeg).toBeGreaterThan(60);
    expect(s.toSun[2]).toBeLessThan(0); // south is -z
    expect(s.sunIntensity).toBeGreaterThan(1.2);
  });
  it("morning sun rises in the east, evening sets in the west", () => {
    expect(skyState(7.5).toSun[0]).toBeGreaterThan(0.5);
    expect(skyState(18.5).toSun[0]).toBeLessThan(-0.5);
  });
  it("sunset is warmer than noon", () => {
    const n = skyState(12.75).sunColor, s = skyState(19).sunColor;
    expect(s[2]).toBeLessThan(n[2]);
  });
  it("night is dark and wraps past 24", () => {
    const s = skyState(1), w = skyState(25);
    expect(s.sky[2]).toBeLessThan(0.15);
    expect(s.sunIntensity).toBeLessThan(0.6);
    expect(w).toEqual(s);
  });
  it("direction is a unit vector", () => {
    for (const h of [0, 6.2, 9, 13, 19.4, 22]) expect(Math.hypot(...skyState(h).toSun)).toBeCloseTo(1, 5);
  });
});

describe("skyState continuity", () => {
  const dist = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]!));
  it("sky, light and ambient do not snap through sunset or sunrise", () => {
    for (const edge of [6, 19.5]) {
      const a = skyState(edge - 0.01), b = skyState(edge + 0.01);
      expect(dist(a.sky, b.sky)).toBeLessThan(0.05);
      expect(Math.abs(a.sunIntensity - b.sunIntensity)).toBeLessThan(0.05);
      expect(dist(a.toLight, b.toLight)).toBeLessThan(0.1);
    }
  });
  it("the shadow light never drops below the minimum elevation", () => {
    for (let h = 0; h < 24; h += 0.25) expect(skyState(h).toLight[1]).toBeGreaterThan(0.15);
  });
});
