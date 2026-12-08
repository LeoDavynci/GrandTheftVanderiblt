import { describe, expect, it } from "vitest";
import { faceCamera, writeMatrix } from "../../src/props/instanceLod";

describe("far tree blobs", () => {
  it("turns to the camera and keeps scale and position", () => {
    const m = new Float32Array(16);
    writeMatrix(m, 0, 10, 2, 0, 1.3, 4, 9, 4);
    faceCamera(m, 1, { x: 110, y: 0, z: 0 }); // camera due east
    expect(m[8]).toBeCloseTo(4); // local z now points east
    expect(m[10]).toBeCloseTo(0);
    expect([m[5], m[12], m[13]]).toEqual([9, 10, 2]);
  });
});
