import { describe, expect, it } from "vitest";
import {
  buildPoly, chooseNext, findChatPairs, legSwing, nearbyPolys, partMatrix, polyAt, separationPush, sidestepTarget,
} from "../../src/props/crowdMath";
import { writeMatrix } from "../../src/props/instanceLod";

const line = buildPoly([[0, 0], [0, 10], [10, 10]]); // north 10 m, then east 10 m

describe("polyline walking", () => {
  it("measures length and finds points and yaw (north is 0, east is +90 deg)", () => {
    expect(line.len).toBe(20);
    expect(polyAt(line, 5, 1)).toMatchObject({ x: 0, z: 5, yaw: 0 });
    const b = polyAt(line, 15, 1);
    expect(b.x).toBeCloseTo(5); expect(b.yaw).toBeCloseTo(Math.PI / 2);
  });
  it("reverses heading when walking backwards and clamps s", () => {
    expect(Math.abs(polyAt(line, 5, -1).yaw)).toBeCloseTo(Math.PI);
    expect(polyAt(line, 99, 1)).toMatchObject({ x: 10, z: 10 });
  });
  it("finds polylines near a point by bounding box", () => {
    expect(nearbyPolys([line, buildPoly([[500, 500], [510, 500]])], 2, 2, 20)).toEqual([0]);
  });
  it("joins a polyline that starts or ends at the same node, else null", () => {
    const a = buildPoly([[0, 0], [10, 0]]), b = buildPoly([[11, 0], [11, 20]]), c = buildPoly([[30, 0], [11.5, 0]]);
    expect(chooseNext([a, b], 0, true, 3, 0)).toEqual({ poly: 1, s: 0, dir: 1 });
    expect(chooseNext([a, c], 0, true, 3, 0)).toEqual({ poly: 1, s: c.len, dir: -1 });
    expect(chooseNext([a, b], 0, false, 3, 0)).toBeNull();
  });
});

describe("separation", () => {
  const live = [true, true, true];
  it("pushes neighbours apart and ignores far ones", () => {
    const p = separationPush(0, [0, 0.5, 50], [0, 0, 0], live, 1);
    expect(p.x).toBeLessThan(0); expect(p.z).toBeCloseTo(0);
    expect(separationPush(2, [0, 0.5, 50], [0, 0, 0], live, 1)).toEqual({ x: 0, z: 0 });
  });
  it("skips dead slots and splits stacked students", () => {
    expect(separationPush(0, [0, 0.2], [0, 0], [true, false], 1)).toEqual({ x: 0, z: 0 });
    expect(separationPush(0, [0, 0], [0, 0], [true, true], 1).x).toBe(1);
    expect(separationPush(1, [0, 0], [0, 0], [true, true], 1).x).toBe(-1);
  });
});

describe("sidestep", () => {
  it("moves a student sideways when a fast mover heads at them", () => {
    const r = sidestepTarget(0.2, 3, 0, 0, 0, 6, 7, 3.5, 1.6); // mover heads north, student just east of the line
    expect(r.x).toBeGreaterThan(0); expect(r.z).toBeCloseTo(0);
    expect(sidestepTarget(-0.2, 3, 0, 0, 0, 6, 7, 3.5, 1.6).x).toBeLessThan(0);
  });
  it("does nothing when slow, behind, far or already clear", () => {
    expect(sidestepTarget(0.2, 3, 0, 0, 0, 2, 7, 3.5, 1.6)).toEqual({ x: 0, z: 0 });
    expect(sidestepTarget(0.2, -3, 0, 0, 0, 6, 7, 3.5, 1.6)).toEqual({ x: 0, z: 0 });
    expect(sidestepTarget(0.2, 30, 0, 0, 0, 6, 7, 3.5, 1.6)).toEqual({ x: 0, z: 0 });
    expect(sidestepTarget(5, 3, 0, 0, 0, 6, 7, 3.5, 1.6)).toEqual({ x: 0, z: 0 });
  });
  it("steps further the closer the mover is", () => {
    expect(sidestepTarget(0.2, 1, 0, 0, 0, 6, 7, 3.5, 1.6).x).toBeGreaterThan(sidestepTarget(0.2, 5, 0, 0, 0, 6, 7, 3.5, 1.6).x);
  });
});

describe("chat pairs", () => {
  it("pairs only close, eligible students and uses each once", () => {
    const xs = [0, 1, 1.5, 40], zs = [0, 0, 0, 0];
    expect(findChatPairs(xs, zs, [true, true, true, true], 2, 1, () => 0)).toEqual([[0, 1]]);
    expect(findChatPairs(xs, zs, [true, false, true, true], 2, 1, () => 0)).toEqual([[0, 2]]);
    expect(findChatPairs(xs, zs, [true, true, true, true], 2, 0.5, () => 0.9)).toEqual([]);
  });
});

describe("leg swing and matrices", () => {
  it("scales swing with speed and is zero at rest", () => {
    expect(legSwing(Math.PI / 2, 0, 2, 0.6)).toBe(0);
    expect(legSwing(Math.PI / 2, 2, 2, 0.6)).toBeCloseTo(0.6);
    expect(legSwing(Math.PI / 2, 9, 2, 0.6)).toBeCloseTo(0.6);
  });
  it("matches writeMatrix at zero swing", () => {
    const a = new Float32Array(16), b = new Float32Array(16);
    partMatrix(a, 0, 1, 2, 3, 0.7, 0, 1.1, 1.2, 1.3); writeMatrix(b, 0, 1, 2, 3, 0.7, 1.1, 1.2, 1.3);
    a.forEach((v, k) => expect(v).toBeCloseTo(b[k]!, 5));
  });
  it("swings a hanging foot forward along the heading", () => {
    const m = new Float32Array(16), yaw = Math.PI / 2; // facing east
    partMatrix(m, 0, 0, 0, 0, yaw, 0.5, 1, 1, 1);
    // foot at local (0, -1, 0): row 1 times -1
    expect(-m[4]!).toBeGreaterThan(0.4); // +x, forward for an east-facing walker
    expect(m[5]!).toBeCloseTo(Math.cos(0.5));
  });
});
