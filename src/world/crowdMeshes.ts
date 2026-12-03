import { Mesh, MeshBuilder, Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { merge, paint, vertexColorMaterial } from "../player/avatar";

const K = CONFIG.crowd;
type RGB = readonly [number, number, number];
const WHITE: RGB = [1, 1, 1], HAIR: RGB = [0.3, 0.3, 0.3], PACK: RGB = [0.6, 0.6, 0.6]; // vertex colors multiply the per-instance color

/**
 * Three meshes, one draw call each, all tinted by instance color.
 * torso: shirt, arms and a pack, local y 0.8..1.4 (hipY..hipY+torsoH). head: skin with a darker hair cap, centered at the head.
 * leg: pants, pivot at the hip (local origin) hanging down, one mesh used twice per student.
 */
export function buildCrowdMeshes(scene: Scene): { torso: Mesh; head: Mesh; leg: Mesh } {
  const mat = vertexColorMaterial(scene, "crowd");
  const P = (m: Mesh, c: RGB, x = 0, y = 0, z = 0) => paint(m, c, x, y, z, true);
  const B = (w: number, h: number, d: number) => MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene);
  const y0 = K.hipY, mid = y0 + K.torsoH / 2;
  const torso = merge([
    P(B(0.4, K.torsoH, 0.22), WHITE, 0, mid, 0),
    P(B(0.1, K.torsoH * 0.9, 0.12), WHITE, -0.26, mid - 0.03, 0),
    P(B(0.1, K.torsoH * 0.9, 0.12), WHITE, 0.26, mid - 0.03, 0),
    P(B(0.3, 0.38, 0.12), PACK, 0, mid + 0.02, -0.16),
  ], "crowdTorso", mat);
  const headY = y0 + K.torsoH + 0.17;
  const head = merge([
    P(MeshBuilder.CreateSphere("h", { diameter: 0.24, segments: 5 }, scene), WHITE, 0, headY, 0),
    P(MeshBuilder.CreateSphere("hr", { diameter: 0.26, segments: 5, slice: 0.5 }, scene), HAIR, 0, headY + 0.01, -0.005),
  ], "crowdHead", mat);
  const leg = merge([P(B(0.14, K.hipY, 0.16), WHITE, 0, -K.hipY / 2, 0)], "crowdLeg", mat);
  return { torso, head, leg };
}
