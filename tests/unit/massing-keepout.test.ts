import { describe, expect, it } from "vitest";
import { makeGroundTest } from "../../src/props/streetProps";
import { massingKeepOuts } from "../../src/props/massingKeepOut";

describe("massingKeepOuts", () => {
  it("returns nothing without a massing", () => expect(massingKeepOuts(undefined)).toEqual([]));
  it("turns pavements and walks into keep-outs", () => {
    const r = massingKeepOuts({ grid: 0, volumes: [], pavements: [{ tone: "paving", points: [[0, 0], [1, 0], [1, 1]] }], walks: [{ points: [[0, 0], [5, 0]], width: 2 }] });
    expect(r.map((p) => p.kind)).toEqual(["plaza", "sidewalk"]);
    expect(r[0]!.area).toBe(true);
    expect(r[1]!.width).toBe(2);
  });
  it("keeps grass off the floor of a covered walk", () => {
    const paths = massingKeepOuts({
      grid: 0, volumes: [],
      loggias: [{ points: [[0, 0], [6, 0], [10, 4]], width: 3.5, roofY: 4 }],
    });
    const { free } = makeGroundTest([], paths, 0.1);
    expect(free(0.5, 3)).toBe(false);
    expect(free(2, 8)).toBe(false);
    expect(free(4, 3)).toBe(true);
  });

  it("keeps ground ramps clear without claiming the ground under a canopy", () => {
    const ground = { u: [0, 2] as [number, number], w: [0, 1] as [number, number], y: [0, 0.4] as [number, number] };
    const r = massingKeepOuts({ grid: 0, volumes: [], ramps: [ground, { ...ground, u: [3, 5], canopyThickness: 0.2 }] });
    expect(r).toHaveLength(1);
    expect(r[0]?.points).toEqual([[0, 0], [0, 2], [1, 2], [1, 0]]);
  });

  it("keeps grass off paved ground paint but not other paint", () => {
    const points: [number, number][] = [[0, 0], [4, 0], [4, 4], [0, 4]];
    const r = massingKeepOuts({ grid: 0, volumes: [], groundPaint: [{ tone: "slate", layer: 0, points, paved: true }, { tone: "recLine", layer: 1, points }] });
    expect(r).toHaveLength(1);
    expect(r[0]?.area).toBe(true);
  });
});
