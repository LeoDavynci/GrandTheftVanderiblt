import { describe, expect, it } from "vitest";
import { defaultFun, defaultSave, funSettings, loadSave } from "../../src/core/save";
import type { SaveData } from "../../src/core/save";
import { keyLabel } from "../../src/core/input";

const withFun = (fun: unknown): SaveData => ({ ...defaultSave(), settings: { ...defaultSave().settings, fun: fun as SaveData["settings"]["fun"] } });

describe("funSettings", () => {
  it("old save without fun resolves to defaults", () => {
    const old = JSON.stringify({ version: 1, settings: { sensitivity: 1, volume: 0.5, firstPerson: false } });
    expect(funSettings(loadSave({ getItem: () => old }))).toEqual(defaultFun());
    expect(defaultFun().keys.doubleJump).toBeNull();
  });
  it("partial block fills the rest", () => {
    const f = funSettings(withFun({ toys: { swing: false }, keys: { glider: "KeyG" } }));
    expect(f.toys.swing).toBe(true); // an old save that switched a toy off gets it back
    expect(f.toys.glider).toBe(true);
    expect(f.keys.glider).toBe("KeyG");
    expect(f.keys.swing).toBe("KeyR");
  });
  it("explicit null key is kept", () => {
    expect(funSettings(withFun({ keys: { swing: null } })).keys.swing).toBeNull();
  });
});

describe("keyLabel", () => {
  it("labels", () => {
    const c: [string, string][] = [["ShiftLeft", "L Shift"], ["ShiftRight", "R Shift"], ["ControlLeft", "L Ctrl"], ["ControlRight", "R Ctrl"], ["AltLeft", "L Alt"], ["AltRight", "R Alt"], ["Mouse0", "Left click"], ["Space", "Space"], ["KeyR", "R"], ["Digit1", "1"], ["Numpad1", "Num 1"], ["ArrowUp", "Up"], ["ArrowDown", "Down"], ["ArrowLeft", "Left"], ["ArrowRight", "Right"], ["F5", "F5"]];
    for (const [k, v] of c) expect(keyLabel(k)).toBe(v);
  });
});
