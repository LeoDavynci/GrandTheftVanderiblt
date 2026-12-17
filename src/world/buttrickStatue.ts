import { Color3, Mesh, MeshBuilder, StandardMaterial, Vector3, type Scene } from "@babylonjs/core";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";
import { terrainSurfaceAt } from "./buildingFacadeGrade";

// Bronze standing figure in academic robes on the granite pedestal east of Buttrick Hall (user-statue-front.png). An original,
// stylized figure built from a few lathe tubes and ovals (no face or likeness), merged into one mesh. Profiles are in metres:
// y up from the pedestal top, z toward the front (the figure faces the plaza, +w).
type Ring = [number, number, number, number];

export function loadButtrickStatue(scene: Scene, heightAt: (x: number, z: number) => number): Mesh {
  const S = CONFIG.buttrickStatue;
  const [x, z] = gridPoint(S.grid, S.u, S.w);
  const [fx, fz] = gridPoint(S.grid, 0, 1);
  const pieces: Mesh[] = [];
  const cast = (depth: number, ...rings: Ring[]): void => {
    const mesh = MeshBuilder.CreateTube("cast", { path: rings.map(([a, b, c]) => new Vector3(a, b, c)), radiusFunction: (i) => rings[i]![3], tessellation: 12, cap: Mesh.CAP_ALL }, scene);
    mesh.scaling.z = depth;
    mesh.bakeCurrentTransformIntoVertices();
    pieces.push(mesh);
  };
  const oval = (a: number, b: number, c: number, width: number, height: number, depth: number): void => {
    const shape = MeshBuilder.CreateSphere("cast", { segments: 6, diameterX: width, diameterY: height, diameterZ: depth }, scene);
    shape.position.set(a, b, c);
    shape.bakeCurrentTransformIntoVertices();
    pieces.push(shape);
  };
  // Gown: wide at the hem, falling straight to the chest, flattened front to back.
  cast(0.72, [0, 0, 0, 0.37], [0, 0.35, 0, 0.33], [0, 0.85, 0, 0.28], [0, 1.2, 0, 0.255], [0, 1.45, 0, 0.27], [0, 1.6, 0, 0.25], [0, 1.68, 0, 0.12]);
  oval(0, 1.6, 0, 0.64, 0.2, 0.36); // shoulders under the yoke
  cast(1, [0, 1.66, 0, 0.065], [0, 1.76, 0.01, 0.06]); // neck
  oval(0, 1.87, 0.02, 0.2, 0.26, 0.23); // head, plain
  oval(0, 0.05, 0.16, 0.34, 0.1, 0.22); // shoe tips under the hem
  for (const s of [-1, 1]) {
    cast(1, [s * 0.27, 1.6, 0, 0.09], [s * 0.31, 1.32, 0.04, 0.11], [s * 0.33, 1.02, 0.1, 0.155]); // bell sleeve
    oval(s * 0.31, 0.95, 0.14, 0.09, 0.12, 0.09); // hand
    // Academic hood panels falling from the yoke down the front.
    const panel = MeshBuilder.CreateBox("cast", { width: 0.11, height: 0.95, depth: 0.03 }, scene);
    panel.position.set(s * 0.1, 1.15, 0.2);
    panel.rotation.z = s * 0.05;
    panel.bakeCurrentTransformIntoVertices();
    pieces.push(panel);
  }
  const mesh = Mesh.MergeMeshes(pieces, true, true)!;
  mesh.name = "buttrickStatue";
  mesh.scaling.setAll(S.scale);
  mesh.position.set(x, terrainSurfaceAt(heightAt, x, z) + S.pedestal, z);
  mesh.rotation.y = Math.atan2(fx, fz);
  const mat = new StandardMaterial("buttrickBronze", scene);
  mat.diffuseColor = new Color3(...S.color);
  mat.specularColor = new Color3(...S.specular);
  mat.specularPower = S.power;
  mesh.material = mat;
  mesh.freezeWorldMatrix();
  return mesh;
}
