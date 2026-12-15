import { describe, expect, it } from "vitest";
import { applyToggle, resetKeys, setKey } from "../../src/ui/menus";
import { defaultFun } from "../../src/core/save";

describe("fun menu logic", () => {
  it("toggles toys without mutating input", () => {
    const f = defaultFun();
    expect(applyToggle(f, "glider", false).toys.glider).toBe(false);
    expect(applyToggle(f, "glider", false).toys.swing).toBe(true);
    expect(f.toys.glider).toBe(true);
  });
  it("setKey rebinds one toy", () => {
    const f = setKey(defaultFun(), "dive", "KeyZ");
    expect(f.keys.dive).toBe("KeyZ");
    expect(f.keys.glider).toBe(defaultFun().keys.glider);
  });
  it("resetKeys restores keys and keeps toggles", () => {
    const f = resetKeys(applyToggle(setKey(defaultFun(), "dive", "KeyZ"), "swing", false));
    expect(f.keys).toEqual(defaultFun().keys);
    expect(f.toys.swing).toBe(false);
  });
});
