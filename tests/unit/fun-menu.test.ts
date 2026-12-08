import { describe, expect, it } from "vitest";
import { applyToggle, resetKeys, setKey } from "../../src/ui/menus";
import { defaultFun } from "../../src/core/save";

describe("fun menu logic", () => {
  it("toggles master and toys without mutating input", () => {
    const f = defaultFun();
    expect(applyToggle(f, "enabled", false).enabled).toBe(false);
    expect(applyToggle(f, "glider", false).toys.glider).toBe(false);
    expect(applyToggle(f, "glider", false).toys.swing).toBe(true);
    expect(!f.enabled && f.toys.glider).toBe(true); // Fun Mode starts off
  });
  it("setKey rebinds one toy", () => {
    const f = setKey(defaultFun(), "charge", "KeyZ");
    expect(f.keys.charge).toBe("KeyZ");
    expect(f.keys.glider).toBe(defaultFun().keys.glider);
  });
  it("resetKeys restores keys and keeps toggles", () => {
    const f = resetKeys(applyToggle(setKey(defaultFun(), "charge", "KeyZ"), "swing", false));
    expect(f.keys).toEqual(defaultFun().keys);
    expect(f.toys.swing).toBe(false);
  });
});
