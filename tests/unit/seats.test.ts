import { describe, expect, it } from "vitest";
import type { Massing } from "../../shared/buildingSpecs";
import { MAYFIELD_LODGES } from "../../shared/mayfieldFit";
import { BEDROOMS, LODGE } from "../../shared/mayfieldInteriorPlan";
import { CONFIG } from "../../src/core/config";
import { buildMayfieldLodge } from "../../src/world/mayfieldInterior";
import { massingSeats } from "../../src/world/outdoorSeats";

const F = CONFIG.furniture;
const flat = () => 10;

describe("Mayfield seats", () => {
  it("gives every lodge its desk chairs, living room seats and a toilet on both floors", () => {
    for (const info of MAYFIELD_LODGES) {
      const seats = buildMayfieldLodge(info).build.seats!;
      expect(seats.filter((s) => s.kind === "chair")).toHaveLength(BEDROOMS.length + 5);
      expect(seats.filter((s) => s.kind === "toilet").map((s) => s.y).sort()).toEqual([0, LODGE.storey]);
    }
  });

  it("turns seats with the lodge: the toilet faces off its tank, and a mirrored dining chair faces the other way", () => {
    for (const hand of ["T", "M"] as const) {
      const seats = buildMayfieldLodge(MAYFIELD_LODGES.find((l) => l.hand === hand)!).build.seats!;
      expect(Math.cos(seats.find((s) => s.kind === "toilet")!.yaw)).toBeCloseTo(1); // +b is north on grid 0
      expect(Math.sin(seats.filter((s) => s.kind === "chair").at(-1)!.yaw)).toBeCloseTo(hand === "T" ? 1 : -1); // +a is east, or west mirrored
    }
  });
});

describe("outdoor seats", () => {
  const mass = (extra: Partial<Massing>): Massing => ({ grid: 0, volumes: [], ...extra });

  it("seats a chair either side of a patio table, facing it", () => {
    const seats = massingSeats(mass({ patioTables: [{ u: 0, w: 0, y: 0.5, tone: "iron" }] }), 10, flat);
    expect(seats.map((s) => s.y)).toEqual([10.5, 10.5]);
    for (const s of seats) {
      expect(Math.sin(s.yaw) * s.x + Math.cos(s.yaw) * s.z).toBeLessThan(0);
      expect(Math.hypot(s.x, s.z)).toBeCloseTo(CONFIG.massing.patioTable.chairOffset);
    }
  });

  it("gives a café table its four seats", () => {
    expect(massingSeats(mass({ patioTables: [{ u: 0, w: 0, y: 0, tone: "iron", shade: "teal" }] }), 10, flat)).toHaveLength(4);
  });

  it("spaces sitters along a bench and keeps their feet on the ground", () => {
    const seats = massingSeats(mass({ slabs: [{ u: [0, 2], w: [0, 0.4], h: 0.45, onGround: true, sit: { face: "-w" } }] }), 0, flat);
    expect(seats).toHaveLength(Math.floor(2 / F.outdoorSeatSpacing));
    for (const s of seats) {
      expect(s.y).toBeCloseTo(10);
      expect(s.height).toBeCloseTo(0.45);
      expect(Math.cos(s.yaw)).toBeCloseTo(0);
      expect(Math.sin(s.yaw)).toBeCloseTo(-1);
    }
  });

  it("puts each bleacher row's feet on the row below", () => {
    const rows = [1, 2, 3].map((i) => ({ u: [0, 1] as [number, number], w: [i, i + 0.8] as [number, number], h: 0.45 * i, onGround: true as const, sit: { face: "-w" as const, height: 0.45 } }));
    const floors = massingSeats(mass({ slabs: rows }), 0, flat).map((s) => Math.round((s.y - 10) * 100) / 100);
    expect([...new Set(floors)]).toEqual([0, 0.45, 0.9]);
  });
});
