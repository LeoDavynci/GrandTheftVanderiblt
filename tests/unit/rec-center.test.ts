import { describe, expect, it } from "vitest";
import { specFor } from "../../shared/buildingSpecs";
import { bayRing, offsetRing, REC_CENTER } from "../../shared/fitRecCenter";
import { arcBand, fan, local, soccerLines, strip } from "../../shared/fitRecFields";
import { CONFIG } from "../../src/core/config";
import { curtainHalfWidth, curtainStations, curtainTop } from "../../src/world/recCenterParts";

describe("Recreation Center fit", () => {
  it("is registered with its massing and no photo request", () => {
    const spec = specFor({ id: "way/544597213", name: "Vanderbilt Recreation and Wellness Center", lat: 36.14021, lon: -86.80851, area: 20000, levels: 3 });
    expect(spec.massing).toBe(REC_CENTER);
    expect(spec.needsPhoto).toBe(false);
  });

  it("offsets a right-angle ring outward on every side", () => {
    const square: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];
    const out = offsetRing(square, 1);
    expect(out).toEqual([[-1, -1], [11, -1], [11, 11], [-1, 11]]);
    expect(offsetRing([...square].reverse(), 1)).toEqual([[-1, 11], [11, 11], [11, -1], [-1, -1]]);
  });

  it("puts both ends of the pool bay arc on the closing line", () => {
    const ring = bayRing(16.6, -1004, -990);
    expect(ring[0]![0]).toBeCloseTo(-1004, 6);
    expect(ring[28]![0]).toBeCloseTo(-1004, 6);
    expect(ring.at(-1)![0]).toBe(-990);
  });

  it("shapes the curtain gable pentagon", () => {
    const g = { width: 10, eave: 8, ridge: 4 };
    expect(curtainTop(g, 0)).toBe(12);
    expect(curtainTop(g, 5)).toBe(8);
    expect(curtainHalfWidth(g, 4)).toBe(5);
    expect(curtainHalfWidth(g, 10)).toBeCloseTo(2.5);
    expect(curtainHalfWidth(g, 13)).toBe(0);
    expect(curtainStations(5, 2.5)).toEqual([-2.5, 0, 2.5]);
  });
});

describe("Recreation Center fields", () => {
  it("maps the local field frame on either axis", () => {
    expect(local({ u: 1, w: 2, axis: "u" }, 3, 4)).toEqual([4, 6]);
    expect(local({ u: 1, w: 2, axis: "w" }, 3, 4)).toEqual([5, 5]);
  });

  it("makes strips and bands of the right size", () => {
    const q = strip([0, 0], [10, 0], 2);
    expect(q.map((p) => p[1]).sort()).toEqual([-1, -1, 1, 1]);
    const band = arcBand({ u: 0, w: 0, axis: "u" }, 0, 0, 3, 4, -90, 90, 8);
    expect(band).toHaveLength(18);
    for (const [u, w] of band) expect([3, 4].some((r) => Math.abs(Math.hypot(u, w) - r) < 1e-9)).toBe(true);
    expect(fan({ u: 0, w: 0, axis: "u" }, 0, 0, 2, 0, 90, 4)).toHaveLength(6);
    expect(fan({ u: 0, w: 0, axis: "u" }, 0, 0, 2, 0, 360, 8)).toHaveLength(8);
  });

  it("keeps soccer markings inside the touchlines", () => {
    const lines = soccerLines({ u: 0, w: 0, axis: "w" }, 100, 50);
    for (const p of lines.flatMap((l) => l.points)) {
      expect(Math.abs(p[1])).toBeLessThanOrEqual(50.1);
      expect(Math.abs(p[0])).toBeLessThanOrEqual(25.1);
    }
  });

  it("paints the fields and keeps paint layers under the plaza lift", () => {
    const paint = REC_CENTER.groundPaint ?? [];
    expect(paint.length).toBeGreaterThan(50);
    const top = Math.max(...paint.map((p) => p.layer));
    const { groundPaint, plazaLift, checkerH } = CONFIG.massing;
    expect(groundPaint.lift + top * groundPaint.step).toBeLessThan(plazaLift - checkerH);
  });
});
