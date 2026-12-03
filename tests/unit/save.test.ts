import { describe, expect, it } from "vitest";
import { defaultSave, loadSave, writeSave } from "../../src/core/save";

const store = (v: string | null) => ({ getItem: () => v });

describe("save", () => {
  it("starts fresh on missing, corrupt, or wrong-version data", () => {
    expect(loadSave(store(null))).toEqual(defaultSave());
    expect(loadSave(store("{not json"))).toEqual(defaultSave());
    expect(loadSave(store(JSON.stringify({ version: 99 })))).toEqual(defaultSave());
  });

  it("round trips and survives a failing store", () => {
    let saved = "";
    const s = { ...defaultSave(), mode: "scooter" };
    writeSave(s, { setItem: (_k, v) => { saved = v; } });
    expect(loadSave(store(saved)).mode).toBe("scooter");
    expect(() => writeSave(s, { setItem: () => { throw new Error("quota"); } })).not.toThrow();
  });
});
