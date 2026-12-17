import { describe, expect, it } from "vitest";
import { resetKeys, setKey } from "../../src/ui/menus";
import { defaultFun } from "../../src/core/save";

describe("web swing keys", () => {
  it("setKey rebinds one toy without mutating input", () => {
    const d = defaultFun(), f = setKey(d, "dive", "KeyZ");
    expect(f.keys.dive).toBe("KeyZ");
    expect(f.keys.glider).toBe(d.keys.glider);
    expect(d.keys.dive).toBe(defaultFun().keys.dive);
  });
  it("resetKeys restores the default keys", () => {
    expect(resetKeys(setKey(defaultFun(), "dive", "KeyZ")).keys).toEqual(defaultFun().keys);
  });
});
