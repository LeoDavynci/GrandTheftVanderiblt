import { describe, expect, it } from "vitest";
import { mergeShadowData } from "../../src/world/buildings";

describe("building shadow proxy", () => {
  it("offsets each part's indices past the earlier vertices", () => {
    const tri = { positions: [0, 0, 0, 1, 0, 0, 0, 1, 0], normals: [0, 0, 1, 0, 0, 1, 0, 0, 1], indices: [0, 1, 2] };
    const out = mergeShadowData([tri, tri]);
    expect(out.indices).toEqual([0, 1, 2, 3, 4, 5]);
    expect(out.positions).toHaveLength(18);
    expect(out.normals).toHaveLength(18);
  });
});
