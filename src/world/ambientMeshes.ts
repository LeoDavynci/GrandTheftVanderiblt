import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, VertexBuffer, VertexData } from "@babylonjs/core";

type Rgb = readonly [number, number, number];

function finish(m: Mesh, name: string, [r, g, b]: Rgb, scene: Scene): Mesh {
  const c: number[] = [];
  for (let i = 0; i < m.getTotalVertices(); i++) c.push(r, g, b, 1);
  m.setVerticesData(VertexBuffer.ColorKind, c);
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

/** Ellipsoid with the given radii centered at (x, y, z). */
function ball(rx: number, ry: number, rz: number, x: number, y: number, z: number, scene: Scene): Mesh {
  const b = MeshBuilder.CreateSphere("b", { diameter: 1, segments: 8 }, scene);
  b.scaling.set(rx * 2, ry * 2, rz * 2);
  b.position.set(x, y, z);
  b.bakeCurrentTransformIntoVertices();
  return b;
}

/** Three unit meshes, one draw call each. Squirrel faces +z and is built from ellipsoids so it reads round. Bird is a V of two wings, flapped by scaling y. */
export function buildAmbientMeshes(scene: Scene): { squirrel: Mesh; bird: Mesh; leaf: Mesh } {
  const squirrel = Mesh.MergeMeshes(
    [
      ball(0.065, 0.065, 0.115, 0, 0.1, 0, scene), // plump body
      ball(0.045, 0.04, 0.05, -0.04, 0.075, -0.06, scene), ball(0.045, 0.04, 0.05, 0.04, 0.075, -0.06, scene), // round haunches
      ball(0.05, 0.05, 0.05, 0, 0.15, 0.12, scene), // head
      ball(0.018, 0.022, 0.012, -0.032, 0.195, 0.11, scene), ball(0.018, 0.022, 0.012, 0.032, 0.195, 0.11, scene), // ears
      ball(0.05, 0.12, 0.065, 0, 0.19, -0.14, scene), // big fluffy tail
    ],
    true, true, undefined, false, false,
  ) as Mesh;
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
    squirrel: finish(squirrel, "ambientSquirrel", [0.5, 0.36, 0.28], scene),
    bird: finish(bird, "ambientBird", [0.12, 0.12, 0.15], scene),
    leaf: finish(leaf, "ambientLeaf", [1, 1, 1], scene),
  };
}
