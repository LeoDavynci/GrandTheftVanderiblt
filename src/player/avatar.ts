import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, TransformNode, Vector3, VertexBuffer, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
const A = CONFIG.avatar;
import { blendPose, type AvatarPose } from "./avatarAnim";
import { roundedBoxData } from "./roundedBox";
import { CLOTH_COLORS, defaultLook, HAIR_COLORS, type Look } from "./character";

type RGB = readonly [number, number, number];
const SKIN_TONE: RGB = [0.87, 0.67, 0.52], PANTS_COLOR: RGB = [0.2, 0.23, 0.32], SHOE: RGB = [0.92, 0.92, 0.9], PACK: RGB = [0.72, 0.22, 0.15], EYE: RGB = [0.08, 0.08, 0.1], GLIDER_A: RGB = [0.15, 0.6, 0.65], GLIDER_B: RGB = [0.95, 0.85, 0.3];

// Rig proportions in meters, total height about 1.75. Pivots sit at the hip and shoulders.
const HIP_Y = 0.85, SHOULDER_Y = 0.5, SHOULDER_X = 0.2, HIP_X = 0.1, NECK_Y = 0.58;
const THIGH = 0.43, SHIN = 0.34, UPPER_ARM = 0.3; // knee sits THIGH below the hip, ankle SHIN below the knee, elbow UPPER_ARM below the shoulder
const REST: AvatarPose = { legL: 0, legR: 0, armL: 0, armR: 0, armOut: 0, lean: 0, drop: 0, shiftZ: 0, kneeL: 0, kneeR: 0, elbowL: 0, elbowR: 0, twist: 0, roll: 0, hipX: 0, tilt: 0, tumble: 0, legIn: 0, flat: 0 };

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

/** Procedural low-poly student: 12 jointed meshes (torso, head, and per side an upper arm, forearm, thigh, shin, foot) sharing one material. */
export class Avatar {
  readonly root: TransformNode; // at the feet, rotation.y is the facing
  readonly meshes: Mesh[];
  private body: TransformNode;
  private torso: TransformNode;
  private head: TransformNode;
  private arms: [TransformNode, TransformNode];
  private elbows: [TransformNode, TransformNode];
  private legs: [TransformNode, TransformNode];
  private knees: [TransformNode, TransformNode];
  private feet: [TransformNode, TransformNode];
  private shown: AvatarPose = REST;
  private readonly glider: TransformNode;
  private readonly hands: TransformNode[] = []; // left then right, at the fingertips

  constructor(scene: Scene, look: Look = defaultLook(), SKIN: RGB = SKIN_TONE, PANTS: RGB = PANTS_COLOR) {
    const shirt = CLOTH_COLORS[look.cloth]!, HAIR = HAIR_COLORS[look.hair]!;
    const mat = vertexColorMaterial(scene, "avatar");
    const P = (m: Mesh, c: RGB, x = 0, y = 0, z = 0) => paint(m, c, x, y, z, true);
    const B = (w: number, h: number, d: number) => MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene);
    const RB = (w: number, h: number, d: number, r = 0.025) => { // rounded box: soft edges and corners
      const m = new Mesh("rb", scene), v = roundedBoxData(w, h, d, r), vd = new VertexData();
      vd.positions = v.positions; vd.normals = v.normals; vd.indices = v.indices; vd.uvs = new Array((v.positions.length / 3) * 2).fill(0); // merge needs the same attributes as the other parts
      vd.applyToMesh(m);
      return m;
    };
    const flat = (m: Mesh): Mesh => { m.scaling.set(1.1, 1, 0.62); return m; };
    const Cy = (top: number, bot: number, h: number, tess: number) => MeshBuilder.CreateCylinder("c", { diameterTop: top, diameterBottom: bot, height: h, tessellation: tess }, scene);
    const Sp = (d: number, seg: number, slice = 1) => MeshBuilder.CreateSphere("s", { diameter: d, segments: seg, slice }, scene);
    const node = (name: string, parent: TransformNode, x = 0, y = 0): TransformNode => {
      const n = new TransformNode(name, scene);
      n.parent = parent;
      n.position.set(x, y, 0);
      return n;
    };
    this.meshes = [];
    const part = (parts: Mesh[], name: string, parent: TransformNode): void => {
      const m = merge(parts, name, mat);
      m.parent = parent;
      m.layerMask = CONFIG.render.sharedLayerMask;
      this.meshes.push(m);
    };

