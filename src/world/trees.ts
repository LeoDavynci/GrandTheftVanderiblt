import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, VertexBuffer } from "@babylonjs/core";
import type { System } from "../core/game";
import { CONFIG } from "../core/config";
import { InstanceSet } from "../props/instanceSet";
import { writeMatrix } from "../props/instanceLod";

export interface TreesJson {
  trees: { x: number; z: number; height: number; crownRadius: number }[];
  benches: { x: number; z: number; yaw: number }[];
}
type HeightAt = (x: number, z: number) => number;

const TRUNK: [number, number, number] = [0.4, 0.28, 0.18];
const LEAF: [number, number, number][] = [[0.22, 0.45, 0.2], [0.3, 0.52, 0.22], [0.18, 0.38, 0.18], [0.45, 0.5, 0.2]]; // color variants
const WOOD: [number, number, number] = [0.5, 0.36, 0.2];

// Meshes are built unit sized (tree: height 1, crown radius 1) and scaled per instance.
let uid = 0;
function paint(m: Mesh, [r, g, b]: [number, number, number]): Mesh {
  const n = m.getTotalVertices();
  const c: number[] = [];
  for (let i = 0; i < n; i++) c.push(r, g, b, 1);
  m.setVerticesData(VertexBuffer.ColorKind, c);
  return m;
}
function merged(parts: Mesh[], name: string, mat: StandardMaterial): Mesh {
  const m = Mesh.MergeMeshes(parts, true, true, undefined, false, false) as Mesh;
  m.name = name + uid++;
  m.material = mat;
  return m;
}
function levelMaterial(scene: Scene): StandardMaterial {
  const mat = new StandardMaterial("propLod" + uid++, scene);
  mat.specularColor = Color3.Black();
  return mat; // diffuse stays white: vertex color times instance color gives the final tint
}

function treeLevels(scene: Scene, mat: StandardMaterial): Mesh[] {
  const part = (tess: number, seg: number) => {
    const t = MeshBuilder.CreateCylinder("t", { height: 0.45, diameterTop: 0.05, diameterBottom: 0.09, tessellation: tess }, scene);
    t.position.y = 0.225; t.bakeCurrentTransformIntoVertices();
    const c = MeshBuilder.CreateSphere("c", { diameterX: 2, diameterZ: 2, diameterY: 0.7, segments: seg }, scene);
    c.position.y = 0.65; c.bakeCurrentTransformIntoVertices();
    return [paint(t, TRUNK), paint(c, LEAF[0]!)];
  };
  const cone = MeshBuilder.CreateCylinder("k", { height: 0.8, diameterTop: 0, diameterBottom: 2, tessellation: 5 }, scene);
  cone.position.y = 0.5; cone.bakeCurrentTransformIntoVertices();
  return [merged(part(6, 8), "treeL0_", mat), merged(part(4, 4), "treeL1_", mat), merged([paint(cone, LEAF[0]!)], "treeL2_", mat)];
}

function benchLevels(scene: Scene, mat: StandardMaterial): Mesh[] {
  const box = (w: number, h: number, d: number, y: number, z: number) => {
    const b = MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene);
    b.position.set(0, y, z); b.bakeCurrentTransformIntoVertices();
    return paint(b, WOOD);
  };
  const full = [box(1.6, 0.06, 0.5, 0.45, 0), box(1.6, 0.35, 0.05, 0.7, -0.22), box(0.08, 0.43, 0.45, 0.22, 0)];
  return [merged(full, "benchL0_", mat), merged([box(1.6, 0.9, 0.5, 0.45, 0)], "benchL1_", mat)];
}

const hash = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Pure: instance matrices and colors for the tree list (ground via heightAt, default flat). */
export function treeInstances(trees: TreesJson["trees"], heightAt: HeightAt = () => 0) {
  const m = new Float32Array(trees.length * 16), c = new Float32Array(trees.length * 4);
  trees.forEach((t, i) => {
    const h = Math.max(t.height, 1), r = Math.max(t.crownRadius, 0.5);
    writeMatrix(m, i, t.x, heightAt(t.x, t.z), t.z, hash(i) * Math.PI * 2, r, h, r);
    const [lr, lg, lb] = LEAF[i % LEAF.length]!, k = 0.85 + 0.3 * hash(i + 7); // brightness variant
    c.set([Math.min(lr * k, 1) / LEAF[0]![0]!, Math.min(lg * k, 1) / LEAF[0]![1]!, Math.min(lb * k, 1) / LEAF[0]![2]!, 1], i * 4);
  });
  return { matrices: m, colors: c };
}

export async function loadTrees(scene: Scene, heightAt?: HeightAt): Promise<System | null> {
  let data: TreesJson;
  try {
    const res = await fetch("/world/trees.json");
    if (!res.ok) throw new Error(String(res.status));
    data = await res.json();
  } catch (e) {
    console.warn("trees.json missing, run npm run build:trees", e); // missing data must never blank the screen
    return null;
  }
  const p = CONFIG.props, mat = levelMaterial(scene);
  const sets: InstanceSet[] = [];
  if (data.trees.length) {
    const { matrices, colors } = treeInstances(data.trees, heightAt);
    sets.push(new InstanceSet(scene, treeLevels(scene, mat), matrices, colors, { farDist: p.treeLodFar, nearRadius: p.nearRadius, cosHalf: p.cosHalf, refillSec: p.refillSec }));
  }
  if (data.benches.length) {
    const m = new Float32Array(data.benches.length * 16), c = new Float32Array(data.benches.length * 4).fill(1);
    data.benches.forEach((b, i) => writeMatrix(m, i, b.x, heightAt?.(b.x, b.z) ?? 0, b.z, b.yaw, 1, 1, 1));
    sets.push(new InstanceSet(scene, benchLevels(scene, mat), m, c, { farDist: p.benchLodFar, nearRadius: p.nearRadius, cosHalf: p.cosHalf, refillSec: p.refillSec }));
  }
  return { update: (dt) => sets.forEach((s) => s.update(dt)), dispose: () => sets.forEach((s) => s.dispose()) };
}
