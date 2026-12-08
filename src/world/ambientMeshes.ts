import { Color3, Mesh, Scene, StandardMaterial, VertexBuffer, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { squirrelRestMesh } from "./squirrelMesh";

type Rgb = readonly [number, number, number];

/** rgb null keeps the mesh's own vertex colors. */
function finish(m: Mesh, name: string, rgb: Rgb | null, scene: Scene): Mesh {
  if (rgb) {
    const c: number[] = [];
    for (let i = 0; i < m.getTotalVertices(); i++) c.push(rgb[0], rgb[1], rgb[2], 1);
    m.setVerticesData(VertexBuffer.ColorKind, c);
  }
  const mat = new StandardMaterial(name, scene);
  mat.specularColor = Color3.Black();
  mat.backFaceCulling = false;
  mat.twoSidedLighting = true;
  m.name = name;
  m.material = mat;
  m.isPickable = false;
  m.alwaysSelectAsActiveMesh = true; // matrices are rewritten each frame, skip bounds
  return m;
}

/** One squirrel mesh per build in CONFIG.ambient.squirrelBuilds (one draw call each, see squirrelMesh.ts). Bird is a V of two wings, flapped by scaling y. */
export function buildAmbientMeshes(scene: Scene): { squirrels: Mesh[]; bird: Mesh; leaf: Mesh } {
  const bird = new Mesh("bird", scene);
  const vd = new VertexData();
  vd.positions = [0, 0, 0.2, 0, 0, -0.2, -0.6, 0.25, 0, 0.6, 0.25, 0];
  vd.indices = [0, 1, 2, 0, 3, 1];
  vd.normals = [];
  VertexData.ComputeNormals(vd.positions, vd.indices, vd.normals);
  vd.applyToMesh(bird);
  // Flat pointed oval, length 1 along z: two arcs meeting in a tip at each end.
  const leaf = new Mesh("leaf", scene);
  const side = [-0.35, -0.15, 0.1, 0.32].map((z) => [0.3 * (1 - (2 * z) ** 2), z] as const);
  const rim = [[0, -0.5], ...side, [0, 0.5], ...[...side].reverse().map(([x, z]) => [-x, z] as const)] as const;
  const ld = new VertexData();
  ld.positions = rim.flatMap(([x, z]) => [x, 0, z]);
  ld.indices = rim.slice(2).flatMap((_, i) => [0, i + 1, i + 2]);
  ld.normals = rim.flatMap(() => [0, 1, 0]);
  ld.applyToMesh(leaf);
  return {
    squirrels: CONFIG.ambient.squirrelBuilds.map((b, i) => finish(squirrelRestMesh(scene, b, "s"), `ambientSquirrel${i}`, null, scene)),
    bird: finish(bird, "ambientBird", [0.12, 0.12, 0.15], scene),
    leaf: finish(leaf, "ambientLeaf", [1, 1, 1], scene),
  };
}
