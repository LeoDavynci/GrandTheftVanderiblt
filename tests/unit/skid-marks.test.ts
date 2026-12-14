import { NullEngine, Scene, VertexBuffer } from "@babylonjs/core";
import { describe, expect, it } from "vitest";
import { CONFIG } from "../../src/core/config";
import { carAt, type CarState } from "../../src/vehicles/carPhysics";
import { markAlpha, SkidMarks, wheelPoints, wheelStrength } from "../../src/vehicles/skidMarks";
import { speedoReadout } from "../../src/ui/speedometer";

const K = CONFIG.skid;

describe("skid mark math", () => {
  it("puts the wheels at the corners: front ahead of the car, left on its left", () => {
    const [fl, fr, rl, rr] = wheelPoints(0, 0, 0, 1.35, 0.79); // facing north (+z), so right is +x
    expect(fl!.z).toBeCloseTo(1.35); expect(fl!.x).toBeCloseTo(-0.79);
    expect(fr!.x).toBeCloseTo(0.79);
    expect(rl!.z).toBeCloseTo(-1.35); expect(rr!.x).toBeCloseTo(0.79);
    const [east] = wheelPoints(0, 0, Math.PI / 2, 1.35, 0.79); // facing east, front left is ahead and to the north
    expect(east!.x).toBeCloseTo(1.35); expect(east!.z).toBeCloseTo(0.79);
  });

  it("stays dark, then fades out by lifeSec", () => {
    expect(markAlpha(0, 1)).toBeCloseTo(K.alpha);
    expect(markAlpha(K.lifeSec - K.fadeSec, 1)).toBeCloseTo(K.alpha);
    expect(markAlpha(K.lifeSec - K.fadeSec / 2, 1)).toBeCloseTo(K.alpha / 2);
    expect(markAlpha(K.lifeSec, 1)).toBe(0);
    expect(markAlpha(0, 0.5)).toBeCloseTo(K.alpha / 2); // a light slide leaves a lighter mark
  });

  it("marks the rear pair from the rear skid and the front pair from the front, only past the threshold", () => {
    expect(wheelStrength({ skidF: 0, skidR: 1 })).toEqual([0, 0, 1, 1]);
    expect(wheelStrength({ skidF: 0.6, skidR: K.from / 2 })).toEqual([0.6, 0.6, 0, 0]);
  });
});

describe("skid marks system", () => {
  const rig = () => {
    const scene = new Scene(new NullEngine());
    let car: { pose: { x: number; y: number; z: number; yaw: number }; state: CarState } | null = null;
    const marks = new SkidMarks(scene, () => car, () => 0);
    const mesh = scene.getMeshByName("skidMarks")!;
    const alpha = () => { const c = mesh.getVerticesData(VertexBuffer.ColorKind)!; let n = 0; for (let i = 3; i < c.length; i += 16) if (c[i]! > 0) n++; return n; };
    return { marks, mesh, alpha, set: (c: typeof car) => { car = c; } };
  };

  it("lays a strip behind sliding wheels, none when gripping, and it fades away", () => {
    const r = rig();
    const sliding = { ...carAt(0, 8), skidR: 1 };
    for (let i = 0; i < 30; i++) { r.set({ pose: { x: 0, y: 0, z: i * 0.4, yaw: 0 }, state: sliding }); r.marks.update(1 / 30); }
    const laid = r.alpha();
    expect(laid).toBeGreaterThanOrEqual(2 * 28); // two rear wheels, a quad each step
    expect(r.mesh.isEnabled()).toBe(true);
    const ys = r.mesh.getVerticesData(VertexBuffer.PositionKind)!;
    expect(ys[1]).toBeCloseTo(K.lift); // just above the ground
    // Gripping: no new marks.
    for (let i = 30; i < 40; i++) { r.set({ pose: { x: 0, y: 0, z: i * 0.4, yaw: 0 }, state: carAt(0, 8) }); r.marks.update(1 / 30); }
    expect(r.alpha()).toBe(laid);
    // Out of the car, and they are gone after lifeSec.
    r.set(null);
    for (let t = 0; t < K.lifeSec + 0.5; t += 0.1) r.marks.update(0.1);
    expect(r.alpha()).toBe(0);
    expect(r.mesh.isEnabled()).toBe(false);
  });

  it("starts a new strip instead of a streak across the map after a teleport", () => {
    const r = rig();
    const sliding = { ...carAt(0, 8), skidR: 1 };
    r.set({ pose: { x: 0, y: 0, z: 0, yaw: 0 }, state: sliding }); r.marks.update(1 / 30);
    r.set({ pose: { x: 100, y: 0, z: 0, yaw: 0 }, state: sliding }); r.marks.update(1 / 30);
    expect(r.alpha()).toBe(0);
  });

  it("is one mesh however many marks there are", () => {
    const r = rig();
    const sliding = { ...carAt(0, 8), skidF: 1, skidR: 1 };
    for (let i = 0; i < K.maxQuads; i++) { r.set({ pose: { x: 0, y: 0, z: i * 0.4, yaw: 0 }, state: sliding }); r.marks.update(0.001); }
    expect(r.alpha()).toBe(K.maxQuads); // the ring is full and the oldest were overwritten
  });
});

describe("speedometer", () => {
  it("shows mph over the ground, the gear and the revs", () => {
    const r = speedoReadout({ vLong: 26.8224, vLat: 0, gear: 3, rpm: 3250 });
    expect(r.mph).toBe(60);
    expect(r.gear).toBe("3");
    expect(r.rpm).toBeCloseTo(3250 / CONFIG.speedo.maxRpm);
    expect(r.red).toBe(false);
    expect(speedoReadout({ vLong: 3, vLat: 4, gear: 2, rpm: 6200 })).toMatchObject({ mph: 11, red: true }); // a slide counts
    expect(speedoReadout({ vLong: -2, vLat: 0, gear: 0, rpm: 1500 }).gear).toBe("R");
  });
});
