import { describe, expect, it } from "vitest";
import earcut from "earcut";
import { specFor } from "../../shared/buildingSpecs";
import { FEATHERINGILL } from "../../shared/fitFeatheringill";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../../src/core/config";
import { addCourtFinish } from "../../src/world/buildingCafe";
import { emptyMesh } from "../../src/world/buildingGeometry";
import { inTreeClearing } from "../../src/props/treeClearings";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";
import { planBuildingEntrances, walkingDoor } from "../../src/world/buildingEntrances";

const id = "way/178414029";
const name = "Featheringill / Jacobs Hall";
const spec = specFor({ id, name, area: 5000, lat: 36.14489, lon: -86.80314 });
const base = 3.67;
const at = (u: number, w: number) => gridPoint(FEATHERINGILL.grid, u, w);
const floorAt = buildingWalkSurfaces([{ id, name, footprint: [at(-370, -39)], height: 27 }],
  new Map([[id, spec]]), () => base);

describe("Featheringill and Jacobs Hall", () => {
  it("meets each door at the height of its actual exterior landing", () => {
    expect(spec.massing).toBe(FEATHERINGILL);
    const doors = planBuildingEntrances({ id, name, massing: spec.massing }, base, [], () => base);
    expect(doors).toHaveLength(9);
    for (const door of doors) {
      const x = door.x + door.nx, z = door.z + door.nz;
      const y = floorAt(x, z);
      expect(y).toBeCloseTo(door.y);
      expect(walkingDoor(doors, { x, y, z })).toBe(door);
    }
  });

  it("runs the café ramp against the north wall with no front steps", () => {
    const ramp = FEATHERINGILL.ramps!.find(r => r.axis === "w" && r.w[1] === 19)!;
    expect(ramp.u[0]).toBe(-367.3);
    expect(FEATHERINGILL.stairs!.some(s => s.u === -360.8)).toBe(false);
    for (let w = 4; w <= 19; w++) {
      expect(floorAt(...at(-366.3, w))).toBeCloseTo(base + 0.78 + (w - 4) * 1.27 / 15);
    }
  });

  it("joins the ramps to the north patio without a step or gap", () => {
    for (const [u, w] of [[-366.3, 19], [-366.3, 23], [-360.8, 35], [-335, 35], [-321, 35]] as const) {
      for (const [du, dw] of [[0.02, 0], [0, 0.02]] as const) {
        const left = floorAt(...at(u - du, w - dw));
        const right = floorAt(...at(u + du, w + dw));
        expect(Math.abs(left - right)).toBeLessThan(0.02);
      }
    }
  });

  it("keeps each chair on the terrace and the two through routes clear", () => {
    const seats = FEATHERINGILL.patioTables!;
    const { seatOffset, seatDepth, backLean, shadeRadius } = CONFIG.massing.cafe;
    const reach = seatOffset + seatDepth / 2 + backLean;
    for (const [i, seat] of seats.entries()) {
      for (const other of seats.slice(i + 1)) {
        expect(Math.hypot(seat.u - other.u, seat.w - other.w)).toBeGreaterThan(2 * shadeRadius);
      }
      for (const side of [-1, 1]) {
        expect(floorAt(...at(seat.u + side * reach, seat.w))).toBeCloseTo(base + seat.y);
        expect(floorAt(...at(seat.u, seat.w + side * reach))).toBeCloseTo(base + seat.y);
      }
      // The north aisle follows the wall. The south walk runs along the glass.
      const aisle = seat.u > -400 ? -366.3 : -409.1;
      expect(Math.abs(seat.u - aisle) - reach).toBeGreaterThan(0.6);
    }
  });

  it("carries the separate concrete and tile finishes through to the doors", () => {
    for (const [u, w, finish] of [[-370.3, 32.8, "jointed"], [-408, 6.95, "checkerBands"]] as const) {
      const court = FEATHERINGILL.pavements!.find(p => p.foundation && p.finish === finish);
      if (!court?.foundation) throw new Error(`Missing ${finish} patio`);
      expect(court.points.some(([edge]) => edge === u)).toBe(true);
      const mesh = emptyMesh();
      addCourtFinish(mesh, FEATHERINGILL.grid, court, base + court.y, earcut);
      expect(mesh.detail!.indices.length).toBeGreaterThan(0);
      expect(mesh.detail!.uvs.every(uv => uv === 0)).toBe(true);
      const direction = u === -408 ? -1 : 1;
      for (let i = 1; i <= 20; i++) {
        expect(floorAt(...at(u + direction * i / 4, w))).toBeCloseTo(base + court.y);
      }
    }
  });

  it("keeps surveyed trunks off the Jacobs steps, court ramp and south walkway", () => {
    for (const [u, w] of [[-347.26, 32.01], [-347.86, 30.73], [-366.3, 11.01], [-410.31, -13.33], [-409.41, -6.82]] as const) {
      expect(inTreeClearing(...at(u, w))).toBe(true);
    }
    expect(inTreeClearing(...at(-405.74, 30.54))).toBe(false);
    expect(inTreeClearing(...at(-414.23, 16.31))).toBe(true);
    expect(inTreeClearing(...at(-415.25, 16.31))).toBe(false);
  });

  it("keeps the east downpipes on brick between openings", () => {
    const east = FEATHERINGILL.featureWindows!.filter(window => window.w === 52.8);
    const pipes = FEATHERINGILL.slabs!.filter(part => part.w[0] === 52.8 && part.tone === "calhounJamb");
    expect(pipes.length).toBeGreaterThan(0);
    for (const pipe of pipes) {
      for (const window of east) {
        expect(pipe.u[1] < window.u - window.width / 2 || pipe.u[0] > window.u + window.width / 2).toBe(true);
      }
    }
  });
});
