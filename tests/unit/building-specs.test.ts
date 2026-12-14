import { describe, expect, it } from "vitest";
import { coverage, FAMILY, LANDMARKS, specFor, zoneOf, type BuildingInput } from "../../shared/buildingSpecs";
import { STUDIO_ART } from "../../shared/fitStudioArt";

const b = (o: Partial<BuildingInput>): BuildingInput => ({ id: "way/1", area: 500, lat: 36.145, lon: -86.805, ...o });

describe("specFor", () => {
  it("uses the landmark recipe by exact name", () => {
    const s = specFor(b({ name: "Kirkland Hall", type: "university" }));
    expect(s.source).toBe("landmark");
    expect(s.family).toBe("F1");
    expect(s.parts).toContain("P20");
  });
  it("does not let an older id override hide the Studio Art Center fit", () => {
    const s = specFor(b({ id: "relation/10033309", name: "E. Bronson Ingram Studio Art Center" }));
    expect(s.massing).toBe(STUDIO_ART);
  });
  it("sends tiny footprints to the shed family", () => {
    expect(specFor(b({ area: 30 })).family).toBe("F10");
  });
  it("applies name and type rules before zone rules", () => {
    expect(specFor(b({ name: "West Garage" })).family).toBe("F6");
    expect(specFor(b({ type: "house" })).family).toBe("F7");
    expect(specFor(b({ name: "Sigma Chi House", type: "yes" })).family).toBe("F7");
    expect(specFor(b({ type: "retail" })).family).toBe("F9");
  });
  it("falls back to zone for unnamed generic buildings", () => {
    expect(specFor(b({ type: "yes", lat: 36.142, lon: -86.798 })).family).toBe("F2"); // Peabody
    expect(specFor(b({ type: "yes" })).family).toBe("F3"); // core, large
    expect(specFor(b({ type: "yes", lat: 36.15, lon: -86.79, area: 200 })).family).toBe("F7"); // city, small
  });
  it("honors OSM levels and roof shape over family defaults", () => {
    const s = specFor(b({ type: "yes", levels: 7, roofShape: "hipped" }));
    expect(s.levels).toBe(7);
    expect(s.roof).toBe("hip");
  });
  it("flags buildings with no reference photos", () => {
    expect(specFor(b({ name: "VA Medical Center" })).needsPhoto).toBe(true);
    expect(specFor(b({ name: "Kirkland Hall" })).needsPhoto).toBe(false);
  });
});

describe("coverage", () => {
  it("reports inputs with no spec", () => {
    const inputs = [b({ id: "way/1" }), b({ id: "way/2" })];
    const c = coverage(inputs, [specFor(inputs[0]!)]);
    expect(c.missingSpec).toEqual(["way/2"]);
  });
  it("every landmark and family default is internally consistent", () => {
    for (const lm of Object.values(LANDMARKS)) expect(FAMILY[lm.family]).toBeDefined();
    for (const f of Object.values(FAMILY)) expect(f.levels * f.floorHeight).toBeGreaterThan(0);
  });
});

describe("zoneOf", () => {
  it("places Peabody east of 21st Ave and the core west of it", () => {
    expect(zoneOf(36.1425, -86.7993)).toBe("peabody");
    expect(zoneOf(36.148, -86.803)).toBe("core");
    expect(zoneOf(36.155, -86.78)).toBe("city");
  });
});
