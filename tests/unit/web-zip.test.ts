import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { webKind, zipCatchDamp, zipLaunch } from "../../src/player/funMoves";
import { Colliders } from "../../src/props/colliders";

const S = CONFIG.funMode.swing;

describe("web zip and swing", () => {
  it("aiming at or below the character horizontal plane zips, looking up above it swings", () => {
    const plane = CONFIG.student.height;
    expect(webKind(10, 0, 0)).toBe("zip");
    expect(webKind(10, 0, -0.3)).toBe("zip");
    expect(webKind(plane, 0, 0.2)).toBe("zip");
    expect(webKind(plane + 0.1, 0, 0.2)).toBe("swing");
    expect(webKind(25, 20, 0.2)).toBe("swing");
    expect(webKind(21, 20, 0.2)).toBe("zip");
  });
  it("zip fling is a ballistic arc that lands on the anchor plus aimUp", () => {
    const g = S.gravity, from = { x: 0, y: 1, z: 0 }, to = { x: 20, y: 6, z: 5 };
    const { v, sec } = zipLaunch(from, to, g);
    expect(sec).toBeCloseTo(Math.hypot(20, 5 + S.zip.aimUp, 5) / S.zip.speed);
    expect(from.x + v.x * sec).toBeCloseTo(to.x);
    expect(from.z + v.z * sec).toBeCloseTo(to.z);
    expect(from.y + v.y * sec - 0.5 * g * sec * sec).toBeCloseTo(to.y + S.zip.aimUp);
  });
  it("zip flight time is clamped for very near and very far anchors", () => {
    expect(zipLaunch({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, 20).sec).toBe(S.zip.minSec);
    expect(zipLaunch({ x: 0, y: 0, z: 0 }, { x: 500, y: 0, z: 0 }, 20).sec).toBe(S.zip.maxSec);
  });
  it("the catch bleeds speed off before the fling", () => {
    let v = { x: 10, y: -5, z: 0 };
    for (let i = 0; i < 10; i++) v = zipCatchDamp(v, 1 / 60);
    expect(Math.hypot(v.x, v.y)).toBeLessThan(Math.hypot(10, 5) * 0.3);
    expect(v.x).toBeGreaterThan(0);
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
