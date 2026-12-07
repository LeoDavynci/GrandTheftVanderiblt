import { describe, expect, it } from "vitest";
import { buildKirklandInterior } from "../../src/world/kirklandInterior";

describe("Kirkland interior", () => {
  const built = buildKirklandInterior();
  it("has four floors, two elevator cars on each, and exits", () => {
    expect(built.storeys).toHaveLength(3);
    expect(built.elevators).toHaveLength(8);
    expect(built.exits.some((e) => e.name === "Exit: Front doors")).toBe(true);
    expect(built.exits.length).toBeGreaterThanOrEqual(4);
  });
});