    this.root = new TransformNode("avatar", scene);
    this.body = node("avatarBody", this.root, 0, HIP_Y);
    this.torso = node("avatarTorso", this.body);
    this.head = node("avatarHead", this.torso, 0, NECK_Y);

    part([
      P(flat(Cy(0.36, 0.3, 0.56, 12)), shirt, 0, 0.28, 0), // oval torso: wide, flat front and back
      P(RB(0.3, 0.38, 0.14, 0.04), PACK, 0, 0.3, -0.19),
      P(RB(0.05, 0.4, 0.04, 0.015), PACK, -0.1, 0.3, 0.12),
      P(RB(0.05, 0.4, 0.04, 0.015), PACK, 0.1, 0.3, 0.12),
      ...(look.hoodie ? [P(RB(0.26, 0.12, 0.1, 0.04), shirt, 0, 0.6, -0.1)] : []), // hood bunched behind the neck
    ], "avatarTorsoMesh", this.torso);
    part([
      P(Cy(0.09, 0.1, 0.12, 6), SKIN, 0, -0.02, 0), // neck, closes the gap between collar and head
      P(Sp(0.24, 6), SKIN, 0, 0.12, 0),
      P(Sp(0.27, 6, 0.6), HAIR, 0, 0.16, -0.01),
      P(B(0.04, 0.04, 0.02), EYE, -0.05, 0.13, 0.115),
      P(B(0.04, 0.04, 0.02), EYE, 0.05, 0.13, 0.115),
      ...(look.female ? [P(RB(0.27, 0.34, 0.1, 0.04), HAIR, 0, 0.0, -0.13)] : []), // long hair
    ], "avatarHeadMesh", this.head);

