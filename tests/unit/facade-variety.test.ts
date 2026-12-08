import { describe, expect, it } from "vitest";
import { blankColumn, varietyFor } from "../../shared/facadeVariety";
import { VANDERBILT_IDS } from "../../shared/vanderbiltIds";
import { CONFIG } from "../../src/core/config";
import { facadeKey } from "../../src/world/facade";

const spec = (id: string, family: "F7" | "F9" = "F7") => ({ id, family, source: "zone" as const });

describe("facade variety", () => {
  it("is stable and varied, and every wall it picks can be drawn", () => {
    const walls = new Set<string>();
    for (let i = 0; i < 200; i++) for (const [family, area] of [["F7", 100], ["F9", 800], ["F9", 3000]] as const) {
      const v = varietyFor(spec(`way/${i}`, family), area)!;
      expect(v).toEqual(varietyFor(spec(`way/${i}`, family), area));
      for (const wall of [v.wall, v.groundWall]) if (wall) {
        walls.add(wall);
        const key = facadeKey(wall, "stone");
        expect(key.wall).toBe(wall);
        expect(CONFIG.facade.palette[key.wall as keyof typeof CONFIG.facade.palette]).toBeDefined();
        expect(CONFIG.facadeStyles.window[key.style as keyof typeof CONFIG.facadeStyles.window]).toBeDefined();
      }
    }
    expect(walls.size).toBeGreaterThanOrEqual(9);
  });
  it("leaves some window columns solid, but most glazed", () => {
    const blank = Array.from({ length: 400 }, (_, i) => blankColumn(i * 3.6, 10)).filter(Boolean).length;
    expect(blank).toBeGreaterThan(40);
    expect(blank).toBeLessThan(180);
  });
  it("leaves Vanderbilt buildings and hand fits alone", () => {
    expect(varietyFor(spec([...VANDERBILT_IDS][0]!), 100)).toBeUndefined();
    expect(varietyFor({ ...spec("way/1"), source: "landmark" }, 100)).toBeUndefined();
  });
});

describe("seen wall colours", () => {
  it("override the rule for a building that was looked at", () => {
    expect(varietyFor({ id: "way/544658959", source: "type", family: "F9", name: "" }, 900)?.wall).toBe("var_mid_buff");
  });
});
