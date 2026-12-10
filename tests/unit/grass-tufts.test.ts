import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { emptyMesh } from "../../src/world/buildingGeometry";
import { addGrassTuft } from "../../src/world/grassTufts";

describe("grass tufts", () => {
  const spec = { x: 3, y: 10, z: -2, height: 0.6, radius: 0.4, seed: 5 };

  it("makes three faces per blade within the tuft height and spread", () => {
    const m = emptyMesh();
    addGrassTuft(m, spec);
    expect(m.indices.length).toBe(CONFIG.grassTufts.blades * 3 * 3);
    for (let i = 0; i < m.positions.length; i += 3) {
      const x = m.positions[i]!, y = m.positions[i + 1]!, z = m.positions[i + 2]!;
      expect(y).toBeGreaterThanOrEqual(spec.y - 0.05);
      expect(y).toBeLessThanOrEqual(spec.y + spec.height + 1e-9);
      expect(Math.hypot(x - spec.x, z - spec.z)).toBeLessThan(spec.radius + CONFIG.grassTufts.lean * spec.height * 1.4 + 0.1);
    }
  });

  it("is deterministic per seed and colours dry tufts differently", () => {
    const a = emptyMesh(), b = emptyMesh(), dry = emptyMesh();
    addGrassTuft(a, spec);
    addGrassTuft(b, spec);
    addGrassTuft(dry, { ...spec, dry: true });
    expect(a.positions).toEqual(b.positions);
    expect(dry.colors[0]).not.toBeCloseTo(a.colors[0]!, 3);
  });
});
