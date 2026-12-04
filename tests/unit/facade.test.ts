import { describe, expect, it } from "vitest";
import { facadeId, facadeKey } from "../../src/world/facade";

describe("facadeKey", () => {
  it("maps the spec vocabulary onto drawn textures", () => {
    expect(facadeKey("brick_red", "white_column")).toEqual({ wall: "brick_red", trim: "white", style: "punched" });
    expect(facadeKey("concrete", "glass")).toEqual({ wall: "concrete", trim: "glass", style: "ribbon" });
    expect(facadeKey("brick_red_dark", "limestone")).toEqual({ wall: "brick_red_dark", trim: "stone", style: "punched" });
  });
  it("picks the window style from the family and normalises trim", () => {
    expect(facadeKey("brick_red_dark", "limestone", "F1").style).toBe("gothic");
    expect(facadeKey("brick_rect", "limestone", "F1")).toEqual({ wall: "brick_rect", trim: "white", style: "rect" });
    expect(facadeKey("brick_red", "white_column", "F2")).toEqual({ wall: "brick_red", trim: "stone", style: "arch" });
    expect(facadeKey("brick_red", "brick_red", "F7")).toEqual({ wall: "brick_red", trim: "white", style: "house" });
    expect(facadeKey("concrete", "white_column", "F6").trim).toBe("stone");
    expect(facadeKey("brick_red", "concrete", "F9").style).toBe("punched");
    expect(facadeId(facadeKey("concrete", "glass", "F4"))).toBe("concrete/glass/ribbon");
  });
  it("falls back to red brick with stone trim for unknown values", () => {
    expect(facadeId(facadeKey("weird", "thing"))).toBe("brick_red/stone");
  });
});

import { bayStyles } from "../../src/world/facade";
describe("bayStyles", () => {
  it("is deterministic and covers every bay cell", () => {
    expect(bayStyles(5)).toEqual(bayStyles(5));
    expect(bayStyles(5)).toHaveLength(4);
  });
  it("lights only some windows across many tiles", () => {
    const lit = Array.from({ length: 200 }, (_, i) => bayStyles(i)).flat().filter((s) => s.lit).length;
    expect(lit).toBeGreaterThan(200 * 4 * 0.4);
    expect(lit).toBeLessThan(200 * 4 * 0.7);
  });
});
