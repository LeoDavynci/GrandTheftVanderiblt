import { describe, expect, it } from "vitest";
import earcut from "earcut";
import { Ray, Vector3 } from "@babylonjs/core";
import { CARMICHAEL } from "../../shared/carmichaelFit";
import type { CoveredPassage, Massing } from "../../shared/buildingSpecs";
import { appendBuildingGeometry } from "../../src/world/buildings";
import { buildingWalkSurfaces } from "../../src/world/buildingWalkSurfaces";
import { facadeGround } from "../../src/world/buildingFacadeGrade";
import { emptyMesh } from "../../src/world/buildingGeometry";
import { addPassage } from "../../src/world/buildingMasonry";
import { addCoveredVault } from "../../src/world/buildingVault";
import { stairProfile } from "../../src/world/buildingParts2";
import { addHipRoof, addMassing, addSeamGableRoof, gridPoint, plazaRing, seamPanels, slabSpan, volumePlan, volumeRing } from "../../src/world/buildingMassing";
import { CONFIG } from "../../src/core/config";

it("uses the same finished courtyard grade for footing and wall clearance", () => {
  const massing: Massing = {
    grid: 58.9, volumes: [],
    pavements: [
      { points: [[0, 0], [8, 0], [8, 8], [0, 8]], y: 2, tone: "lawn", foundation: true },
      { points: [[0, 3], [8, 3], [8, 5], [0, 5]], y: 2.05, tone: "patio", foundation: true },
    ],
  };
  const baseY = -4;
  const specs = new Map([["court", { id: "court", roof: "flat", floorHeight: 4, trim: "stone", wall: "brick_red", massing }]]);
  const floorAt = buildingWalkSurfaces([{ id: "court", footprint: [[0, 0]], height: 12 }], specs, () => baseY);
  const wallGrade = facadeGround(massing, baseY, () => baseY);
  for (const [w, y] of [[1, 2], [4, 2.05]] as const) {
    const point = gridPoint(massing.grid, 4, w);
    expect(floorAt(...point)).toBeCloseTo(baseY + y);
    expect(wallGrade(...point)).toBeCloseTo(baseY + y);
  }
  expect(floorAt(...gridPoint(massing.grid, 9, 4))).toBe(-Infinity);
});

it("finds Carmichael’s finished courtyard, vault, ramp and stair surfaces in the rotated grid", () => {
  const fields = { id: "carmichael", roof: "flat", floorHeight: 4, trim: "stone", wall: "brick_red" };
  const baseY = -8;
  const heightAt = buildingWalkSurfaces([{ id: fields.id, footprint: [[0, 0]], height: 20 }],
    new Map([[fields.id, { ...fields, massing: CARMICHAEL }]]), () => baseY);
  const at = (u: number, w: number) => heightAt(...gridPoint(CARMICHAEL.grid, u, w));
  const [west, east] = CARMICHAEL.passages!;
  const deck = CARMICHAEL.slabs![0]!;
  const courtU = (deck.u[0] + deck.u[1]) / 2;
  const courtW = (deck.w[0] + deck.w[1]) / 2;
  expect(at(courtU, courtW)).toBeCloseTo(baseY + deck.y0! + deck.h + CONFIG.massing.checkerH, 5);
  expect(at((east!.u[0] + east!.u[1]) / 2, (east!.w[0] + east!.w[1]) / 2))
    .toBeCloseTo(baseY + (east!.floor[0] + east!.floor[1]) / 2);
  const ramp = CARMICHAEL.ramps![0]!;
  expect(at((ramp.u[0] + ramp.u[1]) / 2, (west!.w[0] + west!.w[1]) / 2))
    .toBeCloseTo(baseY + (ramp.y[0] + ramp.y[1]) / 2);
  const stair = CARMICHAEL.stairs![1]!;
  const { landing } = CONFIG.landmarkParts2.stair;
  const { top, rise } = stairProfile(stair.rise!, true);
  expect(at(stair.u - landing / 2, stair.w)).toBeCloseTo(baseY + stair.y0! + top);
  expect(at(stair.u - landing - stair.tread! / 2, stair.w)).toBeCloseTo(baseY + stair.y0! + top - rise);
  expect(heightAt(0, 0)).toBe(-Infinity);
});

