import { describe, expect, it } from "vitest";
import { osmToBuildings } from "../../tools/build/buildings";
import { ORIGIN } from "../../shared/world";

const sq = (d: number, s: number, rev = false) => {
  const c = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]].map(([a, b]) => ({ lat: ORIGIN.lat + d + b! * s, lon: ORIGIN.lon + d + a! * s }));
  return rev ? c.reverse() : c;
};

describe("osmToBuildings relations", () => {
  it("makes one building per outer ring with the courtyard as a clockwise hole", () => {
    const rel = { type: "relation", id: 7, tags: { building: "yes", name: "Quad", "building:levels": "4" },
      members: [{ role: "outer", geometry: sq(0, 0.001, true) }, { role: "inner", geometry: sq(0.0003, 0.0003) }] };
    const [b] = osmToBuildings([rel]);
    expect(b!.id).toBe("relation/7");
    expect(b!.height).toBe(14);
    expect(b!.holes).toHaveLength(1);
    const area = (r: [number, number][]) => r.reduce((s, [x, z], i) => { const [x2, z2] = r[(i + 1) % r.length]!; return s + (x * z2 - x2 * z); }, 0);
    expect(area(b!.footprint)).toBeGreaterThan(0); // outer counter-clockwise
    expect(area(b!.holes![0]!)).toBeLessThan(0);   // hole clockwise
  });
  it("keeps ways working", () => {
    const [b] = osmToBuildings([{ type: "way", id: 1, tags: { building: "yes" }, geometry: sq(0, 0.001) }]);
    expect(b!.id).toBe("way/1");
  });
});
