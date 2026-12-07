// The 21st Avenue pedestrian bridge: builds the two meshes from footbridgeGeometry once the terrain is known.
import { Color3, Mesh, type Scene, StandardMaterial, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { MeshData } from "./buildingGeometry";
import { footbridgeMeshes } from "./footbridgeGeometry";

export function loadFootbridge(scene: Scene, heightAt: (x: number, z: number) => number): void {
  const { solid, mesh } = footbridgeMeshes(heightAt);
  const steel = new StandardMaterial("footbridgeMat", scene);
  steel.diffuseColor = Color3.White(); // vertex colors carry the paint
  steel.specularColor = Color3.Black();
  toMesh(scene, "footbridge", solid, steel);
  const net = new StandardMaterial("footbridgeMeshMat", scene);
  const [r, g, b] = CONFIG.footbridge.colors.mesh;
  net.diffuseColor = new Color3(r, g, b);
  net.specularColor = Color3.Black();
  net.alpha = CONFIG.footbridge.meshAlpha;
  net.backFaceCulling = false;
  toMesh(scene, "footbridgeMesh", mesh, net);
}

function toMesh(scene: Scene, name: string, d: MeshData, mat: StandardMaterial): Mesh {
  const m = new Mesh(name, scene), v = new VertexData();
  v.positions = d.positions; v.normals = d.normals; v.uvs = d.uvs; v.indices = d.indices;
  if (d.colors.length) v.colors = d.colors;
  v.applyToMesh(m);
  m.material = mat;
  m.checkCollisions = true; // the walker stands on and is stopped by any colliding mesh
  m.freezeWorldMatrix();
  return m;
}
