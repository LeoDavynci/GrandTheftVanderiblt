// The stunt ramps drawn: plywood wedges draped on the lawn, with an orange lip so they read from a distance. One mesh for all.
import { Mesh, type Scene, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { vertexColorMaterial } from "../player/avatar";
import type { Ramp } from "../vehicles/ramps";

type P = readonly [number, number, number];

export function buildRamps(scene: Scene, groundAt: (x: number, z: number) => number, ramps: readonly Ramp[] = CONFIG.ramps): Mesh {
  const K = CONFIG.rampLook, positions: number[] = [], indices: number[] = [], colors: number[] = [];
  const quad = (a: P, b: P, c: P, d: P, color: readonly [number, number, number]): void => {
    const n = positions.length / 3;
    positions.push(...a, ...b, ...c, ...d);
    for (let i = 0; i < 4; i++) colors.push(...color, 1);
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  for (const r of ramps) {
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), n = K.segments;
    const at = (along: number, across: number, lift: number): P => {
      const x = r.x + s * along + c * across, z = r.z + c * along - s * across;
      return [x, groundAt(x, z) + lift, z];
    };
    for (let i = 0; i < n; i++) {
      const a0 = r.length * i / n, a1 = r.length * (i + 1) / n, h0 = r.height * i / n, h1 = r.height * (i + 1) / n, w = r.width / 2;
      const top = i === n - 1 ? K.lip : i % 2 ? K.plank : K.plankDark;
      quad(at(a0, -w, h0 + K.skin), at(a1, -w, h1 + K.skin), at(a1, w, h1 + K.skin), at(a0, w, h0 + K.skin), top);
      for (const side of [-w, w]) quad(at(a0, side, -K.sink), at(a1, side, -K.sink), at(a1, side, h1 + K.skin), at(a0, side, h0 + K.skin), K.side);
    }
    const w = r.width / 2;
    quad(at(r.length, -w, -K.sink), at(r.length, w, -K.sink), at(r.length, w, r.height + K.skin), at(r.length, -w, r.height + K.skin), K.side);
  }
  const mesh = new Mesh("stuntRamps", scene), data = new VertexData(), normals: number[] = [];
  VertexData.ComputeNormals(positions, indices, normals);
  Object.assign(data, { positions, indices, normals, colors });
  data.applyToMesh(mesh);
  const mat = vertexColorMaterial(scene, "stuntRamps");
  mat.backFaceCulling = false; mat.twoSidedLighting = true;
  mesh.material = mat;
  mesh.isPickable = false;
  mesh.freezeWorldMatrix();
  return mesh;
}
