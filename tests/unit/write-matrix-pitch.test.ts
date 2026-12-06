import { describe, expect, it } from "vitest";
import { writeMatrix } from "../../src/props/instanceLod";

// Row-vector layout: rows 0, 1, 2 are the local x, up and forward axes.
const rows = (m: Float32Array) => [[m[0]!, m[1]!, m[2]!], [m[4]!, m[5]!, m[6]!], [m[8]!, m[9]!, m[10]!]];

describe("writeMatrix pitch", () => {
  it("is the plain yaw matrix at zero pitch", () => {
    const a = new Float32Array(16), b = new Float32Array(16);
    writeMatrix(a, 0, 1, 2, 3, 0.7, 1, 1, 1);
    writeMatrix(b, 0, 1, 2, 3, 0.7, 1, 1, 1, 0);
    expect([...a]).toEqual([...b]);
    expect(rows(a)[2]![1]).toBeCloseTo(0); // forward stays level
  });
  it("tips forward straight up at 90 degrees and keeps the axes perpendicular", () => {
    const m = new Float32Array(16);
    writeMatrix(m, 0, 0, 0, 0, 1.2, 1, 1, 1, Math.PI / 2);
    const [x, y, z] = rows(m) as [number[], number[], number[]];
    expect(z[1]).toBeCloseTo(1);
    const dot = (a: number[], b: number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
    expect(dot(x, y)).toBeCloseTo(0);
    expect(dot(y, z)).toBeCloseTo(0);
    expect(dot(x, z)).toBeCloseTo(0);
  });
});
