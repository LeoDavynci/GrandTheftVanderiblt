import { describe, expect, it } from "vitest";
import { KIRKLAND_LEVEL1, kirklandU, kirklandW } from "../../shared/kirklandPlan";
import { KIRKLAND_UPPER } from "../../shared/kirklandFloorsPlan";

const ALL = [KIRKLAND_LEVEL1, KIRKLAND_UPPER[2], KIRKLAND_UPPER[3], KIRKLAND_UPPER[4]].flat();

describe("Kirkland floor traces", () => {
  it("keeps every opening inside its wall and apart from its neighbours", () => {
    for (const l of ALL) {
      let last = l.from;
      for (const o of l.openings ?? []) {
        expect(o.a).toBeGreaterThanOrEqual(last);
        expect(o.b).toBeGreaterThan(o.a);
        expect(o.b).toBeLessThanOrEqual(l.to);
        last = o.b;
      }
    }
  });
  it("stays inside the fitted footprint", () => {
    for (const l of ALL) {
      const [xs, ys] = l.dir === "x" ? [[l.from, l.to], [l.at, l.at]] : [[l.at, l.at], [l.from, l.to]];
      for (const x of xs) expect(Math.abs(kirklandW(x) + 1.15)).toBeLessThan(27.5);
      for (const y of ys) {
        expect(kirklandU(y)).toBeGreaterThan(-26);
        expect(kirklandU(y)).toBeLessThan(19.5);
      }
    }
  });
});
