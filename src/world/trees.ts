import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, Vector3, VertexBuffer, VertexData } from "@babylonjs/core";
import type { System } from "../core/game";
import { CONFIG } from "../core/config";
import { InstanceSet } from "../props/instanceSet";
import { writeMatrix } from "../props/instanceLod";
import { treeHitsBuilding } from "../props/treeClearance";
import type { Colliders } from "../props/colliders";
import { inPlayZone } from "../../shared/playZone";
import { createFoliageMaterial } from "./foliageMaterial";
import { terrainSurfaceAt } from "./buildingFacadeGrade";

export interface TreesJson {
  trees: { x: number; z: number; height: number; crownRadius: number }[];
  benches: { x: number; z: number; yaw: number; lift?: number }[];
}
type HeightAt = (x: number, z: number) => number;

const TRUNK: [number, number, number] = [0.36, 0.28, 0.22];
const LEAF: [number, number, number][] = [[0.2, 0.5, 0.18], [0.24, 0.55, 0.2], [0.18, 0.45, 0.17], [0.27, 0.55, 0.18]]; // color variants, kept close in red so tinting does not turn trunks red
const CONIFER: [number, number, number] = [0.1, 0.34, 0.17];
// Instance color multipliers relative to LEAF[0] (spring light, deep dark) picked by deterministic hash. Autumn colors are separate meshes.
const SPECIAL: [number, number, number][] = [[1.25, 1.2, 1.1], [0.7, 0.75, 0.8]];
type Rgb = [number, number, number];
const AUTUMN: Record<Exclude<Variant, "green">, Rgb> = { yellow: [0.72, 0.64, 0.16], gold: [0.62, 0.5, 0.14], orange: [0.7, 0.36, 0.1], red: [0.6, 0.2, 0.13] }; // baked into separate meshes so trunks stay brown
const WOOD: [number, number, number] = [0.5, 0.36, 0.2];

const hash = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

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
  if (CONFIG.trees.flat) m.convertToFlatShadedMesh(); // faceted, painterly crowns
  return m;
}
function levelMaterial(scene: Scene): StandardMaterial {
  const mat = new StandardMaterial("propLod" + uid++, scene);
  mat.specularColor = Color3.Black();
  return mat; // diffuse stays white: vertex color times instance color gives the final tint
}

// A crown blob: a sphere with rough, deterministic radial lumps and a baked light-to-dark gradient from top to bottom.
function crownBlob(scene: Scene, dx: number, dy: number, dz: number, w: number, h: number, seg: number, seed: number, rough: number, leaf: Rgb): Mesh {
  const c = MeshBuilder.CreateSphere("c", { diameterX: w, diameterZ: w, diameterY: h, segments: seg }, scene);
  const pos = c.getVerticesData(VertexBuffer.PositionKind)!;
  const col: number[] = [];
  for (let i = 0; i < pos.length; i += 3) {
    const k = 1 + rough * (hash(seed + pos[i]! * 31 + pos[i + 1]! * 17 + pos[i + 2]! * 13) - 0.5);
    pos[i] = pos[i]! * k + dx; pos[i + 1] = pos[i + 1]! * k + dy; pos[i + 2] = pos[i + 2]! * k + dz;
    const t = Math.min(1, Math.max(0, (pos[i + 1]! - (dy - h / 2)) / h)); // 0 at the underside, 1 at the top
    const shade = CONFIG.trees.flat ? (t > 0.5 ? 1.12 : 0.8) : 0.68 + 0.52 * Math.sqrt(t) + 0.04 * (hash(seed * 5 + pos[i]! * 7 + pos[i + 2]! * 3) - 0.5); // flat: two tones, lit top and shaded underside // dark underside, lit top, light clumping
    col.push(leaf[0] * shade, leaf[1] * shade, leaf[2] * shade, 1);
  }
  c.setVerticesData(VertexBuffer.PositionKind, pos);
  c.setVerticesData(VertexBuffer.ColorKind, col);
  return c;
}

