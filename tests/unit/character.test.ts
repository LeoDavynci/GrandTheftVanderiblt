import { describe, expect, it } from "vitest";
import { CLOTH_COLORS, defaultLook, HAIR_COLORS, normalizeLook } from "../../src/player/character";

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
      .toEqual({ female: true, hoodie: false, hair: HAIR_COLORS.length - 1, cloth: CLOTH_COLORS.length - 1 });
  });
});
