import { describe, expect, it } from "vitest";
import { chunkName, chunkOf, chunkOrigin, toLatLon, toLocal } from "../../shared/coords";
import { ORIGIN } from "../../shared/world";

describe("coords", () => {
  it("origin maps to (0, 0)", () => {
    const p = toLocal(ORIGIN);
    expect(Math.abs(p.x)).toBeLessThan(1e-6);
    expect(Math.abs(p.z)).toBeLessThan(1e-6);
  });

  it("north and east are +z and +x, at about 111 km per degree of latitude", () => {
    const n = toLocal({ lat: ORIGIN.lat + 0.001, lon: ORIGIN.lon });
    expect(n.z).toBeGreaterThan(110);
    expect(n.z).toBeLessThan(112.5);
    expect(Math.abs(n.x)).toBeLessThan(0.5); // small grid convergence
    expect(toLocal({ lat: ORIGIN.lat, lon: ORIGIN.lon + 0.001 }).x).toBeGreaterThan(80);
  });

  it("round trips within 1 cm", () => {
    for (const lat of [36.139, 36.1447, 36.151]) {
      for (const lon of [-86.812, -86.8027, -86.794]) {
        const back = toLatLon(toLocal({ lat, lon }));
        const m = Math.hypot((back.lat - lat) * 111_000, (back.lon - lon) * 90_000);
        expect(m).toBeLessThan(0.01);
      }
    }
  });

  it("chunk ids floor correctly, including negatives", () => {
    expect(chunkOf({ x: 0, z: 0 })).toEqual({ cx: 0, cz: 0 });
    expect(chunkOf({ x: 127.9, z: 128 })).toEqual({ cx: 0, cz: 1 });
    expect(chunkOf({ x: -0.1, z: -128.1 })).toEqual({ cx: -1, cz: -2 });
    expect(chunkOrigin({ cx: -1, cz: 2 })).toEqual({ x: -128, z: 256 });
    expect(chunkName({ cx: -1, cz: 2 })).toBe("chunk_-1_2");
  });
});