    const arm = (side: -1 | 1): [TransformNode, TransformNode] => {
      const sh = node("avatarArm", this.torso, side * SHOULDER_X, SHOULDER_Y);
      part([P(Sp(0.17, 3), shirt, 0, 0, 0), P(Cy(0.11, 0.1, 0.22, 8), shirt, 0, -0.11), P(Cy(0.09, 0.08, 0.1, 8), SKIN, 0, -0.27)], "avatarUpperArmMesh", sh); // ball at the shoulder so the arm turns without a gap
      const el = node("avatarElbow", sh, 0, -UPPER_ARM);
      part([P(Sp(0.1, 3), SKIN, 0, 0, 0), P(Cy(0.08, 0.07, 0.28, 8), look.hoodie ? shirt : SKIN, 0, -0.14), P(RB(0.09, 0.09, 0.09, 0.03), SKIN, 0, -0.32)], "avatarForearmMesh", el);
      this.hands.push(node("avatarHand", el, 0, -0.36));
      return [sh, el];
    };
    const leg = (side: -1 | 1): [TransformNode, TransformNode, TransformNode] => {
      const hip = node("avatarLeg", this.body, side * HIP_X, 0);
      part([P(Sp(0.2, 3), PANTS, 0, 0, 0), P(Cy(0.17, 0.14, THIGH, 10), PANTS, 0, -THIGH / 2)], "avatarThighMesh", hip);
      const kn = node("avatarKnee", hip, 0, -THIGH);
      part([P(Sp(0.15, 3), PANTS, 0, 0, 0), P(Cy(0.14, 0.12, SHIN, 10), PANTS, 0, -SHIN / 2)], "avatarShinMesh", kn);
      const ft = node("avatarFoot", kn, 0, -SHIN);
      part([P(RB(0.13, 0.08, 0.26, 0.03), SHOE, 0, -0.04, 0.05)], "avatarFootMesh", ft);
      return [hip, kn, ft];
    };
    this.glider = node("avatarGlider", this.torso, 0, 0.95); // a wing held overhead, shown only while gliding
    part([
      P(RB(2.4, 0.05, 0.95, 0.025), GLIDER_A, 0, 0.1, 0.1),
      P(RB(0.7, 0.052, 0.96, 0.025), GLIDER_B, 0, 0.1, 0.1),
      P(RB(0.06, 0.06, 1.0, 0.025), GLIDER_B, -1.2, 0.1, 0.1),
      P(RB(0.06, 0.06, 1.0, 0.025), GLIDER_B, 1.2, 0.1, 0.1),
      P(RB(0.04, 0.9, 0.04, 0.015), PACK, -0.2, -0.35, 0.05),
      P(RB(0.04, 0.9, 0.04, 0.015), PACK, 0.2, -0.35, 0.05),
    ], "avatarGliderMesh", this.glider);
    this.glider.setEnabled(false);
    const [a0, e0] = arm(-1), [a1, e1] = arm(1), [l0, k0, f0] = leg(-1), [l1, k1, f1] = leg(1);
    this.arms = [a0, a1]; this.elbows = [e0, e1];
    this.legs = [l0, l1]; this.knees = [k0, k1]; this.feet = [f0, f1];
  }

  /** Total triangle count across the avatar meshes. */
  get triangles(): number {
    return this.meshes.reduce((s, m) => s + m.getTotalIndices() / 3, 0);
  }

  /** World position of a hand (0 left, 1 right) or null while the avatar is hidden (first person). */
  handPos(side: 0 | 1): Vector3 | null {
    const h = this.hands[side];
    if (!h || !this.root.isEnabled()) return null;
    h.computeWorldMatrix(true);
    return h.getAbsolutePosition().clone();
  }

  setGlider(on: boolean): void { this.glider.setEnabled(on); }

  dispose(): void { this.root.dispose(false, true); }

  setVisible(on: boolean): void {
    this.root.setEnabled(on);
  }

  /** Feet position and facing. */
  place(x: number, y: number, z: number, yaw: number): void {
    this.root.position.set(x, y, z);
    this.root.rotation.y = yaw;
  }

  /** Babylon x rotation is positive backward for a hanging limb, so forward swing is negated; knees bend the shin backward, elbows the forearm forward.
   * With dt the shown pose eases toward the target so state changes do not snap; without it the pose is set at once. */
  apply(target: AvatarPose, dt = 0): void {
    const p = this.shown = dt > 0 ? blendPose(this.shown, target, 1 - Math.exp(-A.blendRate * dt)) : target;
    this.body.position.set(p.hipX, HIP_Y + p.drop, p.shiftZ);
    this.body.rotation.z = p.tilt;
    this.body.rotation.x = target.tumble; // applied straight from the target so a finished roll does not unwind
    this.torso.rotation.set(p.lean, p.twist, p.roll);
    // The head stays level and looks where the body goes: it cancels part of the lean and the shoulder twist.
    this.head.rotation.set(-p.lean * A.headFollow, -p.twist * A.headTwist, -p.roll);
    const sides = [[p.legL, p.kneeL, p.armL, p.elbowL, -p.armOut], [p.legR, p.kneeR, p.armR, p.elbowR, p.armOut]] as const;
    sides.forEach(([leg, knee, arm, elbow, out], i) => {
      this.legs[i]!.rotation.x = -leg;
      this.legs[i]!.rotation.z = i === 0 ? p.legIn : -p.legIn;
      this.knees[i]!.rotation.x = knee;
      // Cancel the leg and knee angles, then roll back through the step: toes lift at heel strike, heel lifts at toe off.
      this.feet[i]!.rotation.x = leg * (1 - A.footRoll * (1 - p.flat)) - knee;
      this.arms[i]!.rotation.set(-arm, 0, out);
      this.elbows[i]!.rotation.x = -elbow;
    });
  }
}
