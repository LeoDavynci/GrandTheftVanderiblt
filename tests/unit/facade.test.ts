import { describe, expect, it } from "vitest";
import { facadeId, facadeKey } from "../../src/world/facade";

describe("facadeKey", () => {
  it("maps the spec vocabulary onto drawn textures", () => {
    expect(facadeKey("brick_red", "white_column")).toEqual({ wall: "brick_red", trim: "white" });
    expect(facadeKey("concrete", "glass")).toEqual({ wall: "concrete", trim: "glass" });
    expect(facadeKey("brick_red_dark", "limestone")).toEqual({ wall: "brick_red_dark", trim: "stone" });
  });
  it("falls back to red brick with stone trim for unknown values", () => {
    expect(facadeId(facadeKey("weird", "thing"))).toBe("brick_red/stone");
  });
});