/** Leaf crown: `n` rosette clusters spread through the crown ellipsoid, each a fan of flat pointed leaf cards. Clusters differ in size (0.6x to 1.7x) and in shade (four flat tones, lighter toward the top, dark inside). One mesh, normals up so leaves light as a flat tone. */
function leafCrown(scene: Scene, n: number, per: number, seed: number, leaf: Rgb): Mesh {
  const K = CONFIG.trees.clumps, Lf = CONFIG.trees.leaves;
  const pos: number[] = [], col: number[] = [], nor: number[] = [], idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const ny = ((i + 0.5) / n) * 2 - 1, ring = Math.sqrt(1 - ny * ny), phi = i * 2.39996 + seed, f = 0.4 + 0.6 * hash(seed + i * 7.3);
    const cx = Math.cos(phi) * ring * K.rx * f, cz = Math.sin(phi) * ring * K.rx * f, cy = K.cy + ny * K.ry * f;
    const size = Lf.len * (0.6 + 1.1 * hash(seed + i * 3.1) ** 1.4); // different size per cluster
    const t = (ny + 1) / 2, ti = Math.floor(Math.min(0.999, Math.max(0, t * 0.8 + 0.1 + (hash(seed + i * 5.9) - 0.5) * 0.9)) * Lf.tones.length); // different shade per cluster
    const tone = Lf.tones[ti]!;
    const m = Math.max(4, per);
    for (let j = 0; j < m; j++) {
      // Leaves radiate over a ball (not a flat fan): directions spiral over the sphere, upper hemisphere weighted, so each cluster reads as a round lump.
      const yy = -0.35 + 1.35 * ((j + 0.5) / m), ring2 = Math.sqrt(Math.max(0, 1 - yy * yy)), th = j * 2.39996 + hash(seed + i * 13 + j) * 0.9 + hash(seed + i * 31.7) * 6.2832; // each clump spins by its own random yaw
      const dx = Math.cos(th) * ring2, dy = yy, dz = Math.sin(th) * ring2;
      const hl = Math.hypot(dx, dz) || 1, w0x = -dz / hl, w0z = dx / hl; // base width axis: horizontal, perpendicular to the leaf direction
      const roll = (hash(seed + i * 41 + j * 17) - 0.5) * 2 * Lf.roll, cr = Math.cos(roll), sr = Math.sin(roll); // random roll about the leaf axis tilts the card out of the horizontal
      const wx = cr * w0x + sr * (-dy * w0z), wy = sr * (dz * w0x - dx * w0z), wz = cr * w0z + sr * (dy * w0x); // w = cr*w0 + sr*(d x w0)
      const s = (0.85 + 0.3 * hash(seed + i * 19 + j * 7)) * size, ys = Lf.squash; // ys: the tree is stretched vertically at draw time, so squash the ball to stay round
      const shade = tone * (0.72 + 0.32 * (yy + 0.35) / 1.35 + 0.1 * (hash(seed + i * 23 + j * 11) - 0.5)); // lit top, shaded underside inside every cluster
      const base = pos.length / 3;
      for (const [u, v] of [[0, 0], [0.28, -0.5], [0.28, 0.5], [0.72, -0.5], [0.72, 0.5], [1, 0]] as const) {
        pos.push(cx + dx * u * s + wx * v * s, cy + (dy * u * s + wy * v * s) * ys, cz + dz * u * s + wz * v * s);
        col.push(leaf[0] * shade, leaf[1] * shade, leaf[2] * shade, 1);
        nor.push(0, 1, 0);
      }
      idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2, base + 2, base + 3, base + 4, base + 3, base + 5, base + 4);
    }
  }
  const mesh = new Mesh("leafCrown", scene), vd = new VertexData();
  vd.positions = pos; vd.colors = col; vd.normals = nor; vd.indices = idx; vd.uvs = new Array((pos.length / 3) * 2).fill(0.5); // same attributes as the trunk cylinders so the parts merge
  vd.applyToMesh(mesh);
  return mesh;
}