describe("building massing grid", () => {
  it("maps u to the grid bearing and w 90 degrees clockwise", () => {
    const [ex, ez] = gridPoint(90, 1, 0); // bearing 90 is east
    expect(ex).toBeCloseTo(1); expect(ez).toBeCloseTo(0);
    const [sx, sz] = gridPoint(90, 0, 1); // clockwise from east is south
    expect(sx).toBeCloseTo(0); expect(sz).toBeCloseTo(-1);
  });
  it("builds a rectangle with the right side lengths", () => {
    const r = volumeRing(59, { u: [0, 10], w: [0, 4], eave: 10, roof: "flat" });
    expect(Math.hypot(r[1]![0] - r[0]![0], r[1]![1] - r[0]![1])).toBeCloseTo(10);
    expect(Math.hypot(r[2]![0] - r[1]![0], r[2]![1] - r[1]![1])).toBeCloseTo(4);
  });
  it("cuts the four corners of a chamfered volume", () => {
    const r = volumeRing(90, { u: [0, 10], w: [0, 8], eave: 12, roof: "flat", chamfer: 2 });
    expect(r).toHaveLength(8);
    expect(r[0]![0]).toBeCloseTo(2);
    expect(r[1]![0]).toBeCloseTo(8);
    expect(r[2]![0]).toBeCloseTo(10);
    expect(r[2]![1]).toBeCloseTo(-2);
  });
  it("puts the ridge along the chosen axis", () => {
    const p = volumePlan(0, { u: [0, 4], w: [0, 20], eave: 10, roof: "gable", ridgeAlong: "w" });
    expect(p.half).toBeCloseTo(10); expect(p.halfAcross).toBeCloseTo(2);
  });
});

describe("hip roofs", () => {
  it("uses four triangles when a square roof converges to one apex", () => {
    const roof = emptyMesh();
    const plan = volumePlan(90, { u: [0, 6], w: [0, 6], eave: 12, roof: "hip" });
    addHipRoof(roof, plan, 12, 3, [1, 1, 1, 1]);
    expect(roof.indices).toHaveLength(12);
  });
});

describe("flat-topped gable roofs", () => {
  it("joins the sloped faces with a level crest of the specified width", () => {
    const roof = emptyMesh();
    const plan = volumePlan(90, { u: [0, 14], w: [-4, 4], eave: 12, roof: "gable", ridgeAlong: "u" });
    addSeamGableRoof(roof, plan, 12, 4.5, [1, 1, 1, 1], false, false, false, 2.4);
    const castDown = (z: number) => {
      const ray = new Ray(new Vector3(7, 20, z), new Vector3(0, -1, 0));
      const hits: number[] = [];
      for (let i = 0; i < roof.indices.length; i += 3) {
        const vertices = roof.indices.slice(i, i + 3).map((index) => Vector3.FromArray(roof.positions, index * 3));
        const hit = ray.intersectsTriangle(vertices[0]!, vertices[1]!, vertices[2]!);
        if (hit) hits.push(20 - hit.distance);
      }
      return Math.max(...hits);
    };
    expect(castDown(1.18)).toBeCloseTo(16.5);
    expect(castDown(-1.18)).toBeCloseTo(16.5);
    expect(castDown(1.75)).toBeLessThan(16.5);
  });
});

