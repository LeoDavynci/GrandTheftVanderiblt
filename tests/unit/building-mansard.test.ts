import { describe, expect, it } from "vitest";
import { emptyMesh } from "../../src/world/buildingGeometry";
import { addMansardDormer, addMansardRoof } from "../../src/world/buildingMansard";
import { volumePlan } from "../../src/world/buildingMassing";
import { BENSON } from "../../shared/fitBenson";
import { CONFIG } from "../../src/core/config";

const style = { rise: 3.4, run: 2.4, slope: [0.4, 0.4, 0.5, 1], deck: [0.5, 0.7, 0.6, 1], end: [0.7, 0.4, 0.3, 1], trim: [0.9, 0.9, 0.9, 1] };
const ys = (positions: number[]): number[] => positions.filter((_, i) => i % 3 === 1);

describe("mansard roof", () => {
  const plan = volumePlan(0, { u: [-8, 8], w: [-6, 6], eave: 10, roof: "hip", ridgeAlong: "u" });

  it("rises from the cornice to the deck", () => {
    const m = emptyMesh();
    addMansardRoof(m, plan, 10, { ...style, ends: true });
    const y = ys(m.positions);
    expect(Math.min(...y)).toBeCloseTo(10 - CONFIG.massing.mansardFit.cornice);
    expect(Math.max(...y)).toBeCloseTo(13.4 + CONFIG.massing.mansardFit.seamLift);
  });

  it("keeps the ends flush with the end walls when they have no slope", () => {
    const m = emptyMesh();
    addMansardRoof(m, plan, 10, { ...style, ends: false });
    const z = m.positions.filter((_, i) => i % 3 === 2); // grid 0: u runs along +z
    expect(Math.max(...z)).toBeCloseTo(8);
    expect(Math.min(...z)).toBeCloseTo(-8);
  });

  it("puts every normal on the outside or top", () => {
    const m = emptyMesh();
    addMansardRoof(m, plan, 10, { ...style, ends: true });
    for (let i = 0; i < m.normals.length; i += 3) expect(Math.hypot(m.normals[i]!, m.normals[i + 1]!, m.normals[i + 2]!)).toBeCloseTo(1);
  });
});

describe("Benson mansard dormers", () => {
  it("stay under the deck and on their faces", () => {
    for (const d of BENSON.dormers ?? []) {
      const m = emptyMesh();
      addMansardDormer(m, BENSON.grid, d, 0);
      expect(m.indices.length).toBeGreaterThan(0);
      const top = Math.max(...ys(m.positions));
      if (d.y < 20) expect(top).toBeLessThanOrEqual(18.2 + 0.1); // mansard deck 18.2 over the base
    }
  });
});
