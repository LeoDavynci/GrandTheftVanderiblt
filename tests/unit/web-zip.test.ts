import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { webKind, zipVelocity } from "../../src/player/funMoves";
import { Colliders } from "../../src/props/colliders";

const S = CONFIG.funMode.swing;

describe("web zip and swing", () => {
  it("level, low and slightly high anchors zip, taller ones swing", () => {
    expect(webKind(0, 0, 10)).toBe("zip");
    expect(webKind(-5, 0, 10)).toBe("zip");
    expect(webKind(S.zipMaxAboveFeet - 0.1, 0, 10)).toBe("zip");
    expect(webKind(S.zipMaxAboveFeet + 0.1, 0, 10)).toBe("swing");
    expect(webKind(30, 0, S.range + 5)).toBe("zip"); // a tall target out of swing range is a boost
  });
  it("zip aims at zipSpeed, adds lift, and a low target never dives steeper than the cap", () => {
    const v = zipVelocity({ x: 0, y: 1, z: 0 }, { x: 10, y: -30, z: 0 });
    expect(Math.hypot(v.x, v.y - S.zipLift, v.z)).toBeCloseTo(S.zipSpeed);
    expect((v.y - S.zipLift) / v.x).toBeCloseTo(-S.zipMaxDive);
    const up = zipVelocity({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 8 });
    expect(up.z).toBeCloseTo(S.zipSpeed);
  });
});

describe("Colliders.rayHit", () => {
  const c = new Colliders();
  c.add({ x: 10, z: 0, r: 0.2, y0: 0, h: 8 });
  c.add({ x: 20, z: 0, r: 0.2, y0: 0, h: 1 }); // bench: too short
  it("hits a tree trunk straight ahead, with aim assist for a near miss", () => {
    const h = c.rayHit({ x: 0, y: 2, z: 0 }, { x: 1, y: 0, z: 0 }, 40, 1, 2.5)!;
    expect(h.x).toBeCloseTo(9.8);
    expect(h.nx).toBeCloseTo(-1);
    expect(c.rayHit({ x: 0, y: 2, z: 0.8 }, { x: 1, y: 0, z: 0 }, 40, 1, 2.5)).not.toBeNull();
    expect(c.rayHit({ x: 0, y: 2, z: 3 }, { x: 1, y: 0, z: 0 }, 40, 1, 2.5)).toBeNull();
  });
  it("ignores short props and hits above the top", () => {
    expect(c.rayHit({ x: 12, y: 0.5, z: 0 }, { x: 1, y: 0, z: 0 }, 40, 1, 2.5)).toBeNull();
    expect(c.rayHit({ x: 0, y: 20, z: 0 }, { x: 1, y: 0, z: 0 }, 40, 1, 2.5)).toBeNull();
  });
});
