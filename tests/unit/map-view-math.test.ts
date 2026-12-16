import { describe, expect, it } from "vitest";
import {
  chunkEdges, chunkRuns, clampCenter, easeToward, fitScale, footprintDistance, formatMeters, inRRect, minimapOffset, scaleBar, snapPlace,
  rrectEdge, stepZoom, viewToWorld, worldToView, zoomAbout, type MapView, type SnapPlace,
} from "../../src/ui/mapMath";

const square = (x: number, z: number, s: number): [number, number][] => [[x, z], [x + s, z], [x + s, z + s], [x, z + s]];
const place = (id: string, x: number, z: number, s: number, name: string | null, landmark = false): SnapPlace => ({ id, name, x: x + s / 2, z: z + s / 2, landmark, footprint: square(x, z, s) });

describe("rounded square minimap shape", () => {
  it("corner 1 is a circle", () => {
    const e = rrectEdge(1, 1, 1);
    expect(Math.hypot(e.x, e.y)).toBeCloseTo(1);
    expect(minimapOffset(0, 45, 0, 90).far).toBe(false);
  });
  it("straight edges are flat and corners are round but squarer than a circle", () => {
    expect(rrectEdge(0, -1, 0.2)).toEqual({ x: 0, y: -1 });
    expect(rrectEdge(1, 0.3, 0.2).x).toBeCloseTo(1);
    const d = rrectEdge(1, 1, 0.2); // on the corner arc: centre (0.8, 0.8), radius 0.2
    expect(Math.hypot(d.x - 0.8, d.y - 0.8)).toBeCloseTo(0.2);
    expect(d.x).toBeGreaterThan(Math.SQRT1_2);
    expect(d.x).toBeLessThan(1);
  });
  it("every point on the outline is inside it and just past it is outside", () => {
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2, e = rrectEdge(Math.sin(a), -Math.cos(a), 0.2);
      expect(inRRect(e.x * 0.999, e.y * 0.999, 0.2)).toBe(true);
      expect(inRRect(e.x * 1.001, e.y * 1.001, 0.2)).toBe(false);
    }
  });
  it("far players pin to the rim and near ones stay inside", () => {
    expect(minimapOffset(80, 80, 0, 90, 0.2).far).toBe(false); // inside the square's corner but outside a circle of the same radius
    expect(minimapOffset(80, 80, 0, 90, 1).far).toBe(true);
    const far = minimapOffset(900, 900, 0, 90, 0.2);
    expect(far.far).toBe(true);
    expect(inRRect(far.x * 0.999, far.y * 0.999, 0.2)).toBe(true);
  });
  it("zoom steps stay inside the limits", () => {
    expect(stepZoom(1, 1, 1.25, 0.5, 3)).toBe(1.25);
    expect(stepZoom(1, -1, 1.25, 0.5, 3)).toBe(0.8);
    expect(stepZoom(2.9, 1, 1.25, 0.5, 3)).toBe(3);
    expect(stepZoom(0.55, -1, 1.25, 0.5, 3)).toBe(0.5);
  });
});


describe("full map view", () => {
  const v: MapView = { cx: 100, cz: 50, scale: 2, w: 800, h: 600 };
  it("puts the view center in the middle of the screen and north up", () => {
    expect(worldToView(v, 100, 50)).toEqual([400, 300]);
    expect(worldToView(v, 110, 60)).toEqual([420, 280]);
    const [x, z] = worldToView(v, 33, 7);
    expect(viewToWorld(v, x, z)).toEqual([33, 7]);
  });
  it("zooming about a point keeps that point under the cursor and respects the limits", () => {
    const z = zoomAbout(v, 2, 600, 100, 0.5, 10), [wx, wz] = viewToWorld(v, 600, 100);
    expect(z.scale).toBe(4);
    const [sx, sy] = worldToView(z, wx, wz);
    expect(sx).toBeCloseTo(600); expect(sy).toBeCloseTo(100);
    expect(zoomAbout(v, 100, 0, 0, 0.5, 10).scale).toBe(10);
    expect(zoomAbout(v, 0.001, 0, 0, 0.5, 10).scale).toBe(0.5);
  });
  it("fits the whole map and cannot be panned out of the bounds", () => {
    const b = { minX: 0, maxX: 1000, minZ: 0, maxZ: 500 };
    expect(fitScale(b, 800, 600, 1)).toBe(0.8);
    expect(fitScale(b, 800, 600, 0.5)).toBe(0.4);
    expect(clampCenter(b, -5, 900)).toEqual([0, 500]);
    expect(clampCenter(b, 300, 200)).toEqual([300, 200]);
  });
  it("easing closes the gap without overshoot and does not depend on the frame rate", () => {
    const one = easeToward(0, 10, 8, 1 / 30);
    expect(one).toBeGreaterThan(0); expect(one).toBeLessThan(10);
    const two = easeToward(easeToward(0, 10, 8, 1 / 60), 10, 8, 1 / 60);
    expect(two).toBeCloseTo(one);
  });
});

