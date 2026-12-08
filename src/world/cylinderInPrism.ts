import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, VertexBuffer } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { Colliders } from "../props/colliders";
import { prismWalls } from "../props/sculptureMath";
import { terrainSurfaceAt } from "./buildingFacadeGrade";

type HeightAt = (x: number, z: number) => number;
const K = CONFIG.sculpture;

function paint(m: Mesh, [r, g, b]: readonly [number, number, number]): Mesh {
  const c: number[] = [];
  for (let i = 0; i < m.getTotalVertices(); i++) c.push(r, g, b, 1);
  m.setVerticesData(VertexBuffer.ColorKind, c);
  return m;
}

/** Cylinder in a Prism, Virginio Ferrari, 1980: a bronze cylinder standing inside an open triangular bronze prism. */
export function loadCylinderInPrism(scene: Scene, heightAt: HeightAt, colliders?: Colliders): { dispose: () => void } {
  const y = terrainSurfaceAt(heightAt, K.x, K.z);
  const parts: Mesh[] = [];
  const plinth = MeshBuilder.CreateCylinder("sculpture_plinth", { diameter: K.plinthR * 2, height: K.plinthH, tessellation: 24 }, scene);
  plinth.position.set(K.x, y + K.plinthH / 2 - 0.02, K.z);
  parts.push(paint(plinth, K.stone));
  const top = y + K.plinthH;
  for (const w of prismWalls(K)) {
    const wall = MeshBuilder.CreateBox("sculpture_wall", { width: w.length, height: K.prismH, depth: K.prismWall }, scene);
    wall.rotation.y = w.yaw + Math.PI / 2; // box width runs along local x, the outward normal is its local z
    wall.position.set(w.x, top + K.prismH / 2, w.z);
    parts.push(paint(wall, K.bronze));
  }
  const cyl = MeshBuilder.CreateCylinder("sculpture_cylinder", { diameter: K.cylR * 2, height: K.cylH, tessellation: 28 }, scene);
  cyl.position.set(K.x, top + K.cylH / 2, K.z);
  parts.push(paint(cyl, K.bronzeBright));
  for (const p of parts) p.bakeCurrentTransformIntoVertices();
  const mesh = Mesh.MergeMeshes(parts, true, true, undefined, false, false) as Mesh;
  mesh.name = "cylinderInPrism";
  const mat = new StandardMaterial("cylinderInPrism", scene);
  mat.specularColor = new Color3(0.35, 0.28, 0.15);
  mat.specularPower = 24;
  mesh.material = mat;
  mesh.freezeWorldMatrix();
  colliders?.add({ x: K.x, z: K.z, r: K.collisionR, y0: y, h: K.plinthH + K.prismH });
  return { dispose: () => { mesh.dispose(); mat.dispose(); } };
}