describe("massing stair", () => {
  it("meets a specified landing height with equal fitted risers", () => {
    const { n, rise, top } = stairProfile(0.9, true);
    expect(n).toBe(6);
    expect(rise).toBeCloseTo(0.15);
    expect(top).toBeCloseTo(0.9);
  });

  it("keeps the full rise of a fitted stair above the default height cap", () => {
    expect(stairProfile(3.12, true).top).toBeCloseTo(3.12);
    expect(stairProfile(3.12, false).top).toBeLessThan(3.12);
  });

  it("faces the plan's explicit front, not south", async () => {
    const { frontOf } = await import("../../src/world/buildingParts");
    const f = frontOf({ cx: 0, cz: 0, ax: 0, az: 1, half: 5, halfAcross: 0, rectangularity: 1, front: [0.86, 0.51] });
    expect(f.nx).toBeCloseTo(0.86); expect(f.nz).toBeCloseTo(0.51);
  });
});

describe("slabSpan", () => {
  it("keeps a wall above sloped ground", () => {
    expect(slabSpan(10, 12, 1.3).top).toBeCloseTo(13.3);
    expect(slabSpan(10, 8, 1.3)).toEqual({ bottom: 7.7, top: 11.3 });
  });
});

describe("plazaRing", () => {
  it("is a half disc bulging toward +u with its straight edge on the u line", () => {
    const r = plazaRing(90, { u: 5, w: 2, radius: 3 }); // grid 90: u is +x, w is -z
    expect(r[0]![0]).toBeCloseTo(5); expect(r[r.length - 1]![0]).toBeCloseTo(5);
    expect(Math.max(...r.map((p) => p[0]))).toBeCloseTo(8);
  });
  it("a border ring keeps the same flat edge and reaches the extra radius", () => {
    const r = plazaRing(90, { u: 5, w: 2, radius: 3 + 1.5 });
    expect(r[0]![0]).toBeCloseTo(5); expect(Math.max(...r.map((p) => p[0]))).toBeCloseTo(9.5);
  });
});

describe("seamPanels", () => {
  it("tiles the slope with ribs at each panel end", () => {
    const p = seamPanels(18, 0.6, 0.07);
    expect(p).toHaveLength(30);
    expect(p[0]![0]).toBe(0); expect(p[29]![2]).toBeCloseTo(18);
    expect(p[3]![2] - p[3]![1]).toBeCloseTo(0.07);
  });
});

import { stairBase as stairBaseFn } from "../../src/world/buildingMassing";
describe("stairBase", () => {
  it("follows the higher terrain plus lift, never below the base", () => {
    expect(stairBaseFn(59, { u: 0, w: 0, width: 2, lift: 0.2, follow: [1, 1] }, 5, () => 6)).toBeCloseTo(6.2);
    expect(stairBaseFn(59, { u: 0, w: 0, width: 2, follow: [1, 1] }, 5, () => 4)).toBe(5);
    expect(stairBaseFn(59, { u: 0, w: 0, width: 2, lift: 0.1 }, 5, () => 9)).toBeCloseTo(5.1);
  });
});


describe("arched passage", () => {
  it("keeps the center open below the springline", () => {
    const m = emptyMesh();
    addPassage(m, 90, [-7, 7], [0, 8], 0, 7);
    let archFaces = 0;
    for (let i = 0; i < m.indices.length; i += 3) {
      const triangle = m.indices.slice(i, i + 3).map((index) => m.positions.slice(index * 3, index * 3 + 3));
      const xs = triangle.map(([x]) => x!);
      const ys = triangle.map(([, y]) => y!);
      if (Math.min(...xs) < 0.5 && Math.max(...xs) > 0.5) {
        archFaces++;
        expect(Math.min(...ys)).toBeGreaterThan(2);
      }
    }
    expect(archFaces).toBeGreaterThan(0);
  });
});

