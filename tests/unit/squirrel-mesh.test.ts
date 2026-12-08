import { NullEngine, Scene, Vector3 } from "@babylonjs/core";
import { describe, expect, it } from "vitest";
import { SQUIRREL_BUILDS, SquirrelRig, squirrelRestMesh } from "../../src/world/squirrelMesh";

const scene = new Scene(new NullEngine());
const box = (rig: SquirrelRig) => {
  rig.root.computeWorldMatrix(true);
  for (const n of rig.root.getChildTransformNodes(false)) n.computeWorldMatrix(true);
  let min = new Vector3(Infinity, Infinity, Infinity), max = min.scale(-1);
  for (const m of rig.meshes) { m.refreshBoundingInfo(); const b = m.getBoundingInfo().boundingBox; min = Vector3.Minimize(min, b.minimumWorld); max = Vector3.Maximize(max, b.maximumWorld); }
  return { min, max };
};
const headAt = (rig: SquirrelRig) => rig.meshes.find((m) => m.name === "squirrel-headMesh")!.getBoundingInfo().boundingBox.centerWorld;

describe("squirrel mesh", () => {
  it("every build stands on the ground, faces +z, is squirrel sized and low poly", () => {
    SQUIRREL_BUILDS.forEach((b, i) => {
      const rig = new SquirrelRig(scene, i), { min, max } = box(rig);
      expect(min.y, b.id).toBeCloseTo(0, 2);
      const len = max.z - min.z;
      if (b.id === "juvenile") expect(len).toBeLessThan(0.36);
      else { expect(len, b.id).toBeGreaterThan(0.38); expect(len, b.id).toBeLessThan(0.56); }
      expect(headAt(rig).z).toBeGreaterThan(0.08);
      expect(rig.triangles).toBeLessThan(2500);
      rig.dispose();
    });
  });

  it("pitch tips the nose up and yaw turns it toward +x", () => {
    const rig = new SquirrelRig(scene, 0);
    rig.place(0, 0, 0, 0, 1.2); box(rig);
    expect(headAt(rig).y).toBeGreaterThan(0.2);
    rig.place(0, 0, 0, Math.PI / 2, 0); box(rig);
    expect(headAt(rig).x).toBeGreaterThan(0.08);
    rig.dispose();
  });

  it("animates every state without NaN and disposes cleanly", () => {
    const before = scene.meshes.length, rig = new SquirrelRig(scene, 3);
    for (const [speed, grounded, climbing] of [[0, true, false], [6, true, false], [3, false, false], [2, false, true], [0, true, false]] as const)
      for (let k = 0; k < 120; k++) rig.animate(speed, grounded, climbing, 1 / 30);
    for (const n of rig.root.getChildTransformNodes(false)) for (const v of [n.position, n.rotation, n.scaling]) expect(Number.isFinite(v.x + v.y + v.z)).toBe(true);
    rig.setVisible(false);
    expect(rig.root.isEnabled()).toBe(false);
    rig.dispose();
    expect(scene.meshes.length).toBe(before);
  });

  it("rest mesh is one vertex colored mesh", () => {
    const m = squirrelRestMesh(scene, 4, "r");
    expect(m.getTotalIndices() / 3).toBeGreaterThan(500);
    expect(m.isVerticesDataPresent("color")).toBe(true);
    m.dispose();
  });
});
