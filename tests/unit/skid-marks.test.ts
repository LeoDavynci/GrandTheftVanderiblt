import { NullEngine, Scene, VertexBuffer } from "@babylonjs/core";
import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { carAt } from "../../src/vehicles/carPhysics";
import { markAlpha, markHeight, SkidMarks, skidCarOf, wheelPoints, wheelStrength, type SkidCar } from "../../src/vehicles/skidMarks";
import { smokeRate, TireSmoke } from "../../src/vehicles/tireSmoke";
import { arcPath, dialDeg, dialSvg, speedoReadout } from "../../src/ui/speedometer";

const K = CONFIG.skid, S = CONFIG.tireSmoke, SP = CONFIG.speedo;
const car = (z: number, over: Partial<SkidCar> = {}): SkidCar => ({ id: 0, x: 0, y: 0, z, yaw: 0, speed: 8, front: 0, rear: 1, ...over });

describe("skid mark math", () => {
  it("puts the wheels at the corners: front ahead of the car, left on its left", () => {
    const [fl, fr, rl, rr] = wheelPoints(0, 0, 0, 1.35, 0.79); // facing north (+z), so right is +x
    expect(fl!.z).toBeCloseTo(1.35); expect(fl!.x).toBeCloseTo(-0.79);
    expect(fr!.x).toBeCloseTo(0.79);
    expect(rl!.z).toBeCloseTo(-1.35); expect(rr!.x).toBeCloseTo(0.79);
    const [east] = wheelPoints(0, 0, Math.PI / 2, 1.35, 0.79); // facing east, front left is ahead and to the north
    expect(east!.x).toBeCloseTo(1.35); expect(east!.z).toBeCloseTo(0.79);
  });

  it("stays dark for a second, then fades out over three", () => {
    expect(K.lifeSec - K.fadeSec).toBeCloseTo(1);
    expect(markAlpha(0, 1)).toBeCloseTo(K.alpha);
    expect(markAlpha(K.lifeSec - K.fadeSec, 1)).toBeCloseTo(K.alpha);
    expect(markAlpha(K.lifeSec - K.fadeSec / 2, 1)).toBeCloseTo(K.alpha / 2);
    expect(markAlpha(K.lifeSec, 1)).toBe(0);
    expect(markAlpha(0, 0.5)).toBeCloseTo(K.alpha / 2); // a light slide leaves a lighter mark
  });

  it("marks the rear pair from the rear skid and the front pair from the front, only past the threshold", () => {
    expect(wheelStrength({ front: 0, rear: 1 })).toEqual([0, 0, 1, 1]);
    expect(wheelStrength({ front: 0.6, rear: K.from / 2 })).toEqual([0.6, 0.6, 0, 0]);
    expect(skidCarOf({ x: 1, y: 2, z: 3, yaw: 0 }, { ...carAt(0, 3), vLat: 4, skidR: 0.7 })).toMatchObject({ id: 0, speed: 5, rear: 0.7, front: 0 });
  });

  it("lies on the terrain, or on the car's own level when it drives on a deck", () => {
    expect(markHeight(10.1, 10)).toBeCloseTo(10.1 + K.lift);
    expect(markHeight(2, 10)).toBeCloseTo(10 + K.lift);
  });
});