describe("massing facade openings", () => {
  it("keeps the large window and rejects a smaller overlap, a door overlap, and a window cut by a pier", () => {
    const mass: Massing = {
      grid: 90, baseH: 0, volumes: [
        { u: [0, 12], w: [0, 8], eave: 12, roof: "flat" },
        { u: [10, 12], w: [-1.5, 1], eave: 8, roof: "flat" },
      ],
      doors: [{ u: 7, w: 0, y: 0, axis: "w", flip: true, width: 1.5, height: 3 }],
    };
    const feature = (u: number, y: number, width: number, height: number) =>
      ({ u, w: 0, y, width, height, axis: "w" as const, flip: true, columns: 1 });
    const large = feature(3, 2, 3, 4);
    const small = feature(3, 3, 1, 2);
    const overDoor = feature(7, 1, 1.3, 1.8);
    const throughPier = feature(9.5, 2, 2.2, 4);
    const beyondCorner = feature(0.1, 7, 1.2, 2);
    const mesh = (featureWindows: Massing["featureWindows"]) => {
      const roofs = emptyMesh();
      appendBuildingGeometry(emptyMesh(), roofs, { id: "fit", height: 12, footprint: [[0, 0], [12, 0], [12, -8], [0, -8]] },
        { id: "fit", roof: "flat", floorHeight: 4, trim: "stone", wall: "brick_rothschild", massing: { ...mass, featureWindows } }, () => 0);
      return roofs;
    };
    expect(mesh([small, large, overDoor, throughPier, beyondCorner])).toEqual(mesh([large]));
    expect(mesh([large]).positions.length).toBeGreaterThan(mesh([]).positions.length);
  });

  it("caps a raised wing from below and discards bands below its walls", () => {
    const roof = emptyMesh();
    const mass: Massing = { grid: 90, volumes: [{ u: [0, 12], w: [0, 8], y0: 5, eave: 12, roof: "flat", bands: [2] }] };
    const variant = emptyMesh();
    const facade = { groundAt: () => 0, foundation: [0.5, 0.4, 0.3, 1], entrances: [], window: { w: 1.3, h: 1.9, sill: 0.9 } };
    addMassing(emptyMesh(), roof, mass, 0, 4, earcut, () => 0, facade);
    addMassing(emptyMesh(), variant, { ...mass, volumes: [{ ...mass.volumes[0]!, bands: [] }] }, 0, 4, earcut, () => 0, facade);
    expect(roof).toEqual(variant);
    const ceiling = roof.positions.filter((_, i) => i % 3 === 1 && roof.normals[i] === -1);
    expect(ceiling).toEqual([5, 5, 5, 5]);
  });
});

