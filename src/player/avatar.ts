import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, TransformNode, VertexBuffer } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { AvatarPose } from "./avatarAnim";

type RGB = readonly [number, number, number];
const SKIN: RGB = [0.87, 0.67, 0.52], HAIR: RGB = [0.22, 0.13, 0.07], PANTS: RGB = [0.2, 0.23, 0.32], SHOE: RGB = [0.92, 0.92, 0.9], PACK: RGB = [0.72, 0.22, 0.15], EYE: RGB = [0.08, 0.08, 0.1];

// Rig proportions in meters, total height about 1.75. Pivots sit at the hip and shoulders.
const HIP_Y = 0.85, SHOULDER_Y = 0.5, SHOULDER_X = 0.25, HIP_X = 0.1, LEG_LEN = 0.85;

/** Pure: vertex shade for a point at relative height t (0 bottom, 1 top) of a body part: darker low, lighter high. */
export const partShade = (t: number, lo = CONFIG.foliage.charShadeLow, hi = CONFIG.foliage.charShadeHigh) => lo + (hi - lo) * Math.min(1, Math.max(0, t));

/** Paint a part one flat color and place it, ready to be merged. With shade, bakes a bottom-to-top gradient over the part. */
export function paint(m: Mesh, c: RGB, x = 0, y = 0, z = 0, shade = false): Mesh {
  const col: number[] = [], pos = shade ? m.getVerticesData(VertexBuffer.PositionKind)! : null;
  let lo = Infinity, hi = -Infinity;
  if (pos) for (let i = 1; i < pos.length; i += 3) { lo = Math.min(lo, pos[i]!); hi = Math.max(hi, pos[i]!); }
  for (let i = 0, n = m.getTotalVertices(); i < n; i++) {
    const k = pos ? partShade((pos[i * 3 + 1]! - lo) / Math.max(hi - lo, 1e-6)) : 1;
    col.push(c[0] * k, c[1] * k, c[2] * k, 1);
  }
  m.setVerticesData(VertexBuffer.ColorKind, col);
  m.position.set(x, y, z);
  return m;
}

export function merge(parts: Mesh[], name: string, mat: StandardMaterial): Mesh {
  const m = Mesh.MergeMeshes(parts, true, true, undefined, false, false) as Mesh;
  m.name = name;
  m.material = mat;
  m.isPickable = false;
  m.checkCollisions = false;
  return m;
}

export function vertexColorMaterial(scene: Scene, name: string): StandardMaterial {
  const mat = new StandardMaterial(name, scene);
  mat.specularColor = Color3.Black(); // diffuse stays white so vertex colors show as is
  return mat;
}

/** Procedural low-poly student: 5 merged meshes (torso with head and pack, two arms, two legs) sharing one material. */
export class Avatar {
  readonly root: TransformNode; // at the feet, rotation.y is the facing
  readonly meshes: Mesh[];
  private body: TransformNode;
  private torso: TransformNode;
  private arms: [TransformNode, TransformNode];
  private legs: [TransformNode, TransformNode];

  constructor(scene: Scene, shirt: RGB = [0.2, 0.45, 0.8]) {
    const mat = vertexColorMaterial(scene, "avatar");
    const P = (m: Mesh, c: RGB, x = 0, y = 0, z = 0) => paint(m, c, x, y, z, true);
    const B = (w: number, h: number, d: number) => MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene);
    const Cy = (top: number, bot: number, h: number, tess: number) => MeshBuilder.CreateCylinder("c", { diameterTop: top, diameterBottom: bot, height: h, tessellation: tess }, scene);
    const Sp = (d: number, seg: number, slice = 1) => MeshBuilder.CreateSphere("s", { diameter: d, segments: seg, slice }, scene);

    this.root = new TransformNode("avatar", scene);
    this.body = new TransformNode("avatarBody", scene);
    this.body.parent = this.root;
    this.body.position.y = HIP_Y;
    this.torso = new TransformNode("avatarTorso", scene);
    this.torso.parent = this.body;

    const trunk = merge([
      P(Cy(0.36, 0.3, 0.56, 8), shirt, 0, 0.28, 0),
      P(Sp(0.24, 6), SKIN, 0, 0.7, 0),
      P(Sp(0.27, 6, 0.6), HAIR, 0, 0.74, -0.01),
      P(B(0.04, 0.04, 0.02), EYE, -0.05, 0.71, 0.115),
      P(B(0.04, 0.04, 0.02), EYE, 0.05, 0.71, 0.115),
      P(B(0.3, 0.38, 0.14), PACK, 0, 0.3, -0.19),
      P(B(0.05, 0.4, 0.04), PACK, -0.12, 0.3, 0.1),
      P(B(0.05, 0.4, 0.04), PACK, 0.12, 0.3, 0.1),
    ], "avatarTorsoMesh", mat);
    trunk.parent = this.torso;
    this.meshes = [trunk];

    const arm = (side: -1 | 1): TransformNode => {
      const n = new TransformNode("avatarArm", scene);
      n.parent = this.torso;
      n.position.set(side * SHOULDER_X, SHOULDER_Y, 0);
      const m = merge([P(Cy(0.11, 0.1, 0.22, 8), shirt, 0, -0.11), P(Cy(0.09, 0.07, 0.36, 8), SKIN, 0, -0.4), P(B(0.09, 0.09, 0.09), SKIN, 0, -0.62)], "avatarArmMesh", mat);
      m.parent = n;
      this.meshes.push(m);
      return n;
    };
    const leg = (side: -1 | 1): TransformNode => {
      const n = new TransformNode("avatarLeg", scene);
      n.parent = this.body;
      n.position.set(side * HIP_X, 0, 0);
      const m = merge([P(Cy(0.17, 0.12, LEG_LEN - 0.08, 10), PANTS, 0, -(LEG_LEN - 0.08) / 2), P(B(0.13, 0.08, 0.26), SHOE, 0, -LEG_LEN + 0.04, 0.05)], "avatarLegMesh", mat);
      m.parent = n;
      this.meshes.push(m);
      return n;
    };
    this.arms = [arm(-1), arm(1)];
    this.legs = [leg(-1), leg(1)];
  }

  /** Total triangle count across the avatar meshes. */
  get triangles(): number {
    return this.meshes.reduce((s, m) => s + m.getTotalIndices() / 3, 0);
  }

  setVisible(on: boolean): void {
    this.root.setEnabled(on);
  }

  /** Feet position and facing. */
  place(x: number, y: number, z: number, yaw: number): void {
    this.root.position.set(x, y, z);
    this.root.rotation.y = yaw;
  }

  /** Babylon x rotation is positive backward for a hanging limb, so forward swing is negated. */
  apply(p: AvatarPose): void {
    this.body.position.set(0, HIP_Y + p.drop, p.shiftZ);
    this.torso.rotation.x = p.lean;
    this.legs[0].rotation.x = -p.legL;
    this.legs[1].rotation.x = -p.legR;
    this.arms[0].rotation.set(-p.armL, 0, -p.armOut);
    this.arms[1].rotation.set(-p.armR, 0, p.armOut);
  }
}