/** Camera-facing crown: flat six-pointed stars (six long ovals radiating from the center) scattered through the shape's ellipsoid lobes, in proportion to lobe volume. Each vertex keeps its star center in position, its offset in uv (0.5 + 0.5 * offset in radii) and the star radius in color alpha (below 1 marks a star), so the vertex shader can turn every star to face the camera. */
function billboardCrown(scene: Scene, n: number, seed: number, leaf: Rgb, shape: TreeShape, RIM = 6): Mesh { // RIM: outline points per petal, fewer for the mid level
  const K = CONFIG.trees.clumps, Lf = CONFIG.trees.leaves;
  const pos: number[] = [], col: number[] = [], nor: number[] = [], idx: number[] = [], uv: number[] = [];
  const semiL = K.petalLen / 2, semiW = K.petalWidth / 2, total = shape.lobes.reduce((a, l) => a + l[3] * l[3] * l[4], 0);
  shape.lobes.forEach(([lx, ly, lz, rx, ry], j) => {
    const cnt = Math.max(10, Math.round(n * (rx * rx * ry) / total)), sj = seed + j * 101;
    for (let i = 0; i < cnt; i++) {
      const ny = ((i + 0.5) / cnt) * 2 - 1, ring = Math.sqrt(1 - ny * ny), phi = i * 2.39996 + sj, f = 0.4 + K.reach * hash(sj + i * 7.3) ** K.inward; // reach keeps the outermost stars inside the lobe so none float
      const cx = lx + Math.cos(phi) * ring * rx * f, cz = lz + Math.sin(phi) * ring * rx * f, cy = ly + ny * ry * f;
      const size = K.size * (0.9 + 0.6 * hash(sj + i * 3.1) ** 1.4) * (1 + K.coreBoost * ((1 - f) / 0.6) ** 2), spin = hash(sj + i * 11) * Math.PI; // stars grow toward the lobe core (f 0.4 at the core, 1 at the rim)
      const t = Math.min(1, Math.max(0, (cy - 0.2) / 0.9)), tone = Lf.tones[Math.floor(Math.min(0.999, Math.max(0, t * 0.8 + 0.1 + (hash(sj + i * 5.9) - 0.5) * 0.9)) * Lf.tones.length)]!;
      const dry = hash(sj + i * 29.3) < K.brownFrac ? K.brownMix * (0.5 + 0.5 * hash(sj + i * 37.1)) : 0, lc = leaf.map((v, c) => v + (K.brown[c]! - v) * dry); // some stars turn toward brown
      for (let h = 0; h < 6; h++) {
        const pa = spin + h * Math.PI / 3, dx = Math.cos(pa), dy = Math.sin(pa), hs = tone * (0.92 + 0.16 * hash(sj + i * 13 + h * 5.3)), base = pos.length / 3;
        const vert = (u: number, w: number) => { // u along the petal, w across it
          const ox = dx * u - dy * w, oy = dy * u + dx * w, shade = hs * (0.82 + 0.28 * (oy + 1) / 2); // lit top, shaded underside
          pos.push(cx + ox * size, cy + oy * size, cz); nor.push(0, 1, 0); uv.push(0.5 + ox * 0.5, 0.5 + oy * 0.5);
          col.push(lc[0]! * shade, lc[1]! * shade, lc[2]! * shade, size);
        };
        vert(semiL, 0); // oval center, then the rim
        for (let k = 0; k < RIM; k++) {
          const a = (k / RIM) * Math.PI * 2;
          vert(semiL + Math.cos(a) * semiL, Math.sin(a) * semiW);
          idx.push(base, base + 1 + k, base + 1 + ((k + 1) % RIM));
        }
      }
    }
  });
  const mesh = new Mesh("leafCrown", scene), vd = new VertexData();
  vd.positions = pos; vd.colors = col; vd.normals = nor; vd.indices = idx; vd.uvs = uv;
  vd.applyToMesh(mesh);
  return mesh;
}

/** A tapered cylinder from point a to point b, painted bark, ready to merge. */
function limb(scene: Scene, a: Vector3, b: Vector3, d0: number, d1: number, tess: number): Mesh {
  const d = b.subtract(a), len = d.length(), c = MeshBuilder.CreateCylinder("b", { height: len, diameterTop: d1, diameterBottom: d0, tessellation: tess }, scene);
  c.rotation.set(Math.acos(Math.min(1, Math.max(-1, d.y / len))), Math.atan2(d.x, d.z), 0); // tilt from vertical, then yaw toward the target
  c.position.copyFrom(a.add(b).scale(0.5)); c.bakeCurrentTransformIntoVertices();
  return paint(c, TRUNK);
}

/** A thick tapered trunk, then one limb from its top to each crown lobe and two twigs reaching into the lobe. `full` false is the cheap mid-distance version: trunk and main limbs only. */
function branchedTrunk(scene: Scene, shape: TreeShape, full = true): Mesh[] {
  const T = CONFIG.trees.trunk, top = new Vector3(0, shape.trunkH, 0), tess = full ? 7 : 5;
  const t = MeshBuilder.CreateCylinder("t", { height: shape.trunkH, diameterTop: T.top, diameterBottom: T.bottom, tessellation: tess }, scene);
  t.position.y = shape.trunkH / 2; t.bakeCurrentTransformIntoVertices();
  const out = [full ? paintBark(t) : paint(t, TRUNK)];
  shape.lobes.forEach(([lx, ly, lz, rx], j) => {
    const end = new Vector3(lx * 0.85, ly, lz * 0.85);
    out.push(limb(scene, top, end, T.limb, T.limb * 0.35, tess));
    if (!full) return;
    for (let k = 0; k < 2; k++) {
      const a = hash(j * 17 + k * 5 + shape.trunkH * 50) * Math.PI * 2, from = Vector3.Lerp(top, end, 0.55 + 0.1 * k);
      out.push(limb(scene, from, new Vector3(lx + Math.cos(a) * rx * 0.55, ly + 0.05 * (k ? 1 : -1), lz + Math.sin(a) * rx * 0.55), T.limb * 0.5, T.limb * 0.15, 4));
    }
  });
  return out;
}