describe("building snap", () => {
  const list = [place("a", 0, 0, 20, "A"), place("b", 30, 0, 20, null), place("c", 100, 0, 20, "Hall", true)];
  it("a spot inside a footprint snaps to it", () => {
    expect(snapPlace(list, 10, 10, 5, 1.6)?.place.id).toBe("a");
    expect(snapPlace(list, 10, 10, 5, 1.6)?.dist).toBe(0);
  });
  it("outside, the closest footprint within reach wins; the open snaps to nothing", () => {
    expect(snapPlace(list, 24, 10, 5, 1.6)?.place.id).toBe("a"); // 4 m from a, 6 m from b
    expect(snapPlace(list, 27, 10, 5, 1.6)?.place.id).toBe("b");
    expect(snapPlace(list, 65, 10, 5, 1.6)).toBeNull();
  });
  it("landmarks reach farther than plain buildings", () => {
    expect(snapPlace(list, 90, 10, 8, 1.6)?.place.id).toBe("c"); // 10 m away, reach 8 * 1.6
    expect(snapPlace([place("p", 100, 0, 20, "Plain")], 90, 10, 8, 1.6)).toBeNull();
  });
  it("on a tie the landmark wins, then a named building", () => {
    const tie = [place("u", 0, 0, 10, null), place("n", 0, 0, 10, "Named"), place("l", 0, 0, 10, "Mark", true)];
    expect(snapPlace(tie, 5, 5, 5, 1.6)?.place.id).toBe("l");
    expect(snapPlace(tie.slice(0, 2), 5, 5, 5, 1.6)?.place.id).toBe("n");
  });
  it("measures to the nearest wall", () => {
    expect(footprintDistance(-3, 10, square(0, 0, 20))).toBe(3);
    expect(footprintDistance(10, 10, square(0, 0, 20))).toBe(0);
  });
});

describe("playable area", () => {
  it("merges neighbours in a row into one run", () => {
    expect(chunkRuns(["0,0", "1,0", "2,0", "5,0", "0,1"], 10)).toEqual([
      { x0: 0, x1: 30, z0: 0, z1: 10 }, { x0: 50, x1: 60, z0: 0, z1: 10 }, { x0: 0, x1: 10, z0: 10, z1: 20 },
    ]);
    expect(chunkRuns([])).toEqual([]);
  });
  it("outlines only the sides with no neighbour", () => {
    expect(chunkEdges(new Set(["0,0"]), 10)).toHaveLength(4);
    expect(chunkEdges(new Set(["0,0", "1,0"]), 10)).toHaveLength(6); // the shared side is not an edge
  });
});

describe("scale bar", () => {
  it("rounds to 1, 2 or 5 times a power of ten and tracks the zoom", () => {
    expect(scaleBar(1, 130).meters).toBe(100);
    expect(scaleBar(0.5, 130).meters).toBe(200);
    expect(scaleBar(4, 130).meters).toBe(20); // 32 m wanted: 20 is nearer than 50
    expect(scaleBar(0.13, 130).meters).toBe(1000);
    const s = scaleBar(2, 130);
    expect(s.px).toBe(s.meters * 2);
  });
  it("formats meters and kilometers", () => {
    expect(formatMeters(50)).toBe("50 m"); expect(formatMeters(1000)).toBe("1 km"); expect(formatMeters(1500)).toBe("1.5 km");
  });
});
