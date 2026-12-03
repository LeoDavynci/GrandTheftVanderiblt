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

function box(w: number, h: number, d: number, x: number, y: number, z: number, scene: Scene): Mesh {
  const b = MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene);
  b.position.set(x, y, z);
  b.bakeCurrentTransformIntoVertices();
  return b;
}

/** Three unit meshes, one draw call each. Squirrel faces +z. Bird is a V of two wings, flapped by scaling y. */
export function buildAmbientMeshes(scene: Scene): { squirrel: Mesh; bird: Mesh; leaf: Mesh } {
  const squirrel = Mesh.MergeMeshes(
    [box(0.1, 0.1, 0.22, 0, 0.1, 0, scene), box(0.08, 0.08, 0.08, 0, 0.15, 0.14, scene), box(0.06, 0.2, 0.08, 0, 0.2, -0.15, scene)],
    true, true, undefined, false, false,
  ) as Mesh;
  const bird = new Mesh("bird", scene);
  const vd = new VertexData();
  vd.positions = [0, 0, 0.2, 0, 0, -0.2, -0.6, 0.25, 0, 0.6, 0.25, 0];
  vd.indices = [0, 1, 2, 0, 3, 1];
  vd.normals = [];
  VertexData.ComputeNormals(vd.positions, vd.indices, vd.normals);
  vd.applyToMesh(bird);
  const leaf = MeshBuilder.CreateGround("leaf", { width: 1, height: 1 }, scene);
  return {
    squirrel: finish(squirrel, "ambientSquirrel", [0.5, 0.36, 0.28], scene),
    bird: finish(bird, "ambientBird", [0.12, 0.12, 0.15], scene),
    leaf: finish(leaf, "ambientLeaf", [0.85, 0.5, 0.15], scene),
  };
}
