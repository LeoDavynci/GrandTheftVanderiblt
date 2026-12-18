import { FreeCamera, MeshBuilder, NullEngine, Scene, Vector3 } from "@babylonjs/core";
import { expect, it } from "vitest";
import { Colliders } from "../../src/props/colliders";
import { InstanceSet } from "../../src/props/instanceSet";
import { writeMatrix } from "../../src/props/instanceLod";

it("removes only hit scenery and restores its collision when it finishes rising", () => {
  const engine = new NullEngine(), scene = new Scene(engine);
  scene.activeCamera = new FreeCamera("camera", Vector3.Zero(), scene);
  try {
    const matrices = new Float32Array(32);
    writeMatrix(matrices, 0, 2, 0, 0, 0, 1, 1, 1);
    writeMatrix(matrices, 1, 20, 0, 0, 0, 1, 1, 1);
    const mesh = MeshBuilder.CreateBox("post", {}, scene);
    const set = new InstanceSet(scene, [mesh], matrices, new Float32Array(8).fill(1), {
      farDist: [Infinity], nearRadius: Infinity, cosHalf: 0, refillSec: 0.1, breakup: { level: 0, span: 0.5 },
    });
    const colliders = new Colliders();
    colliders.add({ x: 2, z: 0, r: 1, y0: 0, h: 2 });
    const pieces: typeof mesh[] = [];
    const rise = set.blast(0, 0, 5, colliders, (piece) => pieces.push(piece));
    expect(pieces).toHaveLength(8);
    expect(pieces.every((piece) => piece.isEnabled() && !piece.isPickable && !piece.hasThinInstances)).toBe(true);
    expect(Math.min(...pieces.map((piece) => piece.position.x))).toBeCloseTo(1.75);
    expect(Math.max(...pieces.map((piece) => piece.position.x))).toBeCloseTo(2.25);
    expect(rise).not.toBeNull();
    expect(mesh.thinInstanceCount).toBe(1);
    expect(colliders.resolve(2, 0, 0.5, 0).x).toBe(2);
    rise!(0.5);
    expect(matrices[13]).toBeLessThan(0);
    expect(set.blast(0, 0, 5, colliders)).toBeNull();
    rise!(1);
    expect(matrices[13]).toBe(0);
    expect(matrices[29]).toBe(0);
    expect(mesh.thinInstanceCount).toBe(2);
    expect(colliders.resolve(2, 0, 0.5, 0).x).toBeGreaterThan(2);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});