/** Bark: vertical ridge stripes in bands along the trunk, darker toward the root. */
function paintBark(m: Mesh): Mesh {
  const pos = m.getVerticesData(VertexBuffer.PositionKind)!, col: number[] = [];
  for (let i = 0; i < pos.length; i += 3) {
    const ridge = Math.round((Math.atan2(pos[i + 2]!, pos[i]!) + Math.PI) * 2), band = Math.floor(pos[i + 1]! * 14);
    const k = (0.88 + 0.12 * hash(ridge * 13 + band * 7)) * (0.8 + 0.3 * Math.min(1, pos[i + 1]! / 0.3));
    col.push(TRUNK[0] * k, TRUNK[1] * k, TRUNK[2] * k, 1);
  }
  m.setVerticesData(VertexBuffer.ColorKind, col);
  return m;
}

/** A cone tier with a baked light-to-dark gradient from tip to rim. */
function coneTier(scene: Scene, baseY: number, h: number, d: number, tess: number, [r, g, b]: [number, number, number]): Mesh {
  const c = MeshBuilder.CreateCylinder("k", { height: h, diameterTop: 0, diameterBottom: d, tessellation: tess }, scene);
  c.position.y = baseY + h / 2; c.bakeCurrentTransformIntoVertices();
  const pos = c.getVerticesData(VertexBuffer.PositionKind)!, col: number[] = [];
  for (let i = 0; i < pos.length; i += 3) {
    const u = Math.min(1, Math.max(0, (pos[i + 1]! - baseY) / h)), k = CONFIG.trees.flat ? (u > 0.5 ? 1.08 : 0.78) : 0.55 + 0.55 * u;
    col.push(r * k, g * k, b * k, 1);
  }
  c.setVerticesData(VertexBuffer.ColorKind, col);
  return c;
}

// Conifers are unit sized like broadleaf (height 1, crown radius 1), tiers stacked from trunk top to a tip at y = 1.
function coniferLevels(scene: Scene, mat: StandardMaterial): Mesh[] {
  const trunk = (tess: number) => {
    const t = MeshBuilder.CreateCylinder("t", { height: 0.3, diameterTop: 0.04, diameterBottom: 0.07, tessellation: tess, subdivisions: 2 }, scene);
    t.position.y = 0.15; t.bakeCurrentTransformIntoVertices();
    return t;
  };
  const tiers = (n: number, tess: number) =>
    Array.from({ length: n }, (_, i) => coneTier(scene, 0.1 + (i * 0.8) / n / 1.15, 0.9 / n * 1.7, 2 * (1 - (i * 0.8) / n), tess, CONIFER));
  return [
    merged([paintBark(trunk(6)), ...tiers(5, 7)], "coniferL0_", mat),
    merged([paint(trunk(4), TRUNK), ...tiers(3, 5)], "coniferL1_", mat),
    merged([coneTier(scene, 0.1, 0.9, 1.7, 5, CONIFER)], "coniferL2_", mat),
  ];
}

