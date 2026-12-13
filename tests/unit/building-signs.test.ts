import { describe, expect, it } from "vitest";
import { emptyMesh } from "../../src/world/buildingGeometry";
import { appendSignQuad, planSignAtlas, signFaceBasis } from "../../src/world/buildingSigns";

describe("building signs", () => {
  it("plans non-overlapping atlas UV slots with v=1 at canvas top", () => {
    const plan = planSignAtlas(5, 512, 256, 4);
    expect(plan.cols).toBe(4);
    expect(plan.rows).toBe(2);
    expect(plan.texW).toBe(2048);
    expect(plan.texH).toBe(512);
    expect(plan.rects).toHaveLength(5);
    const first = plan.rects[0]!;
    const fifth = plan.rects[4]!;
    expect(first.v1).toBeGreaterThan(first.v0);
    expect(first.v0).toBeGreaterThan(fifth.v1);
    expect(first.u1).toBeLessThan(plan.rects[1]!.u0);
  });

  it("computes viewer-right orthogonal to outward normal across orientations", () => {
    const north = signFaceBasis(0, "u", false); // +z outward, viewer faces -z, right is -x
    expect(north.normal[2]).toBeCloseTo(1, 5);
    expect(north.right[0]).toBeCloseTo(-1, 5);

    const neelyFront = signFaceBasis(59, "u", true); // -u outward at grid 59 deg
    expect(neelyFront.normal[0] * neelyFront.right[0] + neelyFront.normal[2] * neelyFront.right[2]).toBeCloseTo(0, 5);
    expect(Math.hypot(neelyFront.right[0], neelyFront.right[2])).toBeCloseTo(1, 5);
  });

  it("emits single-sided and non-mirrored two-sided quads", () => {
    const rect = planSignAtlas(1, 512, 256, 4).rects[0]!;
    const one = emptyMesh();
    appendSignQuad(one, {
      grid: 59,
      baseY: 2.6,
      sign: { u: -81.97, w: 65.85, y0: 4.62, width: 3.1, height: 0.25, flip: true, text: "NEELY AUDITORIUM", bg: "#1f1a18", fg: "#dfd5c3" },
    }, rect);
    expect(one.positions.length / 3).toBe(4);
    expect(one.indices.length / 3).toBe(2);

    const two = emptyMesh();
    appendSignQuad(two, {
      grid: 59,
      baseY: 2.6,
      sign: { u: -83.46, w: 55.74, y0: 4.35, width: 0.62, height: 2.45, axis: "w", flip: true, layout: "stacked", text: "THEATRE", bg: "#162238", fg: "#f3f1eb", twoSided: true },
    }, rect);
    expect(two.positions.length / 3).toBe(8);
    expect(two.indices.length / 3).toBe(4);
    // Opposite normals on front and back quads.
    expect(two.normals[0]!).toBeCloseTo(-two.normals[12]!, 5);
    expect(two.normals[2]!).toBeCloseTo(-two.normals[14]!, 5);
  });
});
