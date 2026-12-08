import { describe, expect, it } from "vitest";
import { CLOTH_COLORS, defaultLook, HAIR_COLORS, HAIR_STYLES, LOOK_FIELDS, LOOK_TOGGLES, normalizeLook, randomLook } from "../../src/player/character";
import { mulberry32 } from "../../src/props/ambientMath";

describe("normalizeLook", () => {
  it("fills missing fields with defaults", () => { expect(normalizeLook(undefined)).toEqual(defaultLook()); });
  it("rejects out of range and non integer palette indexes", () => {
    const l = normalizeLook({ hair: 99, cloth: -1 });
    expect(l.hair).toBe(defaultLook().hair);
    expect(l.cloth).toBe(defaultLook().cloth);
    expect(normalizeLook({ hair: 1.5 }).hair).toBe(defaultLook().hair);
  });
  it("keeps valid choices", () => {
    expect(normalizeLook({ female: true, hoodie: false, hair: HAIR_COLORS.length - 1, cloth: CLOTH_COLORS.length - 1 }))
      .toMatchObject({ female: true, hoodie: false, hair: HAIR_COLORS.length - 1, cloth: CLOTH_COLORS.length - 1 });
    const all = randomLook(mulberry32(3));
    expect(normalizeLook(all)).toEqual(all);
  });
  it("loads an old four field save with its old look and clamps new fields", () => {
    const old = normalizeLook({ female: true, hoodie: false, hair: 2, cloth: 1 });
    expect(HAIR_STYLES[old.hairStyle]!.id).toBe("long");
    expect(HAIR_STYLES[normalizeLook({ female: false }).hairStyle]!.id).toBe("short");
    expect(old.height).toBe(defaultLook().height);
    expect(normalizeLook({ build: 9, skin: -2, bag: Number.NaN }).build).toBe(defaultLook().build);
  });
  it("labels every option", () => {
    for (const f of LOOK_FIELDS) {
      expect(f.options.length).toBeGreaterThan(1);
      for (const o of f.options) expect(o.length).toBeGreaterThan(0);
      if (f.colors) expect(f.colors).toHaveLength(f.options.length);
    }
    expect(LOOK_TOGGLES.map((t) => t.key)).toEqual(["female", "hoodie"]);
  });
});
