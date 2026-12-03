import { describe, expect, it } from "vitest";
import { Colliders } from "../../src/props/colliders";

const tree = { x: 0, z: 0, r: 0.3, y0: 0, h: 10 };

describe("Colliders", () => {
  it("pushes a mover out to the sum of radii", () => {
    const c = new Colliders(); c.add(tree);
    const p = c.resolve(0.2, 0, 0.35, 0);
    expect(p.x).toBeCloseTo(0.65); expect(p.z).toBeCloseTo(0);
  });
  it("leaves a clear mover alone", () => {
    const c = new Colliders(); c.add(tree);
    expect(c.resolve(3, 3, 0.35, 0)).toEqual({ x: 3, z: 3 });
  });
  it("steps over low things when the feet are above them", () => {
    const c = new Colliders(); c.add({ x: 0, z: 0, r: 0.5, y0: 0, h: 0.4 });
    expect(c.resolve(0.1, 0, 0.35, 0.6)).toEqual({ x: 0.1, z: 0 });
    expect(c.resolve(0.1, 0, 0.35, 0).x).toBeGreaterThan(0.8);
  });
  it("sees colliders across cell borders and dynamic ones", () => {
    const c = new Colliders(); c.add({ x: 15.9, z: 0, r: 0.3, y0: 0, h: 5 });
    expect(c.resolve(16.2, 0, 0.35, 0).x).toBeGreaterThan(16.5);
    const d = new Colliders(); d.addDynamic((v) => v({ x: 50, z: 50, r: 0.3, y0: 0, h: 2 }));
    expect(d.resolve(50.1, 50, 0.35, 0).x).toBeCloseTo(50.65);
  });
  it("handles a mover exactly at the center", () => {
    const c = new Colliders(); c.add(tree);
    const p = c.resolve(0, 0, 0.35, 0);
    expect(Math.hypot(p.x, p.z)).toBeGreaterThan(0.6);
  });
});