describe("covered passages", () => {
  it("matches the stair treads and landings to the finished walk surface", () => {
    const passage: CoveredPassage = {
      u: [0, 12], w: [-1.8, 1.8], floor: [5.15, 4.76], top: 9.2, foundation: true,
      mouth: { width: 2.7, spring: 2.43, height: 3.25 }, vault: { width: 3.05, spring: 2.47, height: 3.4 },
      steps: { start: 9, tread: 0.32, risers: 3 }, bands: [], recesses: [],
    };
    const mesh = emptyMesh();
    addCoveredVault(emptyMesh(), mesh, 90, passage, 0);
    const massing: Massing = { grid: 90, volumes: [], passages: [passage] };
    const specs = new Map([["vault", { id: "vault", roof: "flat", floorHeight: 4, trim: "stone", wall: "brick_red", massing }]]);
    const floorAt = buildingWalkSurfaces([{ id: "vault", footprint: [[0, 0]], height: 12 }], specs, () => 0);
    for (const [x, y] of [[8.5, 5.15], [9.16, 5.02], [9.48, 4.89], [10.25, 4.76]] as const) {
      const ray = new Ray(new Vector3(x, 6, 0), Vector3.Down());
      let closest = Infinity;
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const [a, b, c] = mesh.indices.slice(i, i + 3).map((j) => Vector3.FromArray(mesh.positions, j * 3));
        const hit = ray.intersectsTriangle(a!, b!, c!);
        if (hit) closest = Math.min(closest, hit.distance);
      }
      expect(6 - closest).toBeCloseTo(y);
      expect(floorAt(x, 0)).toBeCloseTo(y);
    }
  });

  it("has a larger clear section between both mouths and opens each side wall to its recessed door", () => {
    const p: CoveredPassage = {
      u: [0, 12], w: [-3.5, 3.5], floor: [0, 0], top: 6,
      mouth: { width: 4.2, spring: 3.1, height: 4.8 }, vault: { width: 4.9, spring: 3.5, height: 5.5 }, bands: [1],
      recesses: [
        { u: 4, side: -1, depth: 0.64, width: 1.7, height: 2.7, rise: 0.64 },
        { u: 8, side: 1, depth: 0.64, width: 1.7, height: 2.7, rise: 0.64 },
      ],
    };
    const mesh = emptyMesh();
    addCoveredVault(mesh, mesh, 90, p, 0, { width: 3, height: 2 });
    const distance = (x: number, y: number, direction: Vector3): number => {
      const ray = new Ray(new Vector3(x, y, 0), direction);
      let closest = Infinity;
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const [a, b, c] = mesh.indices.slice(i, i + 3).map((index) => Vector3.FromArray(mesh.positions, index * 3));
        const hit = ray.intersectsTriangle(a!, b!, c!);
        if (hit) closest = Math.min(hit.distance, closest);
      }
      return closest;
    };
    for (const mouth of [0.2, 11.8]) {
      expect(distance(mouth, 1.5, Vector3.Forward())).toBeCloseTo(2.1);
      expect(distance(mouth, 0, Vector3.Up())).toBeCloseTo(4.8);
    }
    expect(distance(2.8, 1.5, Vector3.Forward())).toBeCloseTo(2.45);
    expect(distance(2.8, 0, Vector3.Up())).toBeCloseTo(5.5);
    expect(distance(4, 1.5, Vector3.Forward())).toBeCloseTo(3.09);
    expect(distance(8, 1.5, Vector3.Backward())).toBeCloseTo(3.09);
    expect(distance(4, 1.5, Vector3.Backward())).toBeCloseTo(2.45);
    expect(distance(8, 1.5, Vector3.Forward())).toBeCloseTo(2.45);
  });

  it("closes the raised foundation and outside faces without blocking the tunnel or recess", () => {
    const p: CoveredPassage = {
      u: [0, 12], w: [-3.5, 3.5], floor: [2.4, 3.6], top: 9.5, foundation: true,
      mouth: { width: 4.2, spring: 3.1, height: 4.8 }, vault: { width: 4.9, spring: 3.5, height: 5.5 },
      bands: [], recesses: [{ u: 4, side: -1, depth: 0.64, width: 1.7, height: 2.7, rise: 0.64 }],
    };
    const mesh = emptyMesh();
    addCoveredVault(mesh, mesh, 90, p, 0);
    const distance = (origin: Vector3, direction: Vector3): number => {
      const ray = new Ray(origin, direction);
      let closest = Infinity;
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const [a, b, c] = mesh.indices.slice(i, i + 3).map((index) => Vector3.FromArray(mesh.positions, index * 3));
        const hit = ray.intersectsTriangle(a!, b!, c!);
        if (hit) closest = Math.min(closest, hit.distance);
      }
      return closest;
    };
    expect(distance(new Vector3(6, 7, 0), Vector3.Down())).toBeCloseTo(4);
    expect(distance(new Vector3(4, 4, 2.9), Vector3.Down())).toBeCloseTo(1.2);
    expect(distance(new Vector3(6, 4, 5), Vector3.Backward())).toBeCloseTo(1.5);
    expect(distance(new Vector3(6, 4, -5), Vector3.Forward())).toBeCloseTo(1.5);
    expect(distance(new Vector3(-1, 1, 0), Vector3.Right())).toBeCloseTo(1);
    expect(distance(new Vector3(-1, 4.2, 0), Vector3.Right())).toBe(Infinity);
  });
});