describe("skid marks system", () => {
  const rig = () => {
    const scene = new Scene(new NullEngine());
    let cars: SkidCar[] = [];
    const marks = new SkidMarks(scene, () => cars, () => 0);
    const mesh = scene.getMeshByName("skidMarks")!;
    const alive = () => { const c = mesh.getVerticesData(VertexBuffer.ColorKind)!; let n = 0; for (let i = 3; i < c.length; i += 16) if (c[i]! > 0) n++; return n; };
    return { marks, mesh, alive, set: (c: SkidCar[]) => { cars = c; } };
  };

  it("lays a strip behind sliding wheels, none when gripping, and it is gone four seconds later", () => {
    const r = rig();
    for (let i = 0; i < 30; i++) { r.set([car(i * 0.4)]); r.marks.update(1 / 30); }
    const laid = r.alive();
    expect(laid).toBeGreaterThanOrEqual(2 * 28); // two rear wheels, a quad each step
    expect(r.mesh.isEnabled()).toBe(true);
    expect(r.mesh.getVerticesData(VertexBuffer.PositionKind)![1]).toBeCloseTo(K.lift); // just above the ground
    for (let i = 30; i < 40; i++) { r.set([car(i * 0.4, { rear: 0 })]); r.marks.update(1 / 30); } // gripping: no new marks
    expect(r.alive()).toBe(laid);
    r.set([]);
    for (let t = 0; t < K.lifeSec + 0.2; t += 0.1) r.marks.update(0.1);
    expect(r.alive()).toBe(0);
    expect(r.mesh.isEnabled()).toBe(false);
  });

  it("draws other players' cars too, each on its own strip", () => {
    const r = rig();
    for (let i = 0; i < 10; i++) { r.set([car(i * 0.4), car(i * 0.4, { id: 7, x: 50 })]); r.marks.update(1 / 30); }
    expect(r.alive()).toBeGreaterThanOrEqual(4 * 8); // two cars, two rear wheels each, and no strip joining one car to the other
    const p = r.mesh.getVerticesData(VertexBuffer.PositionKind)!;
    for (let q = 0; q < r.alive(); q++) expect(Math.abs(p[q * 12]! - p[q * 12 + 6]!)).toBeLessThan(1);
  });

  it("starts a new strip instead of a streak across the map after a teleport", () => {
    const r = rig();
    r.set([car(0)]); r.marks.update(1 / 30);
    r.set([car(0, { x: 100 })]); r.marks.update(1 / 30);
    expect(r.alive()).toBe(0);
  });

  it("is one mesh however many marks there are", () => {
    const r = rig();
    for (let i = 0; i < K.maxQuads; i++) { r.set([car(i * 0.4, { front: 1 })]); r.marks.update(0.0001); }
    expect(r.alive()).toBe(K.maxQuads); // the ring is full and the oldest were overwritten
  });
});

describe("tire smoke", () => {
  it("smokes only while the rear slides hard at speed, more the faster", () => {
    expect(smokeRate({ rear: 1, speed: 0.5 })).toBe(0);
    expect(smokeRate({ rear: S.from / 2, speed: 10 })).toBe(0);
    expect(smokeRate({ rear: 1, speed: S.fullSpeed })).toBeCloseTo(S.rate);
    expect(smokeRate({ rear: 1, speed: S.fullSpeed / 2 })).toBeCloseTo(S.rate / 2);
  });

  it("puffs from the rear wheels of each sliding car, within the cap", () => {
    const scene = new Scene(new NullEngine());
    let cars: SkidCar[] = [car(0, { speed: S.fullSpeed }), car(0, { id: 3, x: 40, speed: S.fullSpeed })];
    const smoke = new TireSmoke(scene, () => cars);
    const ps = scene.particleSystems.find((p) => p.name === "tireSmoke")!;
    smoke.update(1);
    expect(ps.manualEmitCount).toBe(2 * 2 * Math.floor(S.rate)); // two cars, two wheels
    cars = [car(0, { rear: 0 })];
    smoke.update(1);
    expect(ps.manualEmitCount).toBe(0);
    expect(ps.getCapacity()).toBe(S.maxPuffs);
  });
});

describe("speedometer", () => {
  it("reads mph over the ground, the gear and the revs", () => {
    const r = speedoReadout({ vLong: 26.8224, vLat: 0, gear: 3, rpm: 3500 });
    expect(r.mph).toBe(60);
    expect(r.gear).toBe("3");
    expect(r.rpm).toBeCloseTo(3500 / SP.maxRpm);
    expect(r.needle).toBeCloseTo(60 / SP.maxMph);
    expect(r.red).toBe(false);
    expect(speedoReadout({ vLong: 3, vLat: 4, gear: 2, rpm: 6200 })).toMatchObject({ mph: 11, red: true }); // a slide counts
    expect(speedoReadout({ vLong: -2, vLat: 0, gear: 0, rpm: 1500 }).gear).toBe("R");
    expect(speedoReadout({ vLong: 80, vLat: 0, gear: 5, rpm: 6500 }).needle).toBe(1); // pinned, not wrapped round
  });

  it("sweeps from bottom left over the top to bottom right", () => {
    expect(dialDeg(0)).toBe(SP.startDeg);
    expect(dialDeg(0.5)).toBe(SP.startDeg + SP.sweepDeg / 2); // straight up at half scale
    expect((dialDeg(0.5) % 360 + 360) % 360).toBe(270);
    expect(arcPath(88, 0, 1)).toMatch(/A88 88 0 1 1/); // the long way round, clockwise
  });

  it("draws a numbered tick every labelMph and an rpm tick every thousand", () => {
    const svg = dialSvg();
    expect(svg.match(/class="num"/g)!.length).toBe(SP.maxMph / SP.labelMph + 1);
    expect(svg.match(/class="tick( major)?"/g)!.length).toBe(SP.maxMph / SP.minorMph + 1);
    expect(svg.match(/class="rpm-tick"/g)!.length).toBe(SP.maxRpm / 1000 + 1);
  });
});