function treeLevels(scene: Scene, mat: StandardMaterial, leaf: Rgb = LEAF[0]!, tag = "", shapeIdx = 0): Mesh[] {
  const shape = CONFIG.trees.shapes[shapeIdx]!;
  const part = (tess: number, seg: number) => {
    const t = MeshBuilder.CreateCylinder("t", { height: 0.45, diameterTop: 0.05, diameterBottom: 0.09, tessellation: tess, subdivisions: seg > 4 ? 4 : 1 }, scene);
    t.position.y = 0.225; t.bakeCurrentTransformIntoVertices();
    // Three overlapping lumps read as a crown, a single ellipsoid reads as a balloon.
    const blobs = seg > 4
      ? [crownBlob(scene, 0, 0.68, 0, 1.5, 0.62, seg, 1, 0.16, leaf), crownBlob(scene, 0.45, 0.6, 0.25, 1.1, 0.5, seg, 2, 0.18, leaf), crownBlob(scene, -0.4, 0.62, -0.3, 1.2, 0.52, seg, 3, 0.18, leaf)]
      : [paint(MeshBuilder.CreateSphere("c", { diameterX: 2, diameterZ: 2, diameterY: 0.7, segments: seg }, scene), leaf)];
    if (seg <= 4) { blobs[0]!.position.y = 0.65; blobs[0]!.bakeCurrentTransformIntoVertices(); }
    return [seg > 4 ? paintBark(t) : paint(t, TRUNK), ...blobs];
  };
  const cone = MeshBuilder.CreateCylinder("k", { height: 0.8, diameterTop: 0, diameterBottom: 2, tessellation: 5 }, scene);
  cone.position.y = 0.5; cone.bakeCurrentTransformIntoVertices();
  if (CONFIG.trees.flat) { // volumetric: leaf clumps in the near and mid levels, the cone stays as the far impostor
    const K = CONFIG.trees.clumps, seed = tag.length * 5 + 1 + shapeIdx * 17;
    const crown = (n: number, per: number, rim = 6) => CONFIG.trees.billboard ? billboardCrown(scene, n, seed, leaf, shape, rim) : leafCrown(scene, n, per, seed, leaf);
    return [merged([...branchedTrunk(scene, shape), crown(K.near, CONFIG.trees.leaves.perNear)], "treeL0_" + tag, mat), merged([...branchedTrunk(scene, shape, false), crown(K.mid, CONFIG.trees.leaves.perMid, 4)], "treeL1_" + tag, mat), merged([paint(cone, leaf)], "treeL2_" + tag, mat)];
  }
  return [merged(part(6, 8), "treeL0_" + tag, mat), merged(part(4, 4), "treeL1_" + tag, mat), merged([paint(cone, leaf)], "treeL2_" + tag, mat)];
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


export interface TreeShape { w: number; trunkH: number; lobes: readonly (readonly [number, number, number, number, number])[] } // lobes: x, y, z, radius, half height, in unit-tree space
/** Pure: crown shape index by position, weighted by each shape's w, so the choice does not depend on list order. */
export function treeShape(t: { x: number; z: number }): number {
  const S = CONFIG.trees.shapes, tot = S.reduce((a, x) => a + x.w, 0);
  let q = hash(t.x * 1.913 + t.z * 0.577 + 3) * tot;
  for (let i = 0; i < S.length; i++) if ((q -= S[i]!.w) < 0) return i;
  return 0;
}

export type Species = "broad" | "conifer";
export type Variant = "green" | "yellow" | "gold" | "orange" | "red";
/** Pure: autumn trees are picked by position, so the choice does not depend on list order. */
export function treeVariant(t: { x: number; z: number }): Variant {
  const q = hash(t.x * 0.731 + t.z * 1.377), A = CONFIG.trees.autumnFrac;
  return q >= A ? "green" : q < A / 4 ? "yellow" : q < A / 2 ? "gold" : q < (3 * A) / 4 ? "orange" : "red";
}
/** Pure: tall narrow crowns are conifers (aspect = height over crown radius). */
export function treeSpecies(t: TreesJson["trees"][number]): Species {
  const T = CONFIG.trees;
  return t.height >= T.coniferMinHeight && t.height / Math.max(t.crownRadius, 0.5) >= T.coniferAspect ? "conifer" : "broad";
}

/** Pure: instance matrices and colors for a tree list of one species (ground via heightAt, default flat). */
export function treeInstances(trees: TreesJson["trees"], heightAt: HeightAt = () => 0, species: Species = "broad", variant: Variant = "green") {
  const m = new Float32Array(trees.length * 16), c = new Float32Array(trees.length * 4);
  const T = CONFIG.trees;
  trees.forEach((t, i) => {
    const h = Math.max(t.height, 1), r = Math.max(t.crownRadius, 0.5);
    writeMatrix(m, i, t.x, heightAt(t.x, t.z), t.z, hash(i) * Math.PI * 2, r, h, r);
    const k = 0.85 + 0.3 * hash(i + 7); // brightness variant
    if (species === "conifer") { c.set([k * (0.9 + 0.2 * hash(i + 3)), k, k * (0.9 + 0.2 * hash(i + 5)), 1], i * 4); return; }
    const [lr, lg, lb] = LEAF[i % LEAF.length]!, q = hash(i * 3 + 1);
    if (variant !== "green") { c.set([k, k, k, 1], i * 4); return; } // autumn color is baked into the mesh
    let mult: [number, number, number] = [lr / LEAF[0]![0]!, lg / LEAF[0]![1]!, lb / LEAF[0]![2]!];
    if (q < T.lightFrac) mult = SPECIAL[0]!;
    else if (q < T.lightFrac + T.darkFrac) mult = SPECIAL[1]!;
    c.set([mult[0] * k, mult[1] * k, mult[2] * k, 1], i * 4);
  });
  return { matrices: m, colors: c };
}

export async function loadTrees(scene: Scene, heightAt?: HeightAt, lodMul = 1, colliders?: Colliders): Promise<System | null> {
  let data: TreesJson;
  try {
    const res = await fetch("/world/trees.json");
    if (!res.ok) throw new Error(String(res.status));
    data = await res.json();
  } catch (e) {
    console.warn("trees.json missing, run npm run build:trees", e); // missing data must never blank the screen
    return null;
  }
  let footprints: [number, number][][] = [];
  try { footprints = ((await (await fetch("/world/buildings.json")).json()) as { footprint: [number, number][] }[]).map((b) => b.footprint); } catch { /* optional, trees then ignore buildings */ }
  // Conifers are not placed at all.
  data = { trees: data.trees.filter((t) => inPlayZone(t.x, t.z) && treeSpecies(t) === "broad" && !treeHitsBuilding(t.x, t.z, t.crownRadius, footprints, CONFIG.trees.buildingClearFrac)), benches: data.benches.filter((b) => inPlayZone(b.x, b.z)) }; // nothing is built outside the play zone
  const CC = CONFIG.colliders;
  const benchGround = ({ x, z, lift }: TreesJson["benches"][number]): number =>
    heightAt && lift !== undefined ? terrainSurfaceAt(heightAt, x, z) + lift : heightAt?.(x, z) ?? 0;
  for (const t of data.trees) { // trunks block the player, crowns do not
    const y0 = heightAt?.(t.x, t.z) ?? 0;
    colliders?.add({ x: t.x, z: t.z, r: Math.min(CC.trunkMax, Math.max(CC.trunkMin, t.crownRadius * CC.trunkFrac)), y0, h: Math.max(t.height, 2) });
  }
  for (const b of data.benches) colliders?.add({ x: b.x, z: b.z, r: CC.benchR, y0: benchGround(b), h: CC.benchH });
  const p = CONFIG.props, { mat, setTime } = createFoliageMaterial(scene, "foliage"), benchMat = levelMaterial(scene);
  let clock = 0;
  const sets: InstanceSet[] = [];
  const opts = { farDist: p.treeLodFar.map((d) => d * lodMul), nearRadius: p.nearRadius, cosHalf: p.cosHalf, refillSec: p.refillSec };
  const broad = data.trees.filter((t) => treeSpecies(t) === "broad");
  const groups: [typeof broad, Species, Variant, number][] = [];
  for (const v of ["green", "yellow", "gold", "orange", "red"] as const) CONFIG.trees.shapes.forEach((_, si) => groups.push([broad.filter((t) => treeVariant(t) === v && treeShape(t) === si), "broad", v, si]));
  for (const [list, species, variant, si] of groups) {
    if (!list.length) continue;
    const { matrices, colors } = treeInstances(list, heightAt, species, variant);
    const levels = species === "conifer" ? coniferLevels(scene, mat) : variant === "green" ? treeLevels(scene, mat, LEAF[0]!, "g" + si, si) : treeLevels(scene, mat, AUTUMN[variant], variant + "_" + si, si);
    sets.push(new InstanceSet(scene, levels, matrices, colors, opts));
  }
  if (data.benches.length) {
    const m = new Float32Array(data.benches.length * 16), c = new Float32Array(data.benches.length * 4).fill(1);
    data.benches.forEach((b, i) => writeMatrix(m, i, b.x, benchGround(b), b.z, b.yaw, 1, 1, 1));
    sets.push(new InstanceSet(scene, benchLevels(scene, benchMat), m, c, { farDist: p.benchLodFar.map((d) => d * lodMul), nearRadius: p.nearRadius, cosHalf: p.cosHalf, refillSec: p.refillSec }));
  }
  return { update: (dt) => { clock += dt; setTime(clock); sets.forEach((s) => s.update(dt)); }, dispose: () => sets.forEach((s) => s.dispose()) };
}
